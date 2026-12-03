import { expect, test } from '@playwright/test'
import { setupInlineFixture, useFixture } from './fixture'

test.describe('dev', () => {
  const root = 'examples/e2e/temp/ssr-client-require-reload'

  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter-extra',
      dest: root,
      files: {
        'src/root.tsx': /* tsx */ `
          import { ClientCounter } from './client.tsx'
          import { Heavy } from './heavy-client.tsx'

          export function Root() {
            return (
              <html lang="en">
                <head>
                  <meta charSet="UTF-8" />
                </head>
                <body>
                  <ClientCounter />
                  <Heavy />
                </body>
              </html>
            )
          }
        `,
        'src/client.tsx': /* tsx */ `
          'use client'

          export function ClientCounter() {
            return <div>client text: before</div>
          }
        `,
        'src/heavy-client.tsx': /* tsx */ `
          'use client'

          import { slowModuleReady } from './slow-module.ts'

          export function Heavy() {
            return <div>slow module ready: {String(slowModuleReady)}</div>
          }
        `,
        'src/slow-module.ts': /* ts */ `
          console.log('vpr-1607-slow-module-start')
          await new Promise((resolve) => setTimeout(resolve, 1500))

          export const slowModuleReady = true
        `,
      },
    })
  })

  const f = useFixture({ root, mode: 'dev' })

  test('in-flight SSR survives client reload and uses edited code', async ({
    page,
  }) => {
    const editor = f.createEditor('src/client.tsx')
    let didEdit = false
    const serverOutput = () => f.proc().stdout() + f.proc().stderr()
    const countOutput = (value: string) =>
      serverOutput().split(value).length - 1
    const serverProgramReloads = () =>
      (serverOutput().match(/\(ssr\) program reload/g) ?? []).length

    try {
      const warmupResponse = await page.request.get(f.url())
      expect(warmupResponse.status()).toBe(200)

      let programReloads = serverProgramReloads()
      await editor.edit((source) =>
        source.replace('client text: before', 'client text: prepared'),
      )
      didEdit = true
      await expect.poll(serverProgramReloads).toBeGreaterThan(programReloads)

      const slowModuleStarts = countOutput('vpr-1607-slow-module-start')
      const inFlightRequests = Array.from({ length: 4 }, () =>
        page.request.get(f.url()),
      )
      await expect
        .poll(() => countOutput('vpr-1607-slow-module-start'))
        .toBeGreaterThan(slowModuleStarts)

      programReloads = serverProgramReloads()
      await editor.edit((source) =>
        source.replace('client text: prepared', 'client text: edited'),
      )
      await expect.poll(serverProgramReloads).toBeGreaterThan(programReloads)

      const responses = await Promise.all(inFlightRequests)
      expect({
        statuses: responses.map((response) => response.status()),
        undefinedErrors: (serverOutput().match(/^undefined$/gm) ?? []).length,
      }).toEqual({
        statuses: [200, 200, 200, 200],
        undefinedErrors: 0,
      })

      const nextResponse = await page.request.get(f.url())
      expect(nextResponse.status()).toBe(200)
      expect(await nextResponse.text()).toContain('client text: edited')
      expect(serverOutput()).not.toMatch(/^undefined$/m)
    } finally {
      if (didEdit) {
        await editor.reset()
      }
      await f.restart()
    }
  })
})
