import { expect, test } from '@playwright/test'
import { setupInlineFixture, useFixture } from './fixture'
import { waitForHydration } from './helper'

const root = 'examples/e2e/temp/react-compiler-swc'

test.beforeAll(async () => {
  await setupInlineFixture({
    src: 'examples/starter-extra',
    dest: root,
    files: {
      'vite.config.ts': {
        edit: (s) =>
          s
            .replace("'@vitejs/plugin-react'", "'@vitejs/plugin-react-swc'")
            .replace('rsc(), react()', 'react({ compiler: true }), rsc()'),
      },
    },
  })
})

for (const mode of ['dev', 'build'] as const) {
  test.describe(mode, () => {
    const f = useFixture({ root, mode })
    test('renders server components with the SWC compiler enabled', async ({
      page,
    }) => {
      const response = await page.goto(f.url())
      expect(response?.status()).toBe(200)
      await expect(
        page.getByRole('heading', { name: 'Vite + RSC' }),
      ).toBeVisible()
      await waitForHydration(page)
      await page.getByRole('button', { name: 'Client Counter: 0' }).click()
      await expect(
        page.getByRole('button', { name: 'Client Counter: 1' }),
      ).toBeVisible()
      if (mode === 'dev') {
        const client = await page.request.get(f.url('src/client.tsx'))
        expect(await client.text()).toContain('react.memo_cache_sentinel')
      }
    })
  })
}
