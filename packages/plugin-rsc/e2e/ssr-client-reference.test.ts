import { expect, test } from '@playwright/test'
import { setupInlineFixture, useFixture } from './fixture'

test.describe(() => {
  const root = 'examples/e2e/temp/ssr-client-reference'

  test.beforeAll(async () => {
    await setupInlineFixture({
      src: 'examples/starter-extra',
      dest: root,
      files: {
        'src/root.tsx': /* tsx */ `
          import { Client } from './client'
          export function Root({ url }) {
            return <html><body>{url.pathname === '/client' ? <Client /> : 'server only'}</body></html>
          }
        `,
        'src/client.tsx': /* tsx */ `
          'use client'
          import './client.css'
          export function Client() { return <p className="client">client rendered</p> }
        `,
        'src/client.css': '.client { color: rebeccapurple }',
        'src/framework/render.ssr.tsx': { cp: 'src/framework/entry.ssr.tsx' },
        'src/framework/entry.ssr.tsx': /* js */ `
          import { AsyncLocalStorage } from 'node:async_hooks'
          import { setOnClientReference } from '@vitejs/plugin-rsc/ssr'
          import { renderHTML as render } from './render.ssr'

          const references = new AsyncLocalStorage()
          setOnClientReference((ref) => references.getStore()?.push(ref))

          export function renderHTML(...args) {
            return references.run([], async () => {
              const { stream, status } = await render(...args)
              const html = await new Response(stream).text()
              return { stream: Response.json({ html, refs: references.getStore() }).body, status }
            })
          }
        `,
      },
    })
  })

  for (const mode of ['dev', 'build'] as const) {
    test.describe(mode, () => {
      const f = useFixture({ root, mode })
      test('reports client reference dependencies on cold and warm SSR renders', async ({
        request,
      }) => {
        async function render(path: string) {
          const response = await request.get(f.url(path + '?__nojs'))
          expect(response.ok()).toBe(true)
          return response.json()
        }

        const server = await render('/')
        expect(server.html).toContain('server only')
        expect(server.refs).toEqual([])

        let firstId: string | undefined
        for (let i = 0; i < 2; i++) {
          const { html, refs } = await render('/client')
          expect(html).toContain('client rendered')
          expect(refs.length).toBeGreaterThan(0)
          for (const { id, deps } of refs) {
            expect(id).toEqual(expect.any(String))
            firstId ??= id
            expect(id).toBe(firstId)
            expect(deps.css).toEqual(
              expect.arrayContaining([expect.any(String)]),
            )
            for (const href of deps.css) {
              expect(html).toContain(`href="${href}"`)
            }
            if (mode === 'build') {
              expect(deps.js).toEqual(
                expect.arrayContaining([expect.any(String)]),
              )
            } else {
              expect(deps.js).toEqual([])
            }
          }
        }
      })
    })
  }
})
