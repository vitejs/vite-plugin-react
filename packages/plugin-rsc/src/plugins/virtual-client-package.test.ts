import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createServer, normalizePath } from 'vite'
import { expect, it } from 'vitest'
import { vitePluginRscMinimal } from '../plugin'
import { cleanUrl } from './vite-utils'

it('checks client package identity without discovering new RSC dependencies', async ({
  onTestFinished,
}) => {
  const root = fs.mkdtempSync(
    path.join(fs.realpathSync(os.tmpdir()), 'vite-rsc-'),
  )
  onTestFinished(() =>
    fs.rmSync(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 50,
    }),
  )
  fs.writeFileSync(path.join(root, 'package.json'), '{}')
  const serverDir = path.join(root, 'node_modules/@vitejs/test-server')
  const importer = normalizePath(path.join(serverDir, 'index.js'))
  fs.mkdirSync(serverDir, { recursive: true })
  fs.writeFileSync(importer, '')

  function writeClient(name: string) {
    const dir = path.join(root, 'node_modules', name)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name, exports: './index.js', type: 'module' }),
    )
    const id = normalizePath(path.join(dir, 'index.js'))
    fs.writeFileSync(id, "'use client'; export function Button() {}")
    return id
  }

  const client = '@vitejs/test-client'
  const optimized = '@vitejs/test-optimized'
  const hoisted = writeClient(client)
  writeClient(optimized)
  const other = writeClient('@vitejs/test-other')

  const server = await createServer({
    root,
    configFile: false,
    // Avoid the Node require shim Vite 7 prepends before 'use client'.
    ssr: { target: 'webworker' },
    logLevel: 'silent',
    server: { middlewareMode: true, ws: false, watch: null },
    plugins: [
      vitePluginRscMinimal(),
      {
        name: 'test-importer-override',
        enforce: 'pre',
        resolveId(source, from, options) {
          if (
            source === client &&
            from === importer &&
            options.custom?.redirect &&
            !('scan' in options && options.scan)
          ) {
            return this.resolve(other, from)
          }
        },
      },
    ],
    environments: {
      rsc: {
        resolve: { noExternal: true },
        optimizeDeps: { noDiscovery: false, include: [optimized] },
      },
    },
  })
  onTestFinished(() => server.close())

  const env = server.environments.rsc!
  const optimizer = env.depsOptimizer!
  await optimizer.init()
  await optimizer.scanProcessing

  async function transform(source: string, redirect = false) {
    const resolved = await env.pluginContainer.resolveId(source, importer, {
      custom: { redirect },
    })
    const id = resolved!.id
    const result = await env.transformRequest(path.posix.join('/@fs/', id))
    return { file: cleanUrl(id), code: result!.code }
  }

  const direct = await transform(client)
  expect(direct.file).toBe(hoisted)
  expect(direct.code).toContain('client-package-proxy/' + client)
  expect(optimizer.metadata.discovered[client]).toBeUndefined()

  const bundled = await transform(optimized)
  expect(optimizer.isOptimizedDepFile(bundled.file)).toBe(true)
  expect(bundled.code).toContain('client-package-proxy/' + optimized)

  // A resolver can skip scans. Matching scans alone do not prove that the
  // original import resolves to the same module as the root probe.
  const redirected = await transform(client, true)
  expect(redirected.file).toBe(other)
  expect(redirected.code).toContain('client-in-server-package-proxy/')
})
