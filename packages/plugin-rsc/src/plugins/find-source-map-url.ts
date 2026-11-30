import {
  isRunnableDevEnvironment,
  type EnvironmentModuleNode,
  type Plugin,
  type ViteDevServer,
} from 'vite'

//
// support findSourceMapURL
// https://github.com/facebook/react/pull/29708
// https://github.com/facebook/react/pull/30741
//

export function vitePluginFindSourceMapURL(): Plugin[] {
  return [
    {
      name: 'rsc:findSourceMapURL',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url!, `http://localhost`)
          if (url.pathname === '/__vite_rsc_findSourceMapURL') {
            let filename = url.searchParams.get('filename')!
            let environmentName = url.searchParams.get('environmentName')!
            try {
              const map = await findSourceMapURL(
                server,
                filename,
                environmentName,
              )
              res.setHeader('content-type', 'application/json')
              if (!map) res.statusCode = 404
              res.end(JSON.stringify(map ?? {}))
            } catch (e) {
              next(e)
            }
            return
          }
          next()
        })
      },
    },
  ]
}

async function findSourceMapURL(
  server: ViteDevServer,
  filename: string,
  environmentName: string,
): Promise<object | undefined> {
  // server component stack, replace log, `registerServerReference`, etc...
  let mod: EnvironmentModuleNode | undefined
  let map:
    | NonNullable<EnvironmentModuleNode['transformResult']>['map']
    | undefined
  if (environmentName === 'Server') {
    // Showing server source in browser DevTools is intended, so this has no `server.fs` check.
    // The rsc module graph only holds modules the app loads, because transforms that
    // a request triggers are checked first (see `rsc:reference-validation` in `plugin.ts`).
    const environment = server.environments.rsc!
    mod = environment.moduleGraph.getModuleById(filename)
    // React extracts stacktrace via resetting `prepareStackTrace` on the server
    // and let browser devtools handle the mapping.
    // https://github.com/facebook/react/blob/4a36d3eab7d9bbbfae62699989aa95e5a0297c16/packages/react-server/src/ReactFlightStackConfigV8.js#L15-L20
    // This means lines are offset by Vite's module runner function wrapper.
    // We need to correct it just like Vite module runner, which uses the
    // evaluator's `startOffset`. The offset differs between Vite versions
    // (2 lines before Vite 8.1.3, 3 lines after `"use strict";` was moved to
    // its own line in https://github.com/vitejs/vite/pull/22828).
    // The runner of a non-runnable environment isn't reachable here, so keep
    // the previous 2 lines for it.
    // https://github.com/vitejs/vite/blob/d94e7b25564abb81ab7b921d4cd44d0f0d22fec4/packages/vite/src/shared/utils.ts#L58-L69
    // https://github.com/vitejs/vite/blob/d94e7b25564abb81ab7b921d4cd44d0f0d22fec4/packages/vite/src/node/ssr/fetchModule.ts#L142-L146
    map = mod?.transformResult?.map
    if (map && map.mappings) {
      const startOffset = isRunnableDevEnvironment(environment)
        ? (environment.runner.evaluator.startOffset ?? 0)
        : 2
      map = {
        ...map,
        mappings: (';'.repeat(startOffset) + map.mappings) as any,
      }
    }
  }

  const base = server.config.base.slice(0, -1)

  // `createServerReference(... findSourceMapURL ...)` called on browser
  if (environmentName === 'Client') {
    try {
      const url = new URL(filename).pathname.slice(base.length)
      mod = server.environments.client.moduleGraph.urlToModuleMap.get(url)
      map = mod?.transformResult?.map
    } catch (e) {}
  }

  if (mod && map) {
    // fix sources to match Vite's module url on browser
    return { ...map, sources: [base + mod.url] }
  }
}
