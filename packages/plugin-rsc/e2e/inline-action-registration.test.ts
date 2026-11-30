import { expect, test } from '@playwright/test'
import { setupInlineFixture, type Fixture, useFixture } from './fixture'

// Inline server functions are registered when their module is evaluated, like
// module-level "use server" exports. On a fresh server where the component
// defining one has not rendered yet, a server reference argument naming it
// still resolves to a registered function, whose `toString` React redacts.
test.describe(() => {
  const root = 'examples/e2e/temp/inline-action-registration'

  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter',
      dest: root,
      files: {
        'src/inline-action.tsx': /* tsx */ `
          export function InlineActionForm() {
            async function inlineAction() {
              'use server'
              console.log('inline-action-body')
            }
            return <form action={inlineAction} />
          }
        `,
        'src/echo-action.tsx': /* tsx */ `
          'use server'
          export async function echoAction(value: unknown) {
            return 'echo: ' + String(value)
          }
        `,
        'src/root.tsx': {
          edit: (s) =>
            s
              .replace(
                `import './index.css'`,
                `import { InlineActionForm } from './inline-action.tsx'\n` +
                  `import { echoAction } from './echo-action.tsx'\n` +
                  `import './index.css'`,
              )
              .replace(
                `<div className="card">Request URL`,
                `<InlineActionForm /><form action={echoAction} />` +
                  `<div className="card">Request URL`,
              ),
        },
      },
    })
  })

  function defineTest(f: Fixture) {
    test('inline action is registered before its component renders', async ({
      request,
    }) => {
      // Read action ids from the progressive enhancement inputs in SSR html.
      const html = await (await request.get(f.url())).text()
      const actionIds = [...html.matchAll(/name="\$ACTION_ID_([^"]+)"/g)].map(
        (m) => m[1]!,
      )
      const inlineId = actionIds.find((id) => id.includes('#$$hoist_'))
      const echoId = actionIds.find((id) => id.endsWith('#echoAction'))
      expect(inlineId).toBeTruthy()
      expect(echoId).toBeTruthy()

      // Start a fresh process where `InlineActionForm` has not rendered.
      await f.restart()

      const response = await request.post(f.url('_.rsc'), {
        headers: { 'x-rsc-action': echoId! },
        multipart: {
          0: '["$h1"]',
          1: JSON.stringify({ id: inlineId, bound: null }),
        },
      })
      const body = await response.text()
      const returnValue = body.match(/"returnValue":(\{"ok".*?\})\}$/m)?.[1]
      expect(JSON.parse(returnValue!)).toEqual({
        ok: true,
        data: 'echo: function () { [omitted code] }',
      })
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
