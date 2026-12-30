import path from 'node:path'
import { createServer, createServerModuleRunner, parseAstAsync } from 'vite'
import { describe, expect, it } from 'vitest'
import { transformCjsToEsm } from './cjs'

describe(transformCjsToEsm, () => {
  it('e2e', async () => {
    const server = await createServer({
      configFile: false,
      logLevel: 'error',
      root: path.join(import.meta.dirname, 'fixtures/cjs'),
      ssr: {
        external: [
          '@vitejs/test-dep-cjs-function',
          '@vitejs/test-dep-esm-default-named',
        ],
      },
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
        "dualLib": "index.mjs",
        "requireCjsExternal": [Function],
        "requireDir": "dir-main-module/index.mjs",
        "requireEsm": {
          "hoisted": {
            "__esModule": true,
            "default": [Function],
            "named": "updated",
            "update": [Function],
          },
          "liveNamed": "updated",
          "markerFalse": {
            "__esModule": false,
            "default": "default",
            "named": "named",
          },
          "sameView": true,
          "topLevel": {
            "__esModule": true,
            "default": [Function],
            "named": "updated",
            "update": [Function],
          },
        },
        "requireEsmAfterCycle": {
          "marker": true,
          "sameAsCycle": false,
        },
        "requireEsmCycle": {
          "late": "late",
          "same": true,
        },
        "requireExternalEsm": {
          "__esModule": true,
          "default": [Function],
          "named": "named",
        },
        "requireModuleExports": {
          "callable": [Function],
          "falsy": false,
        },
        "requireNullDefault": {
          "__esModule": true,
          "default": null,
          "named": "named",
        },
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

describe('transformCjsToEsm esm', () => {
  async function testTransform(input: string) {
    const ast = await parseAstAsync(input)
    const { output } = transformCjsToEsm(input, ast, { id: '/x.js', esm: true })
    return output.hasChanged() ? output.toString() : undefined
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
      const __cjs_to_esm_hoist_0 = await import('next/navigation').then((m) => () => __cjs_interop__(m), (e) => () => { throw e });
      import React from 'react'
      const fs = (__cjs_interop__(await import('node:fs')))
      export function useX() {
        return __cjs_to_esm_hoist_0().usePathname()
      }
      export function local(require) {
        return require('x')
      }
      "
    `)
  })

  it('e2e', async () => {
    const server = await createServer({
      configFile: false,
      logLevel: 'silent',
      root: path.join(import.meta.dirname, 'fixtures/esm-require'),
      plugins: [
        {
          name: 'esm-require-transform',
          async transform(code, id) {
            if (id.endsWith('/entry.js')) {
              const ast = await parseAstAsync(code)
              const { output } = transformCjsToEsm(code, ast, { id, esm: true })
              return {
                code: output.toString(),
                map: output.generateMap({ hires: 'boundary' }),
              }
            }
          },
        },
      ],
    })
    try {
      const runner = createServerModuleRunner(server.environments.ssr, {
        hmr: false,
      })
      const mod = await runner.import('/entry.js')
      expect({
        topLevel: mod.topLevel,
        nested: mod.nested(),
        optional: mod.optional(),
        guarded: mod.guarded(),
        nonLiteral: mod.nonLiteral('./dep.js'),
        fields: [new mod.Fields().dep, mod.Fields.basename],
      }).toMatchInlineSnapshot(`
        {
          "fields": [
            "dep",
            "static",
          ],
          "guarded": "fallback",
          "nested": "dep",
          "nonLiteral": "ReferenceError",
          "optional": "caught",
          "topLevel": {
            "basename": "ok",
            "topLevelOptional": "caught",
            "value": "dep",
          },
        }
      `)
    } finally {
      await server.close()
    }
  })

  it('no require', async () => {
    expect(
      await testTransform(`import x from 'x'; export const y = x.require('z')`),
    ).toBeUndefined()
  })
})
