import { expect, test } from '@playwright/test'
import { setupInlineFixture, type Fixture, useFixture } from './fixture'

// Inline server functions are registered server references as soon as their
// module loads, like file-level "use server" exports, so a server reference
// argument resolves to the registered function even on a fresh server where
// the component defining it hasn't rendered yet.
test.describe(() => {
  const root = 'examples/e2e/temp/inline-action-registration'

  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter',
      dest: root,
      files: {
        'src/echo-action.tsx': /* tsx */ `
          'use server'
          export async function echoAction(value: unknown) {
            return 'echo: ' + String(value)
          }
        `,
        'src/root.tsx': /* tsx */ `
          import { echoAction } from './echo-action.tsx'

          export function Root() {
            async function inlineAction() {
              'use server'
              console.log('inline-action-body')
            }
            return (
              <html>
                <body>
                  <form action={inlineAction} />
                  <form action={echoAction} />
                </body>
              </html>
            )
          }
        `,
      },
    })
  })

  function defineTest(f: Fixture) {
    test('inline action is registered before its component renders', async ({
      request,
    }) => {
      // read action ids from the progressive enhancement inputs of the SSR html
      const html = await (await request.get(f.url())).text()
      const actionIds = [...html.matchAll(/name="\$ACTION_ID_([^"]+)"/g)].map(
        (m) => m[1]!,
      )
      const inlineId = actionIds.find((id) => id.includes('$$hoist_'))
      const echoId = actionIds.find((id) => id.endsWith('#echoAction'))
      expect(inlineId).toBeTruthy()
      expect(echoId).toBeTruthy()

      // start a fresh process where the inline action's component hasn't rendered
      await f.restart()

      const response = await request.post(f.url('_.rsc'), {
        headers: { 'x-rsc-action': echoId! },
        multipart: {
          0: '["$h1"]',
          1: JSON.stringify({ id: inlineId, bound: null }),
        },
      })
      // The response is the raw RSC payload, whose root row carries the
      // action's return value as a plain JSON string.
      const body = await response.text()
      expect(body).toContain('"echo: function () { [omitted code] }"')
      expect(body).not.toContain('inline-action-body')
    })
  }

  test.describe('dev', () => {
    const f = useFixture({ root, mode: 'dev' })
    defineTest(f)
  })

  test.describe('build', () => {
    const f = useFixture({ root, mode: 'build' })
    defineTest(f)
  })
})
