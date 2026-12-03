import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import {
  type Page,
  type Response as PlaywrightResponse,
  expect,
  test,
} from '@playwright/test'
import { x } from 'tinyexec'
import { normalizePath, type Rollup } from 'vite'
import { type Fixture, useCreateEditor, useFixture } from './fixture'
import {
  expectNoPageError,
  expectNoReload,
  testNoJs,
  waitForHydration,
} from './helper'

test.describe('dev-default', () => {
  const f = useFixture({ root: 'examples/basic', mode: 'dev' })
  defineTest(f)

  test('findSourceMapURL does not read files by file URL', async () => {
    const requestUrl = new URL(f.url('__vite_rsc_findSourceMapURL'))
    requestUrl.searchParams.set(
      'filename',
      new URL('../examples/basic/package.json', import.meta.url).href,
    )
    requestUrl.searchParams.set('environmentName', 'Server')
    const response = await fetch(requestUrl)
    expect(response.status).toBe(404)
  })

  test('encryption key is not served to client', async () => {
    const response = await fetch(
      f.url('@id/__x00__virtual:vite-rsc/encryption-key'),
    )
    expect(response.status).toBe(500)
    expect(await response.text()).not.toContain('export default')
  })
})

test.describe('dev-initial', () => {
  const f = useFixture({ root: 'examples/basic', mode: 'dev' })

  // verify css is collected properly on server startup (i.e. empty module graph)
  testNoJs('style', async ({ page }) => {
    await page.goto(f.url('./'))
    await expect(page.locator('.test-style-client')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
    await expect(page.locator('.test-style-server')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
    await expect(page.locator('.test-tw-client')).toHaveCSS(
      'color',
      // blue-500
      'rgb(0, 0, 255)',
    )
    await expect(page.locator('.test-tw-server')).toHaveCSS(
      'color',
      // red-500
      'rgb(255, 0, 0)',
    )
  })
})

test.describe('build-default', () => {
  const f = useFixture({ root: 'examples/basic', mode: 'build' })
  defineTest(f)

  test('server-chunk-based client chunks', async () => {
    const { chunks }: { chunks: Rollup.OutputChunk[] } = JSON.parse(
      f.createEditor('dist/client/.vite/test.json').read(),
    )
    const expectedGroups = {
      'facade:src/routes/chunk2/client1.tsx': ['src/routes/chunk2/client1.tsx'],
      'facade:src/routes/chunk2/server2.tsx': [
        'src/routes/chunk2/client2.tsx',
        'src/routes/chunk2/client2b.tsx',
      ],
      'shared:src/routes/chunk2/client3.tsx': ['src/routes/chunk2/client3.tsx'],
    }
    const actualGroups: Record<string, string[]> = {}
    for (const key in expectedGroups) {
      const groupId = `\0virtual:vite-rsc/client-references/group/${key}`
      const groupChunk = chunks.find((c) => c.facadeModuleId === groupId)
      if (groupChunk) {
        actualGroups[key] = groupChunk.moduleIds
          .filter((id) => id !== groupId)
          .map((id) => normalizePath(path.relative(f.root, id)))
      }
    }
    expect(actualGroups).toEqual(expectedGroups)
  })
})

test.describe('custom-client-chunks', () => {
  const f = useFixture({
    root: 'examples/basic',
    mode: 'build',
    cliOptions: {
      env: {
        TEST_CUSTOM_CLIENT_CHUNKS: 'true',
      },
    },
  })

  test('basic', async () => {
    const { chunks }: { chunks: Rollup.OutputChunk[] } = JSON.parse(
      f.createEditor('dist/client/.vite/test.json').read(),
    )
    const chunk = chunks.find((c) => c.name === 'custom-chunk')
    const expected = [1, 2, 3].map((i) =>
      normalizePath(path.join(f.root, `src/routes/chunk/client${i}.tsx`)),
    )
    expect(chunk?.moduleIds).toEqual(expect.arrayContaining(expected))
  })
})

test.describe('dev-non-optimized-cjs', () => {
  test.beforeAll(async () => {
    // remove explicitly added optimizeDeps.include
    const editor = f.createEditor('vite.config.ts')
    await editor.edit((s) =>
      s.replace(
        `include: ['@vitejs/test-dep-transitive-cjs > @vitejs/test-dep-cjs'],`,
        ``,
      ),
    )
  })

  const f = useFixture({
    root: 'examples/basic',
    mode: 'dev',
    cliOptions: {
      env: {
        DEBUG: 'vite-rsc:cjs',
      },
    },
  })

  test('show warning', async ({ page }) => {
    await page.goto(f.url())
    expect(f.proc().stderr()).toMatch(
      /non-optimized CJS dependency in 'ssr' environment.*@vitejs\/test-dep-cjs\/index.js/,
    )
  })
})

test.describe('dev-inconsistent-client-optimization', () => {
  test.beforeAll(async () => {
    // remove explicitly added optimizeDeps.exclude
    const editor = f.createEditor('vite.config.ts')
    await editor.edit((s) =>
      s.replace(`'@vitejs/test-dep-client-in-server2/client',`, ``),
    )
  })

  const f = useFixture({
    root: 'examples/basic',
    mode: 'dev',
  })

  test('show warning', async ({ page }) => {
    await page.goto(f.url())
    expect(f.proc().stderr()).toContain(
      'client component dependency is inconsistently optimized.',
    )
  })
})

test.describe('build-stable-chunks', () => {
  const root = 'examples/basic'
  const createEditor = useCreateEditor(root)

  test('basic', async () => {
    // 1st build
    await x('pnpm', ['build'], {
      throwOnError: true,
      nodeOptions: {
        cwd: root,
      },
    })
    const manifest1: import('vite').Manifest = JSON.parse(
      createEditor('dist/client/.vite/manifest.json').read(),
    )

    // edit src/routes/client.tsx
    const editor = createEditor('src/routes/client.tsx')
    await editor.edit((s) => s.replace('client-counter', 'client-counter-v2'))

    // 2nd build
    await x('pnpm', ['build'], {
      throwOnError: true,
      nodeOptions: {
        cwd: root,
      },
    })
    const manifest2: import('vite').Manifest = JSON.parse(
      createEditor('dist/client/.vite/manifest.json').read(),
    )

    // compare two mainfest.json
    const files1 = new Set(Object.values(manifest1).map((v) => v.file))
    const files2 = new Set(Object.values(manifest2).map((v) => v.file))
    const oldChunks = Object.entries(manifest2)
      .filter(([_k, v]) => !files1.has(v.file))
      .map(([k]) => k)
      .sort()
    const newChunks = Object.entries(manifest1)
      .filter(([_k, v]) => !files2.has(v.file))
      .map(([k]) => k)
      .sort()
    expect(newChunks).toEqual([
      'src/framework/entry.browser.tsx',
      'virtual:vite-rsc/client-references/group/facade:src/routes/root.tsx',
    ])
    expect(oldChunks).toEqual(newChunks)
  })
})

function defineTest(f: Fixture) {
  test('basic', async ({ page }) => {
    using _ = expectNoPageError(page)
    await page.goto(f.url())
    await waitForHydration(page)
    expect(f.proc().stderr()).toBe('')
  })

  test('onClientReference callback', async ({ page }) => {
    const response = await page.request.get(f.url('__test_onClientReference'))
    expect(response.ok()).toBe(true)
    const data = await response.json()
    expect(data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          deps: expect.objectContaining({
            js: expect.any(Array),
            css: expect.any(Array),
          }),
        }),
      ]),
    )
  })

  test('client component', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await page.getByRole('button', { name: 'client-counter: 0' }).click()
    await page.getByRole('button', { name: 'client-counter: 1' }).click()
  })

  test('import environment', async ({ page }) => {
    await page.goto(f.url())
    await expect(page.getByTestId('import-environment')).toHaveText(
      '[test-import-environment: test-ssr-module: test-rsc-module]',
    )
  })

  test('server action @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await using _ = await expectNoReload(page)
    await testAction(page)
  })

  testNoJs('server action @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testAction(page)
  })

  async function testAction(page: Page) {
    await page.getByRole('button', { name: 'server-counter: 0' }).click()
    await page.getByRole('button', { name: 'server-counter: 1' }).click()
    await expect(
      page.getByRole('button', { name: 'server-counter: 2' }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'server-counter-reset' }).click()
    await expect(
      page.getByRole('button', { name: 'server-counter: 0' }),
    ).toBeVisible()
  }

  test('useActionState @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await using _ = await expectNoReload(page)
    await testUseActionState(page)
  })

  testNoJs('useActionState @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testUseActionState(page)
  })

  test('useActionState nojs to js', async ({ page, browserName }) => {
    // firefox seems to cache html and route interception doesn't work
    test.skip(browserName === 'firefox')

    // this test fails without `formState` passed to `hydrateRoot(..., { formState })`

    // intercept request to disable js
    let js: boolean
    await page.route(f.url(), async (route) => {
      if (!js) {
        await route.continue({ url: route.request().url() + '?__nojs' })
        return
      }
      await route.continue()
    })

    // no js
    js = false
    await page.goto(f.url())
    await expect(page.getByTestId('use-action-state')).toContainText(
      'test-useActionState: 0',
    )
    await page.getByTestId('use-action-state').click()
    await expect(page.getByTestId('use-action-state')).toContainText(
      'test-useActionState: 1',
    )

    // with js (hydration)
    js = true
    await page.getByTestId('use-action-state').click()
    await waitForHydration(page)
    await expect(page.getByTestId('use-action-state')).toContainText(
      'test-useActionState: 2', // this becomes "0" without formState
    )
  })

  async function testUseActionState(page: Page) {
    await expect(page.getByTestId('use-action-state')).toContainText(
      'test-useActionState: 0',
    )
    await page.getByTestId('use-action-state').click()
    await expect(page.getByTestId('use-action-state')).toContainText(
      'test-useActionState: 1',
    )
    await page.getByTestId('use-action-state').click()
    await expect(page.getByTestId('use-action-state')).toContainText(
      'test-useActionState: 2',
    )
  }

  test('non form action error @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('non-form-action-error')).toContainText('?')
    await page.getByTestId('non-form-action-error').click()
    await expect(page.getByTestId('non-form-action-error')).toContainText(
      'non-form-action-error',
    )
  })

  test('non form action args @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('non-form-action-args')).toContainText('?')
    await page.getByTestId('non-form-action-args').click()
    await expect(page.getByTestId('non-form-action-args')).toContainText(
      'received: test-42',
    )
  })

  test('use server export all @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)

    await expect(page.getByTestId('test-action-export-all-server')).toHaveText(
      'export-all-server-to-server: 0',
    )
    await page.getByTestId('test-action-export-all-server').click()
    await expect(page.getByTestId('test-action-export-all-server')).toHaveText(
      'export-all-server-to-server: 1',
    )

    await expect(page.getByTestId('test-action-export-all-client')).toHaveText(
      'export-all-server-to-client: ?',
    )
    await page.getByTestId('test-action-export-all-client').click()
    await expect(page.getByTestId('test-action-export-all-client')).toHaveText(
      'export-all-server-to-client: export-all-client',
    )
  })

  test('useActionState with jsx @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await using _ = await expectNoReload(page)
    await testUseActionStateJsx(page)
  })

  testNoJs('useActionState with jsx @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testUseActionStateJsx(page, { js: false })
  })

  async function testUseActionStateJsx(page: Page, options?: { js?: boolean }) {
    await page.getByTestId('use-action-state-jsx').getByRole('button').click()
    await expect(page.getByTestId('use-action-state-jsx')).toContainText(
      /\(ok\)/,
    )

    // 1st call "works" but it shows an error during reponse and it breaks 2nd call.
    //   Failed to serialize an action for progressive enhancement:
    //   Error: React Element cannot be passed to Server Functions from the Client without a temporary reference set. Pass a TemporaryReferenceSet to the options.
    //     [Promise, <span/>]
    if (!options?.js) return

    await page.getByTestId('use-action-state-jsx').getByRole('button').click()
    await expect(page.getByTestId('use-action-state-jsx')).toContainText(
      /\(ok\).*\(ok\)/,
    )
  }

  test.describe(() => {
    test.skip(f.mode !== 'build')

    testNoJs('module preload on ssr', async ({ page }) => {
      await page.goto(f.url())
      const links: Record<string, { fetchpriority: string | null }> = await page
        .locator(`head >> link[rel="modulepreload"]`)
        .evaluateAll((elements) =>
          Object.fromEntries(
            elements.map((el) => [
              el.getAttribute('href'),
              { fetchpriority: el.getAttribute('fetchpriority') },
            ]),
          ),
        )
      const manifest = JSON.parse(
        readFileSync(
          f.root + '/dist/rsc/__vite_rsc_assets_manifest.js',
          'utf-8',
        ).slice('export default '.length),
      )
      const hashString = (v: string) =>
        createHash('sha256').update(v).digest().toString('hex').slice(0, 12)
      const deps =
        manifest.clientReferenceDeps[hashString('src/routes/client.tsx')]
      const srcs = Object.keys(links)
      expect(srcs).toEqual(expect.arrayContaining(deps.js))

      const priorities: Record<string, string[]> = {}
      for (const [href, { fetchpriority }] of Object.entries(links)) {
        ;(priorities[fetchpriority ?? 'default'] ??= []).push(href)
      }
      // client entry deps keep their default priority, while
      // client-reference-only chunks are downgraded to low
      const clientEntryJs: string[] = manifest.clientEntryDeps?.js ?? []
      const nonClientEntryJs = deps.js.filter(
        (href: string) => !clientEntryJs.includes(href),
      )
      expect(priorities.default).toEqual(expect.arrayContaining(clientEntryJs))
      expect(priorities.low).toEqual(expect.arrayContaining(nonClientEntryJs))
      expect(clientEntryJs.length).toBeGreaterThan(0)
      expect(nonClientEntryJs.length).toBeGreaterThan(0)
      expect(Object.keys(priorities).sort()).toEqual(['default', 'low'])

      // When separately chunked client references share CSS, Vite removes the
      // temporary CSS-only JS chunk. The manifest should keep the shared CSS
      // without retaining a dependency on that removed chunk.
      const sharedClientDeps = [
        'src/routes/shared-client-css/client1.tsx',
        'src/routes/shared-client-css/client2.tsx',
      ].map((id) => manifest.clientReferenceDeps[hashString(id)])
      expect(sharedClientDeps[0].css).toEqual(sharedClientDeps[1].css)
      expect(sharedClientDeps[0].css).toHaveLength(1)
      const getClientAssetPath = (url: string) =>
        path.join(f.root, 'dist/client', url)
      expect(
        readFileSync(getClientAssetPath(sharedClientDeps[0].css[0]), 'utf-8'),
      ).toContain('.shared-client-css')
      for (const deps of sharedClientDeps) {
        for (const url of deps.js) {
          expect(existsSync(getClientAssetPath(url))).toBe(true)
        }
      }
    })

    // Vite's preload helper sets the nonce of the links it inserts from
    // `<meta property="csp-nonce">`, so the meta has to keep the document's
    // nonce across client navigations. The example's CSP also allows these
    // links through `'self'`, so a wrong nonce blocks nothing here and the
    // test checks `.nonce` directly. It would block them under a nonce-only CSP.
    // Build only: in dev, client chunks load without Vite's preload helper and
    // insert no links.
    test('csp nonce of links added on client navigation', async ({ page }) => {
      // take the document's nonce from the CSP header of the initial html
      const response = await page.goto(f.url())
      const documentNonce = response
        ?.headers()
        ['content-security-policy']?.match(/'nonce-([^']+)'/)?.[1]
      expect(documentNonce).toBeTruthy()
      await waitForHydration(page)

      // read `.nonce` as a DOM property, since browsers hide the attribute
      const getLinks = () =>
        page
          .locator('link[rel="modulepreload"], link[rel="stylesheet"]')
          .evaluateAll((elements) =>
            elements.map((el) => ({
              href: (el as HTMLLinkElement).href,
              nonce: (el as HTMLLinkElement).nonce,
            })),
          )

      // each navigation renders a lazy client component with its own chunk and css.
      // the 1st navigation's chunks load before its payload commits, so only
      // the 2nd navigation catches a meta replaced by a navigation payload.
      for (const [step, color] of [
        [1, 'rgb(0, 100, 100)'],
        [2, 'rgb(0, 100, 200)'],
      ]) {
        // navigate and wait for the new component's css to apply
        const hrefsBefore = new Set((await getLinks()).map((l) => l.href))
        await page
          .getByRole('link', { name: `test-csp-nonce-nav-${step}` })
          .click()
        await expect(page.locator(`.test-csp-nonce-nav${step}`)).toHaveCSS(
          'color',
          color as string,
        )
        // the links Vite inserted for this navigation include its js and css,
        // and all of them carry the document's nonce. the js/css check only
        // keeps the nonce check from passing on no links, so it doesn't pin
        // the exact chunks, which depend on how the bundler splits them.
        const added = (await getLinks()).filter((l) => !hrefsBefore.has(l.href))
        expect(added.map((l) => new URL(l.href).pathname)).toEqual(
          expect.arrayContaining([
            expect.stringMatching(/\.js$/),
            expect.stringMatching(/\.css$/),
          ]),
        )
        expect(added).toEqual(
          added.map((l) => ({ href: l.href, nonce: documentNonce })),
        )
      }
    })
  })

  test.describe(() => {
    test.skip(f.mode !== 'dev')

    test('server reference update @js', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      await testServerActionUpdate(page, { js: true })
    })

    test('server reference update @nojs', async ({ page }) => {
      await page.goto(f.url())
      await testServerActionUpdate(page, { js: false })
    })
  })

  async function testServerActionUpdate(page: Page, options: { js: boolean }) {
    await page.getByRole('button', { name: 'server-counter: 0' }).click()
    await expect(
      page.getByRole('button', { name: 'server-counter: 1' }),
    ).toBeVisible()

    // update server code
    const editor = f.createEditor('src/routes/action/action.tsx')
    await editor.edit((s) =>
      s.replace('const TEST_UPDATE = 1\n', 'const TEST_UPDATE = 10\n'),
    )
    await expect(async () => {
      if (!options.js) await page.goto(f.url())
      await expect(
        page.getByRole('button', { name: 'server-counter: 0' }),
      ).toBeVisible({ timeout: 10 })
    }).toPass()

    await page.getByRole('button', { name: 'server-counter: 0' }).click()
    await expect(
      page.getByRole('button', { name: 'server-counter: 10' }),
    ).toBeVisible()

    await editor.reset()
    await expect(async () => {
      if (!options.js) await page.goto(f.url())
      await expect(
        page.getByRole('button', { name: 'server-counter: 0' }),
      ).toBeVisible({ timeout: 10 })
    }).toPass()
  }

  test.describe(() => {
    test.skip(f.mode !== 'dev')

    test('client hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await page.getByRole('button', { name: 'client-counter: 0' }).click()
      await expect(
        page.getByRole('button', { name: 'client-counter: 1' }),
      ).toBeVisible()

      const editor = f.createEditor('src/routes/client.tsx')
      await editor.edit((s) =>
        s.replace('client-counter', 'client-[edit]-counter'),
      )
      await expect(
        page.getByRole('button', { name: 'client-[edit]-counter: 1' }),
      ).toBeVisible()

      // check next ssr is also updated
      const res = await page.goto(f.url())
      expect(await res?.text()).toContain('client-[edit]-counter')
      await waitForHydration(page)
      await editor.reset()
      await page.getByRole('button', { name: 'client-counter: 0' }).click()
    })

    test('shared client reference after dependency hmr and reload', async ({
      page,
    }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      const parts = page.getByTestId('test-hmr-client-dep3')
      await parts.first().getByRole('button').click()
      const editor = f.createEditor(
        'src/routes/hmr-client-dep3/client-dep-comp.tsx',
      )
      await editor.edit((s) => s.replace('[ok]', '[edited]'))
      await expect(parts.first()).toHaveText(
        'test-hmr-client-dep3: 1[ok][edited]',
      )
      await page.locator("a[href='?test-hmr-client-dep-re-render']").click()
      await expect(
        page.locator("a[href='?test-hmr-client-dep-re-render']"),
      ).toHaveText('re-render [ok]')
      await expect(parts.first()).toHaveText(
        'test-hmr-client-dep3: 1[ok][edited]',
      )

      await page.reload()
      await waitForHydration(page)
      await parts.last().getByRole('button').click()
      await expect(parts.last()).toHaveText(
        'test-hmr-client-dep3: 1[ok][edited]',
      )
      const urls = await page.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .map((entry) => new URL(entry.name))
          .filter((url) =>
            url.pathname.endsWith('/hmr-client-dep3/client-a.tsx'),
          )
          .map(String),
      )
      expect(new Set(urls).size).toBe(1)
      await editor.reset()
    })

    test('non-client-reference client hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)

      const locator = page.getByTestId('test-hmr-client-dep')
      await expect(locator).toHaveText('test-hmr-client-dep: 0[ok]')
      await locator.locator('button').click()
      await expect(locator).toHaveText('test-hmr-client-dep: 1[ok]')

      const editor = f.createEditor('src/routes/hmr-client-dep/client-dep.tsx')
      await editor.edit((s) => s.replace('[ok]', '[ok-edit]'))
      await expect(locator).toHaveText('test-hmr-client-dep: 1[ok-edit]')

      // check next rsc payload includes current client reference and preserves state
      await page.locator("a[href='?test-hmr-client-dep-re-render']").click()
      await expect(
        page.locator("a[href='?test-hmr-client-dep-re-render']"),
      ).toHaveText('re-render [ok]')
      await expect(locator).toHaveText('test-hmr-client-dep: 1[ok-edit]')

      // check next ssr is also updated
      const res = await page.request.get(f.url(), {
        headers: {
          accept: 'text/html',
        },
      })
      expect(await res?.text()).toContain('[ok-edit]')

      await editor.reset()
      await expect(locator).toHaveText('test-hmr-client-dep: 1[ok]')
    })

    test('non-self-accepting client hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)

      const locator = page.getByTestId('test-hmr-client-dep2')
      await expect(locator).toHaveText('test-hmr-client-dep2: 0[ok]')
      await locator.locator('button').click()
      await expect(locator).toHaveText('test-hmr-client-dep2: 1[ok]')

      const editor = f.createEditor('src/routes/hmr-client-dep2/client-dep.ts')
      await editor.edit((s) => s.replace('[ok]', '[ok-edit]'))
      await expect(locator).toHaveText('test-hmr-client-dep2: 1[ok-edit]')

      // check next rsc payload includes an updated client reference and preserves state
      await page.locator("a[href='?test-hmr-client-dep2-re-render']").click()
      await expect(
        page.locator("a[href='?test-hmr-client-dep2-re-render']"),
      ).toHaveText('re-render [ok]')
      await expect(locator).toHaveText('test-hmr-client-dep2: 1[ok-edit]')

      // check next ssr is also updated
      const res = await page.request.get(f.url(), {
        headers: {
          accept: 'text/html',
        },
      })
      expect(await res?.text()).toContain('[ok-edit]')

      await editor.reset()
      await expect(locator).toHaveText('test-hmr-client-dep2: 1[ok]')
    })

    test('server hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      const editor = f.createEditor('src/routes/action/server.tsx')
      await editor.edit((s) =>
        s.replace('server-counter', 'server-[edit]-counter'),
      )
      await expect(
        page.getByRole('button', { name: 'server-[edit]-counter: 0' }),
      ).toBeVisible()
      await editor.reset()
      await expect(
        page.getByRole('button', { name: 'server-counter: 0' }),
      ).toBeVisible()
    })

    test('module invalidation', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)

      // change child module state
      const locator = page.getByTestId('test-module-invalidation-server')
      await expect(locator).toContainText('[dep: 0]')
      locator.getByRole('button').click()
      await expect(locator).toContainText('[dep: 1]')

      // change parent module
      const editor = f.createEditor('src/routes/module-invalidation/server.tsx')
      await editor.edit((s) => s.replace('[dep:', '[dep-edit:'))

      // preserve child module state
      await expect(locator).toContainText('[dep-edit: 1]')
      await editor.reset()
      await expect(locator).toContainText('[dep: 1]')
    })

    test('shared hmr basic', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)

      // Test initial state
      await expect(page.getByTestId('test-hmr-shared-server')).toContainText(
        '(shared1, shared2)',
      )
      await expect(page.getByTestId('test-hmr-shared-client')).toContainText(
        '(shared1, shared2)',
      )

      // Test 1: Component HMR (shared1.tsx)
      const editor1 = f.createEditor('src/routes/hmr-shared/shared1.tsx')
      await editor1.edit((s) => s.replace('shared1', 'shared1-edit'))

      // Verify both server and client components updated
      await expect(page.getByTestId('test-hmr-shared-server')).toContainText(
        '(shared1-edit, shared2)',
      )
      await expect(page.getByTestId('test-hmr-shared-client')).toContainText(
        '(shared1-edit, shared2)',
      )

      await editor1.reset()
      await expect(page.getByTestId('test-hmr-shared-server')).toContainText(
        '(shared1, shared2)',
      )
      await expect(page.getByTestId('test-hmr-shared-client')).toContainText(
        '(shared1, shared2)',
      )

      // Test 2: Non-component HMR (shared2.tsx)
      const editor2 = f.createEditor('src/routes/hmr-shared/shared2.tsx')
      await editor2.edit((s) => s.replace('shared2', 'shared2-edit'))

      // Verify both server and client components updated
      await expect(page.getByTestId('test-hmr-shared-server')).toContainText(
        '(shared1, shared2-edit)',
      )
      await expect(page.getByTestId('test-hmr-shared-client')).toContainText(
        '(shared1, shared2-edit)',
      )

      await editor2.reset()
      await expect(page.getByTestId('test-hmr-shared-server')).toContainText(
        '(shared1, shared2)',
      )
      await expect(page.getByTestId('test-hmr-shared-client')).toContainText(
        '(shared1, shared2)',
      )
    })

    // for this use case to work, server refetch/render and client hmr needs to applied atomically
    // at the same time. Next.js doesn't seem to support this either.
    // https://github.com/hi-ogawa/reproductions/tree/main/next-rsc-hmr-shared-module
    test('shared hmr not atomic', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await expect(page.getByTestId('test-hmr-shared-atomic')).toContainText(
        'ok (test-shared)',
      )

      // non-atomic update causes an error
      const editor = f.createEditor('src/routes/hmr-shared/atomic/shared.tsx')
      await editor.edit((s) => s.replace('test-shared', 'test-shared-edit'))
      await expect(page.getByTestId('test-hmr-shared-atomic')).toContainText(
        'ErrorBoundary',
      )

      await page.reload()
      await expect(page.getByText('ok (test-shared-edit)')).toBeVisible()

      // non-atomic update causes an error
      await editor.reset()
      await expect(page.getByTestId('test-hmr-shared-atomic')).toContainText(
        'ErrorBoundary',
      )

      await page.reload()
      await expect(page.getByText('ok (test-shared)')).toBeVisible()
    })

    test('hmr switch server to client', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)

      await expect(page.getByTestId('test-hmr-switch-server')).toContainText(
        '(useState: false)',
      )
      const editor = f.createEditor('src/routes/hmr-switch/server.tsx')
      await editor.edit((s) => `"use client";\n` + s)
      await expect(page.getByTestId('test-hmr-switch-server')).toContainText(
        '(useState: true)',
      )

      await page.waitForTimeout(100)
      await editor.reset()
      await expect(page.getByTestId('test-hmr-switch-server')).toContainText(
        '(useState: false)',
      )
    })

    test('hmr switch client to server', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)

      await expect(page.getByTestId('test-hmr-switch-client')).toContainText(
        '(useState: true)',
      )
      const editor = f.createEditor('src/routes/hmr-switch/client.tsx')
      await editor.edit((s) => s.replace(`'use client'`, ''))
      await expect(page.getByTestId('test-hmr-switch-client')).toContainText(
        '(useState: false)',
      )

      await page.waitForTimeout(100)
      await editor.reset()
      await expect(page.getByTestId('test-hmr-switch-client')).toContainText(
        '(useState: true)',
      )
    })
  })

  test('css @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await testCssBasic(page)
  })

  testNoJs('css @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testCss(page)
    // Only check stylesheets generated by plugin-rsc, not user-authored links.
    const crossOrigins = await page
      .locator('link[rel="stylesheet"][data-precedence^="vite-rsc/"]')
      .evaluateAll((links) =>
        links.map((link) => link.getAttribute('crossorigin')),
      )
    expect(crossOrigins.length).toBeGreaterThan(0)
    // Rendered links preserve `"anonymous"`, while ReactDOM.preinit normalizes it to `""`.
    expect(
      crossOrigins.every((value) => value === 'anonymous' || value === ''),
    ).toBe(true)
  })

  test('css of repeated server component is not repeated in payload', async ({
    page,
  }) => {
    async function countCssLinks(count: number) {
      const response = await page.request.get(
        f.url(`_.rsc?test-style-server-repeated=${count}`),
      )
      expect(response.ok()).toBe(true)
      const payload = await response.text()
      // Count <link> elements written out in full by their prop key. Flight writes
      // a repeated copy of the same link array as a reference to the first, which
      // doesn't contain the key, e.g. in dev:
      //   3a:[["$","link","css:/src/routes/style-server-repeated/item.css",{…,"data-rsc-css-href":…}],…]
      //   41:"$3a"
      // The count covers every CSS link on the page, so compare it against N=1.
      return payload.split('"data-rsc-css-href"').length - 1
    }
    expect(await countCssLinks(5)).toBe(await countCssLinks(1))

    await page.goto(f.url('./?test-style-server-repeated=3'))
    await waitForHydration(page)
    for (let i = 0; i < 3; i++) {
      await expect(
        page.getByTestId(`test-style-server-repeated-${i}`),
      ).toHaveCSS('color', 'rgb(0, 128, 0)')
    }
  })

  test('resource nonce', async () => {
    // Browsers hide `nonce` from `getAttribute`, so inspect the raw HTML.
    // Fetch twice so the second request covers client reference modules that
    // `load` already cached, with a nonce different from the first.
    const nonces: string[] = []
    for (let i = 0; i < 2; i++) {
      const html = await (await fetch(f.url())).text()
      const nonce = html.match(
        /<meta\b[^>]*property="csp-nonce"[^>]*nonce="([^"]+)"/,
      )?.[1]
      expect(nonce).toBeTruthy()
      nonces.push(nonce!)
      // server components' css rendered by `Resources`
      const cssLinks = html.match(/<link\b[^>]*data-rsc-css-href[^>]*>/g) ?? []
      expect(cssLinks.length).toBeGreaterThan(0)
      for (const link of cssLinks) {
        expect(link).toContain(`nonce="${nonce}"`)
      }
      // client references' js preloaded during SSR, which has deps only on build
      if (f.mode === 'build') {
        const preloads =
          html.match(/<link\b[^>]*rel="modulepreload"[^>]*>/g) ?? []
        expect(preloads.length).toBeGreaterThan(0)
        for (const link of preloads) {
          expect(link).toContain(`nonce="${nonce}"`)
        }
      }
    }
    expect(nonces[0]).not.toBe(nonces[1])
  })

  async function testCssBasic(page: Page) {
    await testCss(page)
    await expect(page.locator('.test-dep-css-in-server')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
    await expect(page.locator('.test-style-server-manual')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
    await expect(page.getByTestId('css-module-client')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
    await expect(page.getByTestId('css-module-server')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
    await expect(page.locator('.test-style-url-client')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
    await expect(page.locator('.test-style-url-server')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
  }

  async function testCss(page: Page, color = 'rgb(255, 165, 0)') {
    await expect(page.locator('.test-style-client')).toHaveCSS('color', color)
    await expect(page.locator('.test-style-server')).toHaveCSS('color', color)
  }

  test.describe(() => {
    test.skip(f.mode !== 'dev')

    test('css hmr client', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)

      await using _ = await expectNoReload(page)
      const editor = f.createEditor('src/routes/style-client/client.css')
      await editor.edit((s) =>
        s.replaceAll('rgb(255, 165, 0)', 'rgb(0, 165, 255)'),
      )
      await expect(page.locator('.test-style-client')).toHaveCSS(
        'color',
        'rgb(0, 165, 255)',
      )
      await editor.edit((s) =>
        s.replaceAll(
          `color: rgb(0, 165, 255);`,
          `/* color: rgb(0, 165, 255); */`,
        ),
      )
      await expect(page.locator('.test-style-client')).toHaveCSS(
        'color',
        'rgb(0, 0, 0)',
      )
      // wait longer for multiple edits
      await page.waitForTimeout(100)
      await editor.reset()
      await expect(page.locator('.test-style-client')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )
      await expectNoDuplicateServerCss(page)
    })

    async function expectNoDuplicateServerCss(page: Page) {
      // verify duplicate client-reference style link are removed
      await expect(
        page.locator(
          'link[rel="stylesheet"][data-precedence="vite-rsc/client-reference"]',
        ),
      ).toHaveCount(0)
      await expect(
        page
          .locator(
            'link[rel="stylesheet"][data-precedence="vite-rsc/importer-resources"]',
          )
          .nth(0),
      ).toBeAttached()
      await expect(
        page
          .locator(
            'link[rel="stylesheet"][data-precedence="test-style-manual-link"]',
          )
          .nth(0),
      ).toBeAttached()
    }

    test('no duplicate server css', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await expectNoDuplicateServerCss(page)
    })

    test('adding/removing css client @js', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      await testAddRemoveCssClient(page, { js: true })
    })

    testNoJs('adding/removing css client @nojs', async ({ page }) => {
      await page.goto(f.url())
      await testAddRemoveCssClient(page, { js: false })
    })

    async function testAddRemoveCssClient(
      page: Page,
      options: { js: boolean },
    ) {
      await expect(page.locator('.test-style-client-dep')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )

      // remove css import
      const editor = f.createEditor('src/routes/style-client/client-dep.tsx')
      await editor.edit((s) =>
        s.replaceAll(
          `import './client-dep.css'`,
          `/* import './client-dep.css' */`,
        ),
      )
      await page.waitForTimeout(100)
      await expect(async () => {
        if (!options.js) await page.reload()
        await expect(page.locator('.test-style-client-dep')).toHaveCSS(
          'color',
          'rgb(0, 0, 0)',
          { timeout: 10 },
        )
      }).toPass()

      // add back css import
      await editor.reset()
      await page.waitForTimeout(100)
      await expect(async () => {
        if (!options.js) await page.reload()
        await expect(page.locator('.test-style-client-dep')).toHaveCSS(
          'color',
          'rgb(255, 165, 0)',
          { timeout: 10 },
        )
      }).toPass()
    }

    test('css hmr server', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)

      await using _ = await expectNoReload(page)
      const editor = f.createEditor('src/routes/style-server/server.css')
      await editor.edit((s) =>
        s.replaceAll('rgb(255, 165, 0)', 'rgb(0, 165, 255)'),
      )
      await expect(page.locator('.test-style-server')).toHaveCSS(
        'color',
        'rgb(0, 165, 255)',
      )
      await editor.edit((s) =>
        s.replaceAll(
          `color: rgb(0, 165, 255);`,
          `/* color: rgb(0, 165, 255); */`,
        ),
      )
      await expect(page.locator('.test-style-server')).toHaveCSS(
        'color',
        'rgb(0, 0, 0)',
      )
      await editor.reset()
      await expect(page.locator('.test-style-server')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )
      await expect(page.locator('.test-style-server-manual')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )
      await expectNoDuplicateServerCss(page)
    })

    // TODO: need a way to remove css links on server hmr. for now, it requires a manually reload.
    test('adding/removing css server @js', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await expect(page.locator('.test-style-server')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )

      const editor = f.createEditor('src/routes/style-server/server.tsx')

      // removing and adding new css works via hmr
      {
        await using _ = await expectNoReload(page)

        // remove css import
        await editor.edit((s) =>
          s.replaceAll(`import './server.css'`, `/* import './server.css' */`),
        )
        await expect(page.locator('.test-style-server')).toHaveCSS(
          'color',
          'rgb(0, 0, 0)',
        )

        // add new css
        await editor.edit((s) =>
          s.replaceAll(`/* import './server.css' */`, `import './server2.css'`),
        )
        await expect(page.locator('.test-style-server')).toHaveCSS(
          'color',
          'rgb(0, 255, 165)',
        )
      }

      // TODO: React doesn't re-inert same css link. so manual reload is required.
      await editor.reset()
      await page.waitForTimeout(100)
      await expect(async () => {
        await page.reload()
        await expect(page.locator('.test-style-server')).toHaveCSS(
          'color',
          'rgb(255, 165, 0)',
          { timeout: 10 },
        )
      }).toPass()
    })

    testNoJs('adding/removing css server @nojs', async ({ page }) => {
      await page.goto(f.url())
      await testAddRemoveCssServer(page, { js: false })
    })

    async function testAddRemoveCssServer(
      page: Page,
      options: { js: boolean },
    ) {
      await expect(page.locator('.test-style-server')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )

      // remove css import
      const editor = f.createEditor('src/routes/style-server/server.tsx')
      await editor.edit((s) =>
        s.replaceAll(`import './server.css'`, `/* import './server.css' */`),
      )
      await page.waitForTimeout(100)
      await expect(async () => {
        if (!options.js) await page.reload()
        await expect(page.locator('.test-style-server')).toHaveCSS(
          'color',
          'rgb(0, 0, 0)',
          { timeout: 10 },
        )
      }).toPass()

      // add back css import
      await editor.reset()
      await page.waitForTimeout(100)
      await expect(async () => {
        if (!options.js) await page.reload()
        await expect(page.locator('.test-style-server')).toHaveCSS(
          'color',
          'rgb(255, 165, 0)',
          { timeout: 10 },
        )
      }).toPass()
    }

    test('css module client hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      const editor = f.createEditor('src/routes/style-client/client.module.css')
      await editor.edit((s) =>
        s.replaceAll('rgb(255, 165, 0)', 'rgb(0, 165, 255)'),
      )
      await expect(page.getByTestId('css-module-client')).toHaveCSS(
        'color',
        'rgb(0, 165, 255)',
      )
      await editor.edit((s) =>
        s.replaceAll(
          'color: rgb(0, 165, 255);',
          '/* color: rgb(0, 165, 255); */',
        ),
      )
      await expect(page.getByTestId('css-module-client')).toHaveCSS(
        'color',
        'rgb(0, 0, 0)',
      )
      // wait longer for multiple edits
      // resetting too fast seems to miss hmr update for fast machine
      // (ubuntu / chromium on CI since playwright 1.60.0)
      await page.waitForTimeout(100)
      await editor.reset()
      await expect(page.getByTestId('css-module-client')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )
    })

    test('css module server hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      const editor = f.createEditor('src/routes/style-server/server.module.css')
      await editor.edit((s) =>
        s.replaceAll('rgb(255, 165, 0)', 'rgb(0, 165, 255)'),
      )
      await expect(page.getByTestId('css-module-server')).toHaveCSS(
        'color',
        'rgb(0, 165, 255)',
      )
      await editor.edit((s) =>
        s.replaceAll(
          'color: rgb(0, 165, 255);',
          '/* color: rgb(0, 165, 255); */',
        ),
      )
      await expect(page.getByTestId('css-module-server')).toHaveCSS(
        'color',
        'rgb(0, 0, 0)',
      )
      await page.waitForTimeout(100)
      await editor.reset()
      await expect(page.getByTestId('css-module-server')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )
    })

    test('css shared hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      const server = page.getByTestId('style-shared-server')
      const client = page.getByTestId('style-shared-client')
      await expect(server).toHaveCSS('color', 'rgb(255, 165, 0)')
      await expect(client).toHaveCSS('color', 'rgb(255, 165, 0)')

      const editor = f.createEditor('src/routes/style-shared/shared.css')
      await editor.edit((s) =>
        s.replaceAll('rgb(255, 165, 0)', 'rgb(0, 165, 255)'),
      )
      await expect(server).toHaveCSS('color', 'rgb(0, 165, 255)')
      await expect(client).toHaveCSS('color', 'rgb(0, 165, 255)')

      // TODO: cover rule removal. After a prior server CSS HMR update, shared
      // CSS can keep a stale client-side style rule here.
      // editor.edit((s) =>
      //   s.replaceAll(
      //     'color: rgb(0, 165, 255);',
      //     '/* color: rgb(0, 165, 255); */',
      //   ),
      // )
      // await expect(server).toHaveCSS('color', 'rgb(0, 0, 0)')
      // await expect(client).toHaveCSS('color', 'rgb(0, 0, 0)')

      // editor.reset()
      // await expect(server).toHaveCSS('color', 'rgb(255, 165, 0)')
      // await expect(client).toHaveCSS('color', 'rgb(255, 165, 0)')
    })

    test('css module shared hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      const serverCard = page.getByTestId('css-module-shared-server')
      const clientCard = page.getByTestId('css-module-shared-client')
      await expect(serverCard).toHaveCSS('color', 'rgb(255, 165, 0)')
      await expect(clientCard).toHaveCSS('color', 'rgb(255, 165, 0)')

      const editor = f.createEditor('src/routes/style-shared/shared.module.css')
      await editor.edit((s) =>
        s.replaceAll('rgb(255, 165, 0)', 'rgb(0, 165, 255)'),
      )
      await expect(serverCard).toHaveCSS('color', 'rgb(0, 165, 255)')
      await expect(clientCard).toHaveCSS('color', 'rgb(0, 165, 255)')

      await editor.edit((s) =>
        s.replaceAll(
          'color: rgb(0, 165, 255);',
          '/* color: rgb(0, 165, 255); */',
        ),
      )
      await expect(serverCard).toHaveCSS('color', 'rgb(0, 0, 0)')
      await expect(clientCard).toHaveCSS('color', 'rgb(0, 0, 0)')

      await page.waitForTimeout(100)
      await editor.reset()
      await expect(serverCard).toHaveCSS('color', 'rgb(255, 165, 0)')
      await expect(clientCard).toHaveCSS('color', 'rgb(255, 165, 0)')
    })

    test('css url client hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      const editor = f.createEditor('src/routes/style-client/client-url.css')
      await editor.edit((s) =>
        s.replaceAll('rgb(255, 165, 0)', 'rgb(0, 165, 255)'),
      )
      await expect(page.locator('.test-style-url-client')).toHaveCSS(
        'color',
        'rgb(0, 165, 255)',
      )
      await editor.reset()
      await expect(page.locator('.test-style-url-client')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )
    })

    test('css url server hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await using _ = await expectNoReload(page)
      const editor = f.createEditor('src/routes/style-server/server-url.css')
      await editor.edit((s) =>
        s.replaceAll('rgb(255, 165, 0)', 'rgb(0, 165, 255)'),
      )
      await expect(page.locator('.test-style-url-server')).toHaveCSS(
        'color',
        'rgb(0, 165, 255)',
      )
      await editor.reset()
      await expect(page.locator('.test-style-url-server')).toHaveCSS(
        'color',
        'rgb(255, 165, 0)',
      )
    })
  })

  test('css client no ssr', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await using _ = await expectNoReload(page)
    await page.locator("a[href='?test-client-style-no-ssr']").click()
    await expect(page.locator('.test-style-client-no-ssr')).toHaveCSS(
      'color',
      'rgb(0, 200, 100)',
    )
  })

  // TODO: lazy component CSS is not yet fully supported
  // https://github.com/vitejs/vite-plugin-react/issues/1057

  // Case 1: client -> lazy client -> CSS
  test('lazy css client to client @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    // CSS is loaded after hydration via JS
    await expect(page.locator('.test-lazy-css-client-to-client')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
  })

  testNoJs('lazy css client to client @nojs', async ({ page }) => {
    await page.goto(f.url())
    // component is rendered correctly in SSR
    await expect(page.locator('.test-lazy-css-client-to-client')).toHaveText(
      'lazy-css-client-to-client',
    )
    // but CSS is not included in SSR (FOUC)
    await expect(page.locator('.test-lazy-css-client-to-client')).toHaveCSS(
      'color',
      'rgb(0, 0, 0)',
    )
  })

  // Case 2: server -> lazy client with CSS
  test('lazy css server to client @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.locator('.test-lazy-css-server-to-client')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
  })

  testNoJs('lazy css server to client @nojs', async ({ page }) => {
    await page.goto(f.url())
    await expect(page.locator('.test-lazy-css-server-to-client')).toHaveText(
      'lazy-css-server-to-client',
    )
    // CSS is included in SSR
    await expect(page.locator('.test-lazy-css-server-to-client')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
  })

  // Case 3: server -> lazy server with CSS
  test('lazy css server to server @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.locator('.test-lazy-css-server-to-server')).toHaveText(
      'lazy-css-server-to-server',
    )
    await expect(page.locator('.test-lazy-css-server-to-server')).toHaveCSS(
      'color',
      'rgb(255, 165, 0)',
    )
  })

  // suspense can fallback due to `viteRsc.loadCss` wrapper
  // but streamed lazy server component html comes with css, so no FOUC.
  // TODO: skipped for now since not reliable
  testNoJs('lazy css server to server @nojs', async ({ page }) => {
    await page.goto(f.url())
    // await expect(page.locator('.test-lazy-css-server-to-server')).toHaveText(
    //   'loading',
    // )
    // await expect(page.locator('.test-lazy-css-server-to-server')).toHaveText(
    //   'lazy-css-server-to-server',
    // )
    // await expect(page.locator('.test-lazy-css-server-to-server')).toHaveCSS(
    //   'color',
    //   'rgb(255, 165, 0)',
    // )
  })

  test('tailwind @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await testTailwind(page)
  })

  testNoJs('tailwind @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testTailwind(page)
  })

  async function testTailwind(page: Page) {
    await expect(page.locator('.test-tw-client')).toHaveCSS(
      'color',
      // blue-500
      'rgb(0, 0, 255)',
    )
    await expect(page.locator('.test-tw-server')).toHaveCSS(
      'color',
      // red-500
      'rgb(255, 0, 0)',
    )
  }

  test.describe(() => {
    test.skip(f.mode !== 'dev')

    test('tailwind hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      await testTailwind(page)

      await using _ = await expectNoReload(page)

      const clientFile = f.createEditor('src/routes/tailwind/client.tsx')
      await clientFile.edit((s) => s.replaceAll('text-[#00f]', 'text-[#88f]'))
      await expect(page.locator('.test-tw-client')).toHaveCSS(
        'color',
        'rgb(136, 136, 255)',
      )
      await clientFile.reset()
      await expect(page.locator('.test-tw-client')).toHaveCSS(
        'color',
        'rgb(0, 0, 255)',
      )

      const serverFile = f.createEditor('src/routes/tailwind/server.tsx')
      await serverFile.edit((s) => s.replaceAll('text-[#f00]', 'text-[#f88]'))
      await expect(page.locator('.test-tw-server')).toHaveCSS(
        'color',
        'rgb(255, 136, 136)',
      )
      await serverFile.reset()
      await expect(page.locator('.test-tw-server')).toHaveCSS(
        'color',
        'rgb(255, 0, 0)',
      )
    })

    test('tailwind no redundant server hmr', async ({ page }) => {
      await page.goto(f.url())
      await waitForHydration(page)
      const logs: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'log') {
          logs.push(msg.text())
        }
      })
      await f.createEditor('src/routes/tailwind/unused.tsx').resave()
      await page.waitForTimeout(200)
      await f.createEditor('src/routes/tailwind/server.tsx').resave()
      await page.waitForTimeout(200)
      expect(logs).toEqual([
        expect.stringMatching(/\[vite-rsc:update\].*\/tailwind\/server.tsx/),
      ])
    })
  })

  test('temporary references @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await page.getByRole('button', { name: 'test-temporary-reference' }).click()
    await expect(page.getByTestId('temporary-reference')).toContainText(
      'result: [server [client]]',
    )
  })

  test('server action error @js', async ({ page }) => {
    // it doesn't seem possible to assert react error stack mapping on playwright.
    // this need to be verified manually on browser devtools console.
    await page.goto(f.url())
    await waitForHydration(page)
    const errorResponse = new Promise((resolve) => {
      page.on('response', async (response) => {
        if (response.request().method() === 'POST') {
          resolve(response.status())
        }
      })
    })
    await page.getByRole('button', { name: 'test-server-action-error' }).click()
    await expect(page.getByTestId('action-error-boundary')).toContainText(
      'ErrorBoundary triggered',
    )
    await expect(errorResponse).resolves.toEqual(500)
    if (f.mode === 'dev') {
      await expect(page.getByTestId('action-error-boundary')).toContainText(
        '(Error: boom!)',
      )
    } else {
      // this is minified since React 19.3
      // https://github.com/facebook/react/pull/36277
      await expect(page.getByTestId('action-error-boundary')).toContainText(
        '(Error: Minified React error #441',
      )
    }
    await page.getByRole('button', { name: 'reset-error' }).click()
    await expect(
      page.getByRole('button', { name: 'test-server-action-error' }),
    ).toBeVisible()
  })

  test.describe(() => {
    test.use({ javaScriptEnabled: false })

    test('server action error @nojs', async ({ page }) => {
      await page.goto(f.url())
      const responsePromise = new Promise<PlaywrightResponse>((resolve) => {
        page.on('response', async (response) => {
          if (response.request().method() === 'POST') {
            resolve(response)
          }
        })
      })
      await page
        .getByRole('button', { name: 'test-server-action-error' })
        .click()
      const response = await responsePromise
      expect(response.status()).toBe(500)
      await expect(response.text()).resolves.toBe(
        'Internal Server Error: server action failed',
      )
    })
  })

  test('client component error', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    const locator = page.getByTestId('test-client-error')
    await expect(locator).toHaveText('test-client-error: 0')
    await locator.click()
    await expect(locator).toHaveText('test-client-error: 1')
    await locator.click()
    await expect(page.getByText('Caught an unexpected error')).toBeVisible()
    if (f.mode === 'dev') {
      await expect(
        page.getByText('Error: Client error triggered'),
      ).toBeVisible()
    } else {
      await expect(page.getByText('Error: (Unknown)')).toBeVisible()
    }
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect(locator).toHaveText('test-client-error: 0')
  })

  test('server component error', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)

    const expectedText =
      f.mode === 'dev' ? 'Error: test-server-error!' : 'Error: (Unknown)'

    // trigger client navigation error
    await page.getByRole('link', { name: 'test-server-error' }).click()
    await page.getByText(expectedText).click()

    // trigger SSR error
    const res = await page.goto(f.url('./?test-server-error'))
    await page.getByText(expectedText).click()
    expect(res?.status()).toBe(500)
  })

  test('streaming @js', async ({ page }) => {
    // suspense streaming works
    await page.goto(f.url('./?test-suspense=1000'), { waitUntil: 'commit' })
    await expect(page.getByTestId('suspense')).toContainText(
      'suspense-resolved',
    )

    // also client is interactive (hydrated) before suspense is resolved
    await page.goto(f.url('./?test-suspense=100000'), { waitUntil: 'commit' })
    await waitForHydration(page)
    await expect(page.getByTestId('suspense')).toContainText(
      'suspense-fallback',
    )
  })

  test('ssr rsc payload encoding', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('ssr-rsc-payload')).toHaveText(
      'test1: true, test2: true, test3: false, test4: true',
    )

    await page.goto(f.url('./?test-payload-binary'))
    await waitForHydration(page)
    await expect(page.getByTestId('ssr-rsc-payload')).toHaveText(
      'test1: true, test2: true, test3: true, test4: true',
    )
  })

  test('server action encrypts closure captures', async ({ page }) => {
    const secret = 'server-action-capture-secret'
    const initialResponse = await page.request.get(f.url('_.rsc'))
    expect(initialResponse.ok()).toBe(true)
    expect(await initialResponse.text()).not.toContain(secret)

    await page.goto(f.url())
    await waitForHydration(page)

    const responsePromise = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        response.url().includes('_.rsc'),
    )
    await page
      .getByRole('button', { name: 'test-server-action-encryption' })
      .click()
    const actionResponse = await responsePromise
    expect(actionResponse.ok()).toBe(true)
    expect(await actionResponse.text()).not.toContain(secret)
    await expect(page.getByTestId('test-server-action-encryption')).toHaveText(
      'decoded',
    )
  })

  test('action bind simple @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await using _ = await expectNoReload(page)
    await testActionBindSimple(page)
  })

  testNoJs('action bind simple @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testActionBindSimple(page)
  })

  async function testActionBindSimple(page: Page) {
    await expect(page.getByTestId('test-server-action-bind-simple')).toHaveText(
      '[?]',
    )
    await page
      .getByRole('button', { name: 'test-server-action-bind-simple' })
      .click()
    await expect(page.getByTestId('test-server-action-bind-simple')).toHaveText(
      'true',
    )
    await page
      .getByRole('button', { name: 'test-server-action-bind-reset' })
      .click()
  }

  test('action bind member @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await using _ = await expectNoReload(page)
    await testActionBindMember(page)
  })

  testNoJs('action bind member @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testActionBindMember(page)
  })

  async function testActionBindMember(page: Page) {
    await expect(page.getByTestId('test-server-action-bind-member')).toHaveText(
      '[?]',
    )
    await page
      .getByRole('button', { name: 'test-server-action-bind-member' })
      .click()
    await expect(page.getByTestId('test-server-action-bind-member')).toHaveText(
      'true',
    )
    await page
      .getByRole('button', { name: 'test-server-action-bind-reset' })
      .click()
  }

  test('action bind client @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await using _ = await expectNoReload(page)
    await testActionBindClient(page)
  })

  // this doesn't work on Next either https://github.com/hi-ogawa/reproductions/tree/main/next-rsc-client-action-bind
  testNoJs.skip('action bind client @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testActionBindClient(page)
  })

  async function testActionBindClient(page: Page) {
    await expect(page.getByTestId('test-server-action-bind-client')).toHaveText(
      '[?]',
    )
    await page
      .getByRole('button', { name: 'test-server-action-bind-client' })
      .click()
    await expect(page.getByTestId('test-server-action-bind-client')).toHaveText(
      'true',
    )
    await page
      .getByRole('button', { name: 'test-server-action-bind-reset' })
      .click()
  }

  test('action bind action @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await using _ = await expectNoReload(page)
    await testActionBindAction(page)
  })

  testNoJs('action bind action @nojs', async ({ page }) => {
    await page.goto(f.url())
    await testActionBindAction(page)
  })

  async function testActionBindAction(page: Page) {
    await expect(page.getByTestId('test-server-action-bind-action')).toHaveText(
      '[?]',
    )
    await page
      .getByRole('button', { name: 'test-server-action-bind-action' })
      .click()
    await expect(page.getByTestId('test-server-action-bind-action')).toHaveText(
      '[true,true]',
    )
    await page
      .getByRole('button', { name: 'test-server-action-bind-reset' })
      .click()
  }

  test('test serialization @js', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('serialization')).toHaveText('?')
    await page.getByTestId('serialization').click()
    await expect(page.getByTestId('serialization')).toHaveText('ok')
  })

  test('client-in-server package', async ({ page }) => {
    await page.goto(f.url())
    await expect(page.getByTestId('client-in-server')).toHaveText(
      '[test-client-in-server-dep: true]',
    )
    await expect(page.getByTestId('provider-in-server')).toHaveText(
      '[test-provider-in-server-dep: true]',
    )
  })

  test('transitive client package', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('transitive-client')).toHaveText(
      '[test-transitive-client-dep: true]',
    )
  })

  test('server-in-server package', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('server-in-server')).toHaveText(
      'server-in-server: 0',
    )
    await page.getByTestId('server-in-server').click()
    await expect(page.getByTestId('server-in-server')).toHaveText(
      'server-in-server: 1',
    )
    await page.reload()
    await expect(page.getByTestId('server-in-server')).toHaveText(
      'server-in-server: 1',
    )
  })

  test('server-in-client package', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('server-in-client')).toHaveText(
      'server-in-client: ?',
    )
    await page.getByTestId('server-in-client').click()
    await expect(page.getByTestId('server-in-client')).toHaveText(
      'server-in-client: 1',
    )
    await page.reload()
    await waitForHydration(page)
    await expect(page.getByTestId('server-in-client')).toHaveText(
      'server-in-client: ?',
    )
    await page.getByTestId('server-in-client').click()
    await expect(page.getByTestId('server-in-client')).toHaveText(
      'server-in-client: 2',
    )
  })

  test('transitive cjs dep', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('transitive-cjs-client')).toHaveText('ok')
    await expect(
      page.getByTestId('transitive-use-sync-external-store-client'),
    ).toHaveText('ok:browser')
  })

  test('cjs builtin interop', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('cjs-builtin-interop')).toHaveText(
      'cjs-builtin-interop: ok',
    )
  })

  test('hydration mismatch', async ({ page }) => {
    const errors: Error[] = []
    page.on('pageerror', (error) => {
      errors.push(error)
    })
    await page.goto(f.url('/?test-hydration-mismatch'))
    await waitForHydration(page)
    expect(errors).toMatchObject([
      {
        message: expect.stringContaining(
          f.mode === 'dev' ? `Hydration failed` : `Minified React error #418`,
        ),
      },
    ])

    errors.length = 0
    await page.goto(f.url())
    await waitForHydration(page)
    expect(errors).toEqual([])
  })

  test('browser only', async ({ page, browser }) => {
    await page.goto(f.url())
    await expect(page.getByTestId('test-browser-only')).toHaveText(
      'test-browser-only: true',
    )

    const pageNoJs = await browser.newPage({ javaScriptEnabled: false })
    await pageNoJs.goto(f.url())
    await expect(pageNoJs.getByTestId('test-browser-only')).toHaveText(
      'test-browser-only: loading...',
    )
  })

  test('React.cache', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await page.getByRole('link', { name: 'test-react-cache' }).click()
    await expect(page.getByTestId('test-react-cache-result')).toHaveText(
      '(cacheFnCount = 2, nonCacheFnCount = 3)',
    )
    await page.reload()
    await expect(page.getByTestId('test-react-cache-result')).toHaveText(
      '(cacheFnCount = 4, nonCacheFnCount = 6)',
    )
  })

  test('css queries', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)

    const tests = [
      ['.test-css-url-client', 'rgb(255, 100, 0)'],
      ['.test-css-inline-client', 'rgb(255, 50, 0)'],
      ['.test-css-raw-client', 'rgb(255, 0, 0)'],
      ['.test-css-url-server', 'rgb(0, 255, 100)'],
      ['.test-css-inline-server', 'rgb(0, 255, 50)'],
      ['.test-css-raw-server', 'rgb(0, 255, 0)'],
    ] as const

    // css with queries are not injected automatically
    for (const [selector] of tests) {
      await expect(page.locator(selector)).toHaveCSS('color', 'rgb(0, 0, 0)')
    }

    // inject css manually
    await page.getByRole('button', { name: 'test-css-queries' }).click()

    // verify styles
    for (const [selector, color] of tests) {
      await expect(page.locator(selector)).toHaveCSS('color', color)
    }
  })

  test('assets', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(
      page.getByTestId('test-assets-server-import'),
    ).not.toHaveJSProperty('naturalWidth', 0)
    await expect(
      page.getByTestId('test-assets-client-import'),
    ).not.toHaveJSProperty('naturalWidth', 0)

    async function testBackgroundImage(selector: string) {
      const url = await page
        .locator(selector)
        .evaluate((el) => getComputedStyle(el).backgroundImage)
      expect(url).toMatch(/^url\(.*\)$/)
      const response = await page.request.get(url.slice(5, -2))
      expect(response.ok()).toBeTruthy()
      expect(response.headers()['content-type']).toBe('image/svg+xml')
    }

    await testBackgroundImage('.test-assets-server-css')
    await testBackgroundImage('.test-assets-client-css')
  })

  test('lazy', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('test-chunk2')).toHaveText(
      'test-chunk1|test-chunk2|test-chunk2b|test-chunk3|test-chunk3',
    )
  })

  test('tree-shake2', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('test-tree-shake2')).toHaveText(
      'test-tree-shake2:lib-client1|lib-server1',
    )
  })

  test('export all', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)
    await expect(page.getByTestId('test-export-all')).toHaveText(
      'test-export-all:export-all-a|export-all-b|export-all-named',
    )
  })

  test('virtual module with use client', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)

    // Test that the virtual client component renders and works
    await expect(page.getByTestId('test-virtual-client')).toHaveText(
      'test-virtual-client: not-clicked',
    )
    await page.getByTestId('test-virtual-client').click()
    await expect(page.getByTestId('test-virtual-client')).toHaveText(
      'test-virtual-client: clicked',
    )
  })

  test('virtual css module', async ({ page }) => {
    await page.goto(f.url())
    await waitForHydration(page)

    // Server CSS (loaded via <link>)
    // Query-aware: works in both dev and build
    await expect(page.locator('.test-virtual-style-server-query')).toHaveCSS(
      'color',
      'rgb(50, 100, 150)',
    )
    // Exact-match: fails via <link> in dev (Vite limitation), works in build
    await expect(page.locator('.test-virtual-style-server-exact')).toHaveCSS(
      'color',
      f.mode === 'dev' ? 'rgb(0, 0, 0)' : 'rgb(200, 100, 50)',
    )

    // Client CSS (loaded via JS import, HMR injects styles)
    // Both patterns work because no ?direct is involved in JS imports
    await expect(page.locator('.test-virtual-style-client-query')).toHaveCSS(
      'color',
      'rgb(50, 150, 100)',
    )
    await expect(page.locator('.test-virtual-style-client-exact')).toHaveCSS(
      'color',
      'rgb(200, 50, 100)',
    )
  })

  testNoJs('virtual css module @nojs', async ({ page }) => {
    await page.goto(f.url())

    // Server CSS (loaded via <link>)
    // Query-aware: works in both dev and build
    await expect(page.locator('.test-virtual-style-server-query')).toHaveCSS(
      'color',
      'rgb(50, 100, 150)',
    )
    // Exact-match: fails via <link> in dev (Vite limitation)
    await expect(page.locator('.test-virtual-style-server-exact')).toHaveCSS(
      'color',
      f.mode === 'dev' ? 'rgb(0, 0, 0)' : 'rgb(200, 100, 50)',
    )

    // Client CSS (loaded via <link> in noJS mode)
    // Query-aware: works in both dev and build
    await expect(page.locator('.test-virtual-style-client-query')).toHaveCSS(
      'color',
      'rgb(50, 150, 100)',
    )
    // Exact-match: fails via <link> in dev (Vite limitation)
    await expect(page.locator('.test-virtual-style-client-exact')).toHaveCSS(
      'color',
      f.mode === 'dev' ? 'rgb(0, 0, 0)' : 'rgb(200, 50, 100)',
    )
  })
}
