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
              const output = transformEsmRequire(code, ast)!.output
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

  it('hashbang and class fields', async () => {
    const input = `\
#!/usr/bin/env node
export class A {
  x = require('x')
  static { A.y = require('y') }
}
export function f(id) {
  return require(id)
}
`
    expect(await testTransform(input)).toMatchInlineSnapshot(`
      "#!/usr/bin/env node
      function __cjs_interop__(m) {return m.__cjs_module_runner_transform || "default" in m && Object.keys(m).every((k) => k === "default" || m[k] === m.default[k]) ? m.default : m;}
      const __cjs_to_esm_hoist_0 = await import('x').then((m) => () => __cjs_interop__(m), (e) => () => { throw e });
      const __cjs_to_esm_hoist_1 = await import('y').then((m) => () => __cjs_interop__(m), (e) => () => { throw e });
      export class A {
        x = __cjs_to_esm_hoist_0()
        static { A.y = __cjs_to_esm_hoist_1() }
      }
      export function f(id) {
        return require(id)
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
