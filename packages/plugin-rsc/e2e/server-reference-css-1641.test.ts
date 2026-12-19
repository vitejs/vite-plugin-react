import { expect, test } from '@playwright/test'
import { setupInlineFixture, useFixture } from './fixture'
import { expectNoPageError, waitForHydration } from './helper'

const root = 'examples/e2e/temp/server-reference-css-1641'

test.beforeAll(async () => {
  await setupInlineFixture({
    src: 'examples/starter-extra',
    dest: root,
    files: {
      'src/root.tsx': `
        import Home from './home.tsx'
        import About from './about.tsx'
        import { ReferenceConsumer } from './reference-consumer.tsx'

        export function Root(props: { url: URL }) {
          const Component = props.url.pathname === '/about' ? About : Home
          return (
            <html>
              <head><title>Server reference CSS</title></head>
              <body>
                <Component />
                <ReferenceConsumer render={Component} />
              </body>
            </html>
          )
        }
      `,
      'src/home.tsx': `
        'use server'
        import './home.css'
        const Home = async () => <p id="rendered-home">Home</p>
        export default Home
      `,
      'src/about.tsx': `
        'use server'
        import './about.css'
        const About = async () => {
          return <p id="rendered-about">About</p>
        }
        export default About
      `,
      'src/reference-consumer.tsx': `
        'use client'
        import { useState, type ReactNode } from 'react'
        export function ReferenceConsumer({ render }: { render: () => Promise<ReactNode> }) {
          const [content, setContent] = useState<ReactNode>(null)
          return <><button onClick={async () => setContent(await render())}>Render again</button><div id="reference-result">{content}</div></>
        }
      `,
      'src/home.css': '#rendered-home { color: rgb(13, 119, 47); }',
      'src/about.css': '#rendered-about { color: rgb(19, 73, 181); }',
    },
  })
})

for (const mode of ['dev', 'build'] as const) {
  test.describe(mode, () => {
    const fixture = useFixture({ root, mode })

    test('styles the route component and retains its server reference', async ({
      page,
    }) => {
      using _ = expectNoPageError(page)
      await page.goto(fixture.url())
      const home = page.locator('#rendered-home')
      await expect(home).toHaveText('Home')
      await waitForHydration(page, 'button')
      await page.getByRole('button', { name: 'Render again' }).click()
      await expect(page.locator('#reference-result')).toHaveText('Home')
      const homeColor = await home
        .first()
        .evaluate((el) => getComputedStyle(el).color)
      await page.goto(fixture.url('/about'))
      const about = page.locator('#rendered-about')
      await expect(about).toHaveText('About')
      const aboutColor = await about.evaluate(
        (el) => getComputedStyle(el).color,
      )
      expect({ homeColor, aboutColor }).toEqual({
        homeColor: 'rgb(13, 119, 47)',
        aboutColor: 'rgb(19, 73, 181)',
      })
    })
  })
}
