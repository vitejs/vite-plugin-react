import { expect, test } from '@playwright/test'
import { setupInlineFixture, useFixture } from './fixture'
import { expectNoPageError, waitForHydration } from './helper'

test.describe('dynamic imports during RSC scan', () => {
  const root = 'examples/e2e/temp/dynamic-import-cjs'
  const dep = '@vitejs/test-dynamic-import-cjs'

  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter-extra',
      dest: root,
      files: {
        'package.json': {
          edit: (source) => {
            const pkg = JSON.parse(source)
            pkg.dependencies[dep] = '1.0.0'
            return JSON.stringify(pkg, null, 2) + '\n'
          },
        },
        'vite.config.ts': {
          edit: (source) =>
            source.replace(
              'rsc: {',
              'rsc: { resolve: { noExternal: [' + JSON.stringify(dep) + '] },',
            ),
        },
        ['node_modules/' + dep + '/package.json']: JSON.stringify({
          name: dep,
          version: '1.0.0',
          main: './index.cjs',
        }),
        ['node_modules/' + dep + '/index.cjs']: /* js */ `
          exports.load = () => import('./data.cjs')
        `,
        ['node_modules/' + dep + '/data.cjs']: /* js */ `
          exports.value = 'dynamic CommonJS dependency'
        `,
        'src/root.tsx': /* tsx */ `
          import { load } from '${dep}'
          export async function Root() {
            const { value } = await load()
            const { ClientCounter } = await import('./client.tsx')
            return (
              <html lang="en">
                <body>
                  <p>{value}</p>
                  <ClientCounter />
                </body>
              </html>
            )
          }
        `,
      },
    })
  })

  for (const mode of ['dev', 'build'] as const) {
    test.describe(mode, () => {
      const f = useFixture({ root, mode })

      test('renders bundled CommonJS and a lazy client reference', async ({
        request,
      }) => {
        const response = await request.get(f.url())
        expect(response.ok()).toBe(true)
        const html = await response.text()
        expect(html).toContain('<p>dynamic CommonJS dependency</p>')
        expect(html).toContain('<button>Client Counter:')
      })

      test('hydrates the dynamically discovered client reference', async ({
        page,
      }) => {
        using _ = expectNoPageError(page)
        await page.goto(f.url())
        await waitForHydration(page)
        await page.getByRole('button', { name: 'Client Counter: 0' }).click()
        await expect(
          page.getByRole('button', { name: 'Client Counter: 1' }),
        ).toBeVisible()
      })
    })
  }
})
