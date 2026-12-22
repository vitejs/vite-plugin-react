import { expect, test } from '@playwright/test'
import { setupInlineFixture, useFixture } from './fixture'
import { waitForHydration } from './helper'

test.describe(() => {
  const root = 'examples/e2e/temp/entry-file-names'
  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter-extra',
      dest: root,
      files: {
        'vite.config.ts': /* ts */ `
          import { defineConfig } from 'vite'
          import rsc from '@vitejs/plugin-rsc'
          import react from '@vitejs/plugin-react'
          export default defineConfig(({ isPreview }) => ({
            plugins: [rsc({
              entries: { client: './src/framework/entry.browser.tsx', ssr: './src/framework/entry.ssr.tsx' },
              serverHandler: { environmentName: 'rsc', entryName: 'handler' },
            }), react()],
            environments: {
              rsc: { build: { rollupOptions: {
                input: { handler: './src/framework/entry.rsc.tsx' },
                output: isPreview ? {} : { entryFileNames: 'nested/[name]-[hash].mjs' },
              } } },
              ssr: { build: { rollupOptions: {
                output: { entryFileNames: chunk => 'server/' + chunk.name + '-[hash].mjs' },
              } } },
            },
          }))
        `,
      },
    })
  })
  const f = useFixture({ root, mode: 'build' })
  test('previews a renamed handler and loads the renamed SSR entry', async ({
    page,
  }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await page.getByRole('button', { name: 'Client Counter: 0' }).click()
    await expect(
      page.getByRole('button', { name: 'Client Counter: 1' }),
    ).toBeVisible()
  })
})
