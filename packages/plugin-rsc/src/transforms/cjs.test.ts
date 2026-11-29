import path from 'node:path'
import { createServer, createServerModuleRunner, parseAstAsync } from 'vite'
import { describe, expect, it } from 'vitest'
import { transformCjsToEsm, transformEsmRequire } from './cjs'

describe(transformCjsToEsm, () => {
  it('e2e', async () => {
    const server = await createServer({
      configFile: false,
      logLevel: 'error',
      root: path.join(import.meta.dirname, 'fixtures/cjs'),
      plugins: [
        {
          name: 'cjs-module-runner-transform',
          async transform(code, id) {
            if (id.endsWith('.cjs')) {
              const ast = await parseAstAsync(code)
              const { output } = transformCjsToEsm(code, ast, { id })
              return {
                code: output.toString(),
                map: output.generateMap({ hires: 'boundary' }),
              }
            }
          },
        },
      ],
    })
    const runner = createServerModuleRunner(server.environments.ssr, {
      hmr: false,
    })
    const mod = await runner.import('/entry.mjs')
    expect(mod).toMatchInlineSnapshot(`
      {
        "cjsGlobals": {
          "test": [
            "string",
            "string",
          ],
        },
        "depDefault": {
          "a": "a",
          "b": "b",
        },
        "depExports": {},
        "depFn": [Function],
        "depFnRequire": {
          "value": 3,
        },
        "depNamespace": {
          "__cjs_module_runner_transform": true,
          "a": "a",
          "b": "b",
          "default": {
            "a": "a",
            "b": "b",
          },
        },
        "depPrimitive": "[ok]",
        "dualLib": "ok",
        "testExternalFalsyPrimitive": {
          "ok": true,
        },
        "testNodeBuiltins": {
          "nodeEventsOk": true,
        },
      }
    `)
  })
})

describe(transformEsmRequire, () => {
  async function testTransform(input: string) {
    const ast = await parseAstAsync(input)
    return transformEsmRequire(input, ast)?.output.toString()
  }

  it('basic', async () => {
    const input = `\
'use client'
import React from 'react'
const fs = require('node:fs')
export function useX() {
  return require('next/navigation').usePathname()
}
export function local(require) {
  return require('x')
}
`
    expect(await testTransform(input)).toMatchInlineSnapshot(`
      "'use client'
      function __cjs_interop__(m) {return m.__cjs_module_runner_transform || "default" in m && Object.keys(m).every((k) => k === "default" || m[k] === m.default[k]) ? m.default : m;}
      const __cjs_to_esm_hoist_0 = __cjs_interop__(await import('next/navigation'));

      import React from 'react'
      const fs = (__cjs_interop__(await import('node:fs')))
      export function useX() {
        return __cjs_to_esm_hoist_0.usePathname()
      }
      export function local(require) {
        return require('x')
      }
      "
    `)
  })

  it('no require', async () => {
    expect(
      await testTransform(`import x from 'x'; export const y = x.require('z')`),
    ).toBeUndefined()
  })
})
