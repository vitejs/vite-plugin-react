import { expect, test } from '@playwright/test'
import { setupInlineFixture, type Fixture, useFixture } from './fixture'
import { waitForHydration } from './helper'

// `loadServerAction` resolves a client-supplied `<module>#<export>` id, so
// names inherited from `Object.prototype` must not resolve to anything.
test.describe(() => {
  const root = 'examples/e2e/temp/server-reference-lookup'

  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter',
      dest: root,
      files: {
        'src/mixed-action.ts': /* ts */ `
          export async function inlineAction() {
            'use server'
          }
          export async function plainHelper() {
            return 'should-not-be-exposed'
          }
        `,
        'src/root.tsx': {
          edit: (code) =>
            `import { inlineAction } from './mixed-action.ts'\n` +
            code.replace(
              '<button>Server Counter: {getServerCounter()}</button>\n        </form>',
              '<button>Server Counter: {getServerCounter()}</button>\n        </form>\n        <form action={inlineAction}>\n          <button>Inline Action</button>\n        </form>',
            ),
        },
      },
    })
  })

  function defineLookupTest(f: Fixture) {
    test('server reference lookup ignores inherited and non-action names', async ({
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

      // record the module id of a file with an inline 'use server' action
      // alongside a plain non-action export
      const inlineActionRequest = page.waitForRequest(
        (request) =>
          request.method() === 'POST' && !!request.headers()['x-rsc-action'],
      )
      await page.getByRole('button', { name: 'Inline Action' }).click()
      const inlineActionId = (await inlineActionRequest).headers()[
        'x-rsc-action'
      ]!
      const [inlineKnownId] = inlineActionId.split('#') as [string, string]

      const ids = [
        // inherited name as the module
        'toString#constructor',
        'constructor#constructor',
        // inherited name as the export of a real module
        `${knownId}#constructor`,
        `${knownId}#toString`,
        // plain non-action own export on a module with an inline 'use server'
        `${inlineKnownId}#plainHelper`,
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
      await expect
        .poll(() => f.proc().stderr())
        .toContain(`server reference not found '${inlineKnownId}#plainHelper'`)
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
