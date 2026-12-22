import { expect, test } from '@playwright/test'
import { setupInlineFixture, type Fixture, useFixture } from './fixture'
import { waitForHydration } from './helper'

// `loadServerAction` resolves a client-supplied `<module>#<export>` id, so
// names inherited from `Object.prototype` must not resolve to anything.
test.describe(() => {
  const root = 'examples/e2e/temp/server-reference-lookup'

  test.beforeAll(async () => {
    await setupInlineFixture({ src: 'examples/starter', dest: root })
  })

  function defineLookupTest(f: Fixture) {
    test('server reference lookup ignores inherited names', async ({
      page,
      request,
    }) => {
      // record a real action id from the counter form's hydrated call
      await page.goto(f.url())
      await waitForHydration(page)
      const actionRequest = page.waitForRequest(
        (request) =>
          request.method() === 'POST' && !!request.headers()['x-rsc-action'],
      )
      await page.getByRole('button', { name: /Server Counter/ }).click()
      const actionId = (await actionRequest).headers()['x-rsc-action']!
      const [knownId] = actionId.split('#') as [string, string]

      const ids = [
        // inherited name as the module
        'toString#constructor',
        'constructor#constructor',
        // inherited name as the export of a real module
        `${knownId}#constructor`,
        `${knownId}#toString`,
      ]
      for (const id of ids) {
        const response = await request.post(f.url('_.rsc'), {
          headers: { 'x-rsc-action': id },
          data: '["x"]',
        })
        expect(response.status(), id).toBe(500)
      }
      // dev validates the module id before importing it
      const moduleError =
        f.mode === 'build'
          ? 'server reference not found'
          : 'invalid server reference'
      await expect
        .poll(() => f.proc().stderr())
        .toContain(`${moduleError} 'toString'`)
      await expect
        .poll(() => f.proc().stderr())
        .toContain(`${moduleError} 'constructor'`)
      await expect
        .poll(() => f.proc().stderr())
        .toContain(`server reference not found '${knownId}#constructor'`)
      await expect
        .poll(() => f.proc().stderr())
        .toContain(`server reference not found '${knownId}#toString'`)
    })
  }

  test.describe('dev', () => {
    const f = useFixture({ root, mode: 'dev' })
    defineLookupTest(f)
  })

  test.describe('build', () => {
    const f = useFixture({ root, mode: 'build' })
    defineLookupTest(f)
  })
})
