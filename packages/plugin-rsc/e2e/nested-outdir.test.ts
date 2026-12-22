import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { getPluginApi } from '@vitejs/plugin-rsc'
import { createBuilder } from 'vite'
import { setupInlineFixture, useFixture } from './fixture'
import { defineStarterTest } from './starter'

test.describe(() => {
  const root = 'examples/e2e/temp/nested-outDir'

  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter-extra',
      dest: root,
      files: {
        'vite.config.base.ts': { cp: 'vite.config.ts' },
        'vite.config.ts': /* js */ `
import path from 'node:path'
import baseConfig from './vite.config.base.ts'

// Vite 7 resolves relative Rollup inputs from the Playwright worker's cwd.
for (const { build } of Object.values(baseConfig.environments)) {
  const { input } = build.rollupOptions
  input.index = path.resolve(import.meta.dirname, input.index)
}

// Modify baseConfig to use nested outDir (rsc inside ssr)
baseConfig.environments.rsc.build.outDir = './dist/server/rsc'
baseConfig.environments.ssr.build.outDir = './dist/server'

export default baseConfig
`,
      },
    })
  })

  test('builds concurrently with separate nested output directories', async () => {
    const bothStaged = Promise.withResolvers<void>()
    let staged = 0

    const createConcurrentBuilder = (outDir: string) =>
      createBuilder({
        root: path.resolve(root),
        environments: {
          client: { build: { outDir: `${outDir}/client` } },
          ssr: { build: { outDir: `${outDir}/server` } },
          rsc: { build: { outDir: `${outDir}/server/rsc` } },
        },
        plugins: [
          {
            name: 'wait-for-concurrent-builds',
            async buildStart() {
              // Both builds stage their RSC output before the client build starts.
              if (
                this.environment.name === 'client' &&
                !getPluginApi(this.environment.config)!.manager.isScanBuild
              ) {
                if (++staged === 2) {
                  bothStaged.resolve()
                }
                await bothStaged.promise
              }
            },
          },
        ],
      })

    const first = await createConcurrentBuilder('dist-first')
    const second = await createConcurrentBuilder('dist-second')
    await Promise.all([first.buildApp(), second.buildApp()])

    for (const outDir of ['dist-first', 'dist-second']) {
      expect(
        fs.existsSync(path.join(root, outDir, 'server/rsc/index.js')),
      ).toBe(true)
    }
  })

  test('builds when the staging directory is on another device', async () => {
    // rename fails with EXDEV when node_modules and the output directory are
    // on different drives or mounts.
    const renameSync = fs.renameSync
    let crossDeviceRenames = 0
    fs.renameSync = (oldPath, newPath) => {
      if (`${oldPath}${newPath}`.includes('.vite-rsc-temp')) {
        crossDeviceRenames++
        const error = new Error('EXDEV: cross-device link not permitted')
        throw Object.assign(error, { code: 'EXDEV' })
      }
      renameSync(oldPath, newPath)
    }
    try {
      const builder = await createBuilder({
        root: path.resolve(root),
        environments: {
          client: { build: { outDir: 'dist-exdev/client' } },
          ssr: { build: { outDir: 'dist-exdev/server' } },
          rsc: { build: { outDir: 'dist-exdev/server/rsc' } },
        },
      })
      await builder.buildApp()
    } finally {
      fs.renameSync = renameSync
    }

    // The RSC output moved to staging and back.
    expect(crossDeviceRenames).toBe(2)
    expect(
      fs.existsSync(path.join(root, 'dist-exdev/server/rsc/index.js')),
    ).toBe(true)
  })

  test.describe('build-nested-outDir', () => {
    const f = useFixture({ root, mode: 'build' })
    defineStarterTest(f)

    test('verify nested outDir structure', () => {
      // RSC output exists inside SSR outDir
      expect(fs.existsSync(path.join(f.root, 'dist/server/rsc/index.js'))).toBe(
        true,
      )
      expect(
        fs.readFileSync(
          path.join(f.root, 'dist/server/rsc/__vite_rsc_assets_manifest.js'),
          'utf-8',
        ),
      ).toMatch(/^export default /)
      // SSR output exists
      expect(fs.existsSync(path.join(f.root, 'dist/server/index.js'))).toBe(
        true,
      )
      // SSR output re-exports the manifest from the nested RSC output
      expect(
        fs.readFileSync(
          path.join(f.root, 'dist/server/__vite_rsc_assets_manifest.js'),
          'utf-8',
        ),
      ).toBe('export { default } from "./rsc/__vite_rsc_assets_manifest.js"\n')
    })
  })
})
