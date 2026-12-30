import path from 'node:path'
import { createServer, type Plugin } from 'vite'
import { expect, test } from 'vitest'
import pluginReact from '../src/index.ts'

test('refresh runtime import stays unstamped after it was pruned', async () => {
  const root = path.resolve(import.meta.dirname, '..')
  const appId = path.join(root, 'App.jsx')
  const original = `export default function App() { return <p>one</p> }`
  let code = original

  const server = await createServer({
    configFile: false,
    root,
    logLevel: 'silent',
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
    plugins: [
      {
        name: 'virtual-app',
        resolveId: (id) =>
          id === '/App.jsx' || id === appId ? appId : undefined,
        load: (id) => (id === appId ? code : undefined),
      } satisfies Plugin,
      pluginReact(),
    ],
  })
  try {
    const env = server.environments.client
    const transform = async (next: string) => {
      code = next
      const mod = env.moduleGraph.getModuleById(appId)
      if (mod) env.moduleGraph.invalidateModule(mod)
      return (await env.transformRequest('/App.jsx'))!.code
    }

    expect(await transform(original)).toContain('"/@react-refresh"')
    expect(await transform(`export default () => <p>two</p>`)).not.toContain(
      '/@react-refresh',
    )
    expect(await transform(original)).toContain('"/@react-refresh"')
  } finally {
    await server.close()
  }
})
