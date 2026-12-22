import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createServer, createServerModuleRunner } from 'vite'
import { expect, it, vi } from 'vitest'
import { cjsModuleRunnerPlugin } from './cjs'

it('default import of CommonJS in a Babel-mode ES module', async () => {
  const root = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'vite-rsc-cjs-')),
  )
  fs.cpSync(
    path.join(import.meta.dirname, 'fixtures/cjs-default-import'),
    root,
    {
      recursive: true,
    },
  )
  const server = await createServer({
    configFile: false,
    logLevel: 'error',
    root,
    resolve: { noExternal: true },
    plugins: [
      {
        name: 'test-cjs-to-esm',
        enforce: 'pre',
        transform(_code, id) {
          if (id.endsWith('/converted.js')) {
            return `export default { __esModule: true, default: 'converted' }`
          }
        },
      },
      cjsModuleRunnerPlugin(),
    ],
  })
  try {
    const runner = createServerModuleRunner(server.environments.ssr, {
      hmr: false,
    })
    expect((await runner.import('/entry.js')).default).toMatchInlineSnapshot(`
      {
        "builtin": "function",
        "converted": "converted",
        "explicitEsm": {
          "default": "inner",
        },
        "marked": "inner",
        "markerOnly": {
          "__esModule": true,
          "named": "named",
        },
        "namedDefault": "inner",
        "plain": "plain",
        "ts": "inner",
        "typeModule": {
          "default": "inner",
        },
      }
    `)
    await runner.import('/accept.js')

    const file = path.join(
      root,
      'node_modules/@vitejs/test-dep-cjs-default/index.js',
    )
    fs.writeFileSync(file, `export default 'esm'`)
    // the default watcher ignores node_modules, so emit what it would report when
    // `server.watch.ignored` un-ignores the package
    server.watcher.emit('change', file)
    await vi.waitFor(async () => {
      runner.evaluatedModules.clear()
      expect((await runner.import('/entry.js')).default.marked).toBe('esm')
    })
    expect(
      server.environments.ssr.moduleGraph.getModuleById(
        path.join(root, 'accept.js'),
      )?.transformResult,
    ).toBeTruthy()
  } finally {
    await server.close()
    fs.rmSync(root, { recursive: true })
  }
})
