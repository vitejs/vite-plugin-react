import { expect, test } from '@playwright/test'
import { setupInlineFixture, useFixture } from './fixture'
import { waitForHydration } from './helper'

test.describe(() => {
  const root = 'examples/e2e/temp/scan-conditional-import'
  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter-extra',
      dest: root,
      files: {
        'src/root.tsx': `
          export async function Root() {
            if (import.meta.env.DEV) await import('./debug')
            if (false) await import('./debug-literal')
            const { ClientCounter } = await import('./client')
            return <html><body><ClientCounter /></body></html>
          }
        `,
        'src/debug.ts': `export { log } from 'dev-only-pkg'`,
        'src/debug-literal.ts': `export { log } from 'dev-only-pkg'`,
        'node_modules/dev-only-pkg/package.json': JSON.stringify({
          name: 'dev-only-pkg',
          type: 'module',
          exports: { '.': { development: './dev.js' } },
        }),
        'node_modules/dev-only-pkg/dev.js': `export const log = console.log`,
      },
    })
  })

  const f = useFixture({ root, mode: 'build' })
  test('skips dead imports but discovers live dynamic client references', async ({
    page,
  }) => {
    await page.goto(f.url())
    const button = page.getByRole('button', { name: 'Client Counter: 0' })
    await expect(button).toBeVisible()
    await waitForHydration(page)
    await button.click()
    await expect(
      page.getByRole('button', { name: 'Client Counter: 1' }),
    ).toBeVisible()
  })
})
