import { expect, test } from '@playwright/test'
import { setupInlineFixture, useFixture } from './fixture'
import { expectNoPageError } from './helper'

const root = 'examples/e2e/temp/css-export-alias'

test.beforeAll(async () => {
  await setupInlineFixture({
    src: 'examples/starter-extra',
    dest: root,
    files: {
      'src/root.tsx': `
        import { Primary, Secondary, First, Second } from './widgets.tsx?vite-rsc-css-export'
        export function Root() {
          return <html><body><main><Primary /><Secondary /><First /><Second /></main></body></html>
        }
      `,
      'src/widgets.tsx': `
        import './widgets.css'
        function Widget() { return <span>local</span> }
        export { Widget as Primary, Widget as Secondary }
        export { default as First } from './first.tsx'
        export { default as Second } from './second.tsx'
      `,
      'src/first.tsx':
        'export default function First() { return <span>first</span> }',
      'src/second.tsx':
        'export default function Second() { return <span>second</span> }',
      'src/widgets.css': 'main span { color: rgb(12, 34, 56) }',
    },
  })
})

for (const mode of ['dev', 'build'] as const) {
  test.describe(mode, () => {
    const f = useFixture({ root, mode })
    test('wraps each component re-export under its own name', async ({
      page,
    }) => {
      using _ = expectNoPageError(page)
      await page.goto(f.url())
      const spans = page.locator('main span')
      await expect(spans).toHaveText(['local', 'local', 'first', 'second'])
      await expect(spans.last()).toHaveCSS('color', 'rgb(12, 34, 56)')
    })
  })
}
