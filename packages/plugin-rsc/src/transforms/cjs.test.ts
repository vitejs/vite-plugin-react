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
        "requireCjsExternal": {
          "babel": "module.exports",
          "direct": "module.exports",
        },
        "requireDir": "dir-main-module/index.mjs",
        "requireEsm": {
          "liveNamed": "updated",
          "nested": "object",
          "ownMarker": false,
          "sameAcrossModules": true,
          "topLevel": "object",
        },
        "requireEsmAfterCycle": {
          "marker": undefined,
          "sameAsCycle": true,
        },
        "requireEsmCycle": {
          "late": "late",
          "same": true,
        },
        "requireEsmExternal": {
          "external": "object",
        },
        "requireModuleExports": {
          "callable": "module.exports",
          "falsy": false,
          "nullDefault": [
            null,
            "named",
          ],
          "nullDefaultOnly": null,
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
