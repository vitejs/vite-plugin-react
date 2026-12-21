import { createRequire } from 'node:module'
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
        "requireDir": "dir-main-module/index.mjs",
        "testExternalFalsyPrimitive": {
          "ok": true,
        },
        "testNodeBuiltins": {
          "nodeEventsOk": true,
        },
      }
    `)
  })

  // Node's require() of the same fixtures, for comparison with the e2e result above.
  // The difference is the known TODO in cjs.ts: the transform rewrites require() into
  // import(), so Vite resolves with import semantics.
  it('node require', () => {
    const require = createRequire(
      path.join(import.meta.dirname, 'fixtures/cjs/entry.mjs'),
    )
    expect({
      dualLib: require('./dual-lib.cjs'),
      requireDir: require('./require-dir.cjs'),
    }).toMatchInlineSnapshot(`
      {
        "dualLib": "index.cjs",
        "requireDir": "dir-main-module/index.cjs",
      }
    `)
  })
})
