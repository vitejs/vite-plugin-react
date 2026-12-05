import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { type Rollup, createBuilder } from 'vite'
import { setupInlineFixture } from './fixture'

test.describe('build --watch', () => {
  const root = 'examples/e2e/temp/build-watch'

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

export default baseConfig
`,
      },
    })
  })

  async function buildWatch(outDirs: Record<string, string>) {
    const builder = await createBuilder({
      root: path.resolve(root),
      logLevel: 'warn',
      build: { watch: {} },
      environments: Object.fromEntries(
        Object.entries(outDirs).map(([name, outDir]) => [
          name,
          { build: { outDir } },
        ]),
      ),
    })
    const watchers: Rollup.RollupWatcher[] = []
    const build = builder.build.bind(builder)
    builder.build = async (environment) => {
      const output = await build(environment)
      if ('close' in output) {
        watchers.push(output)
      }
      return output
    }
    try {
      await builder.buildApp()
      // only the rsc, client and ssr builds keep watching, not the scan builds
      expect(watchers).toHaveLength(3)
    } finally {
      await Promise.all(watchers.map((watcher) => watcher.close()))
    }
  }

  test('writes the first build', async () => {
    await buildWatch({
      client: 'dist-watch/client',
      ssr: 'dist-watch/ssr',
      rsc: 'dist-watch/rsc',
    })
    const outDir = path.join(root, 'dist-watch')
    expect(fs.existsSync(path.join(outDir, 'rsc/index.js'))).toBe(true)
    expect(fs.existsSync(path.join(outDir, 'ssr/index.js'))).toBe(true)
    expect(
      fs.readFileSync(
        path.join(outDir, 'rsc/__vite_rsc_assets_manifest.js'),
        'utf-8',
      ),
    ).toMatch(/^export default /)
    expect(
      fs.existsSync(path.join(outDir, 'ssr/__vite_rsc_assets_manifest.js')),
    ).toBe(true)
  })

  test('writes the first build with rsc inside ssr', async () => {
    await buildWatch({
      client: 'dist-watch-nested/client',
      ssr: 'dist-watch-nested/server',
      rsc: 'dist-watch-nested/server/rsc',
    })
    const outDir = path.join(root, 'dist-watch-nested')
    expect(fs.existsSync(path.join(outDir, 'server/rsc/index.js'))).toBe(true)
    expect(fs.existsSync(path.join(outDir, 'server/index.js'))).toBe(true)
    expect(
      fs.readFileSync(
        path.join(outDir, 'server/rsc/__vite_rsc_assets_manifest.js'),
        'utf-8',
      ),
    ).toMatch(/^export default /)
  })
})
