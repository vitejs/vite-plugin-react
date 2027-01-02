import assert from 'node:assert'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { exactRegex, prefixRegex } from '@rolldown/pluginutils'
import * as esModuleLexer from 'es-module-lexer'
import MagicString from 'magic-string'
import { createDebug } from 'obug'
import { toNodeHandler } from 'srvx/node'
import { stripLiteral } from 'strip-literal'
import * as vite from 'vite'
import {
  type BuilderOptions,
  type DevEnvironment,
  type ESTree,
  type EnvironmentModuleNode,
  type Plugin,
  type ResolvedConfig,
  type Rollup,
  type RunnableDevEnvironment,
  type ViteDevServer,
  defaultServerConditions,
  isCSSRequest,
  isFileLoadingAllowed,
  normalizePath,
  parseAstAsync,
} from 'vite'
import { crawlFrameworkPkgs } from 'vitefu'
import vitePluginRscCore from './core/plugin'
import type { ResourceOptionsCallback } from './core/shared'
import { cjsModuleRunnerPlugin } from './plugins/cjs'
import { vitePluginFindSourceMapURL } from './plugins/find-source-map-url'
import {
  ensureEnvironmentImportsEntryFallback,
  vitePluginImportEnvironment,
  writeEnvironmentImportsManifest,
  type EnvironmentImportMeta,
} from './plugins/import-environment'
import {
  vitePluginResolvedIdProxy,
  withResolvedIdProxy,
} from './plugins/resolved-id-proxy'
import { scanBuildStripPlugin } from './plugins/scan'
import {
  ServerReferencesManager,
  type ServerReferenceMeta,
} from './plugins/server-reference'
import {
  parseCssVirtual,
  toCssVirtual,
  parseIdQuery,
  parseReferenceValidationVirtual,
} from './plugins/shared'
import {
  createVirtualPlugin,
  getEntrySource,
  hashString,
  normalizeRelativePath,
  getFetchHandlerExport,
  sortObject,
  withRollupError,
  getFallbackRollupEntry,
} from './plugins/utils'
import { validateImportPlugin } from './plugins/validate-import'
import {
  cleanUrl,
  directRequestRE,
  evalValue,
  normalizeViteImportAnalysisUrl,
  prepareError,
  slash,
} from './plugins/vite-utils'
import {
  type TransformWrapExportFilter,
  hasDirective,
  transformDirectiveProxyExport,
  transformExpandExportAll,
  transformServerActionServer,
  transformWrapExport,
  findDirectives,
  type TransformExpandExportAllContext,
} from './transforms'
import { scanModuleExports } from './transforms/module-export-scan'
import { generateEncryptionKey, toBase64 } from './utils/encryption-utils'
import { createRpcServer } from './utils/rpc'

const isRolldownVite = 'rolldownVersion' in vite

const BUILD_ASSETS_MANIFEST_NAME = '__vite_rsc_assets_manifest.js'

type ClientReferenceMeta = {
  importId: string
  // same as `importId` during dev. hashed id during build.
  referenceKey: string
  packageSource?: string
  // build only for tree-shaking unused export
  exportNames: string[]
  renderedExports: string[]
  serverChunk?: string
  groupChunkId?: string
}

const PKG_NAME = '@vitejs/plugin-rsc'
const REACT_SERVER_DOM_NAME = `${PKG_NAME}/vendor/react-server-dom`

// dev-only wrapper virtual module of rollupOptions.input.index
const VIRTUAL_ENTRIES = {
  browser: 'virtual:vite-rsc/entry-browser',
}

const require = createRequire(import.meta.url)

function resolvePackage(name: string) {
  return pathToFileURL(require.resolve(name)).href
}

// `renameSync` can't move across devices (EXDEV), e.g. when node_modules and
// the output directory are on different drives or mounts.
function moveDirSync(from: string, to: string) {
  try {
    fs.renameSync(from, to)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EXDEV') {
      throw error
    }
    fs.cpSync(from, to, { recursive: true, verbatimSymlinks: true })
    fs.rmSync(from, { recursive: true, force: true })
  }
}

export type { RscPluginManager }

/**
 * @experimental
 */
class RscPluginManager {
  server!: ViteDevServer
  config!: ResolvedConfig
  bundles: Record<string, Rollup.OutputBundle> = {}
  buildAssetsManifest: AssetsManifest | undefined
  isScanBuild: boolean = false
  shareAssetsManifest: boolean = true
  clientReferenceMetaMap: Record<string, ClientReferenceMeta> = {}
  clientReferenceGroups: Record</* group name*/ string, ClientReferenceMeta[]> =
    {}
  serverReferences: ServerReferencesManager = new ServerReferencesManager(this)

  /** @deprecated Use `serverReferences.metaMap` instead. */
  get serverReferenceMetaMap(): Record<string, ServerReferenceMeta> {
    return Object.fromEntries(this.serverReferences.metaMap)
  }

  serverResourcesMetaMap: Record<string, { key: string }> = {}
  serverComponentCssBoundaries: Set<string> = new Set()
  environmentImportMetaMap: Record<
    string, // sourceEnv
    Record<
      string, // targetEnv
      Record<
        string, // resolvedId
        EnvironmentImportMeta
      >
    >
  > = {}

  stabilize(): void {
    // sort for stable build
    this.clientReferenceMetaMap = sortObject(this.clientReferenceMetaMap)
    this.serverResourcesMetaMap = sortObject(this.serverResourcesMetaMap)
  }

  toRelativeId(id: string): string {
    return normalizePath(path.relative(this.config.root, id))
  }

  writeAssetsManifest(environmentNames: string[]): void {
    // write client manifest to all non-client builds during post-build step.
    // by default, only the rsc build gets the full manifest and other server builds re-export it,
    // relying on an import between the two builds in the same way `import.meta.viteRsc.loadModule` does.
    // `shareAssetsManifest: false` writes a full copy to each server build to keep each self-contained.
    const assetsManifestCode = `export default ${serializeValueWithRuntime(
      this.buildAssetsManifest,
    )}`
    const getManifestPath = (name: string) =>
      path.join(
        this.config.environments[name]!.build.outDir,
        BUILD_ASSETS_MANIFEST_NAME,
      )
    const sharedPath =
      this.shareAssetsManifest && environmentNames.includes('rsc')
        ? getManifestPath('rsc')
        : undefined
    for (const name of environmentNames) {
      const manifestPath = getManifestPath(name)
      if (sharedPath && manifestPath !== sharedPath) {
        const importPath = normalizeRelativePath(
          path.relative(path.dirname(manifestPath), sharedPath),
        )
        fs.writeFileSync(
          manifestPath,
          `export { default } from ${JSON.stringify(importPath)}\n`,
        )
      } else {
        fs.writeFileSync(manifestPath, assetsManifestCode)
      }
    }
  }

  writeEnvironmentImportsManifest(): void {
    writeEnvironmentImportsManifest(this)
  }
}

export type RscPluginOptions = {
  /**
   * shorthand for configuring `environments.(name).build.rollupOptions.input.index`
   */
  entries?: Partial<Record<'client' | 'ssr' | 'rsc', string>>

  /** @default { environmentName: "rsc", entryName: "index" } */
  serverHandler?:
    | {
        environmentName: string
        entryName: string
      }
    | false

  /** @default false */
  loadModuleDevProxy?: boolean

  /**
   * Write the full assets manifest (`__vite_rsc_assets_manifest.js`) only to the `rsc` build
   * and make the other server builds re-export it.
   * Set `false` to write a full copy to each server build, for deployments where
   * the `ssr` and `rsc` outputs are deployed separately
   * (for example, two Workers joined by a service binding).
   * @default true
   */
  shareAssetsManifest?: boolean

  rscCssTransform?: false | { filter?: (id: string) => boolean }

  /**
   * @deprecated This option is a no-op and will be removed in a future major.
   */
  copyServerAssetsToClient?: (fileName: string) => boolean

  /**
   * This option allows disabling action closure encryption for debugging purpose.
   * @default true
   */
  enableActionEncryption?: boolean

  /**
   * JavaScript expression evaluated at runtime on the server that returns (or
   * resolves to) a base64-encoded key for encrypting "use server" closure
   * arguments, e.g. `'process.env.MY_ENCRYPTION_KEY'`.
   *
   * By default, the plugin generates a random key at build time and writes it
   * into the build output. This option moves the key out of the build into a
   * runtime secret, so that:
   * - the key isn't stored in build artifacts,
   * - it can be rotated without rebuilding, and
   * - server instances built separately from the same source share one key.
   *
   * It isn't meant to keep encrypted closures valid across different versions
   * of the app. Action ids can change when the source changes, and the
   * encryption format may change between plugin versions.
   *
   * cf. https://nextjs.org/docs/app/guides/data-security#overwriting-encryption-keys-advanced
   */
  defineEncryptionKey?: string

  /** Escape hatch for Waku's `allowServer` */
  keepUseClientProxy?: boolean

  /**
   * @deprecated This option contains a typo. Use `keepUseClientProxy` instead.
   * It will be removed in the next breaking release.
   */
  keepUseCientProxy?: boolean

  /**
   * Enable build-time validation of 'client-only' and 'server-only' imports
   * @default true
   */
  validateImports?: boolean

  /**
   * use `Plugin.buildApp` hook (introduced on Vite 7) instead of `builder.buildApp` configuration
   * for better composability with other plugins.
   * @default true since Vite 7
   */
  useBuildAppHook?: boolean

  /**
   * Skip the default buildApp orchestration for downstream frameworks
   * to implement custom build pipelines using `getPluginApi()`.
   * @experimental
   * @default false
   */
  customBuildApp?: boolean

  /**
   * Custom environment configuration
   * @experimental
   * @default { browser: 'client', ssr: 'ssr', rsc: 'rsc' }
   */
  environment?: {
    browser?: string
    ssr?: string
    rsc?: string
  }

  /**
   * Custom chunking strategy for client reference modules.
   *
   * This function allows you to group multiple client components into
   * custom chunks instead of having each module in its own chunk.
   * By default, client chunks are grouped by `meta.serverChunk`.
   */
  clientChunks?: (meta: {
    /** client reference module id */
    id: string
    /** normalized client reference module id */
    normalizedId: string
    /** server chunk which includes a corresponding client reference proxy module */
    serverChunk: string
  }) => string | undefined

  /**
   * Controls whether CSS links use React's `precedence` attribute.
   * @experimental
   * @default true
   */
  cssLinkPrecedence?: boolean

  /**
   * Opt out of the default "index" client entry convention.
   * When enabled, the plugin will not:
   * - Require an entry chunk named "index"
   * - Automatically include client entry deps in each client reference's dependencies
   *
   * Note: `getClientEntryUrl` and `import.meta.viteRsc.loadBootstrapScriptContent`
   * cannot be used with this option.
   *
   * Use this when you manually handle client entry setup and preloading.
   *
   * @experimental
   * @default false
   */
  customClientEntry?: boolean
}

export type PluginApi = {
  manager: RscPluginManager
}

/** @experimental */
export function getPluginApi(
  config: Pick<ResolvedConfig, 'plugins'>,
): PluginApi | undefined {
  const plugin = config.plugins.find((p) => p.name === 'rsc:minimal')
  return plugin?.api as PluginApi | undefined
}

/** @experimental */
export function vitePluginRscMinimal(
  rscPluginOptions: RscPluginOptions = {},
  manager: RscPluginManager = new RscPluginManager(),
): Plugin[] {
  return [
    {
      name: 'rsc:minimal',
      enforce: 'pre',
      // https://rollupjs.org/plugin-development/#direct-plugin-communication
      api: {
        manager,
      } satisfies PluginApi,
      async config() {
        await esModuleLexer.init
      },
      configResolved(config) {
        manager.config = config
        // ensure outDir is fully resolved to take custom root into account
        // https://github.com/vitejs/vite/blob/946831f986cb797009b8178659d2b31f570c44ff/packages/vite/src/node/build.ts#L574
        for (const e of Object.values(config.environments)) {
          e.build.outDir = path.resolve(config.root, e.build.outDir)
        }
      },
      configureServer(server_) {
        manager.server = server_
      },
    },
    {
      name: 'rsc:vite-client-raw-import',
      transform: {
        order: 'post',
        filter: { code: '__vite_rsc_raw_import__' },
        handler(code) {
          if (code.includes('__vite_rsc_raw_import__')) {
            // inject dynamic import last to avoid Vite adding `?import` query
            // to client references (and browser mode server references)
            return code.replace('__vite_rsc_raw_import__', 'import')
          }
        },
      },
    },
    ...vitePluginRscCore(),
    ...vitePluginUseClient(rscPluginOptions, manager),
    vitePluginUseServerComponentCss(rscPluginOptions, manager),
    ...vitePluginUseServer(rscPluginOptions, manager),
    ...vitePluginDefineEncryptionKey(rscPluginOptions),
    {
      name: 'rsc:reference-validation',
      apply: 'serve',
      load: {
        filter: { id: prefixRegex('\0virtual:vite-rsc/reference-validation?') },
        async handler(id, _options) {
          if (id.startsWith('\0virtual:vite-rsc/reference-validation?')) {
            const parsed = parseReferenceValidationVirtual(id)
            assert(parsed)
            assert(this.environment.mode === 'dev')
            if (parsed.type === 'client') {
              const meta = Object.values(manager.clientReferenceMetaMap).find(
                (meta) => meta.referenceKey === parsed.id,
              )
              if (meta) {
                return `export {}`
              }
            }
            if (parsed.type === 'server') {
              let meta = manager.serverReferences.findByReferenceKey(parsed.id)
              if (!meta) {
                // Server references decoded by `createFromReadableStream` with
                // `preserveServerReferences` can reach action loading without their
                // modules entering the graph during replay. Transform the target on
                // demand to populate metadata before validating its ID.
                // The ID comes from the request, so check `server.fs` access here.
                // `transformRequest` skips that check in server environments.
                // https://github.com/vitejs/vite/blob/adc761d6e123c1fd0917c8b80e0d1050689ccbcd/packages/vite/src/node/server/environment.ts#L321
                // https://github.com/vitejs/vite/blob/adc761d6e123c1fd0917c8b80e0d1050689ccbcd/packages/vite/src/node/server/hmr.ts#L1172
                try {
                  // https://github.com/vitejs/vite/blob/a477454442eff649b430f9e3c6caf2500fcb7183/packages/vite/src/node/server/transformRequest.ts#L170-L175
                  const resolved = await this.resolve(parsed.id)
                  const id = resolved?.id ?? parsed.id
                  // https://github.com/vitejs/vite/blob/a477454442eff649b430f9e3c6caf2500fcb7183/packages/vite/src/node/server/transformRequest.ts#L271-L282
                  const allowed = isFileLoadingAllowed(
                    this.environment.config,
                    slash(cleanUrl(id)),
                  )
                  if (allowed) {
                    await this.environment.transformRequest(parsed.id)
                  }
                } catch {}
                meta = manager.serverReferences.findByReferenceKey(parsed.id)
              }
              if (meta) {
                return `export {}`
              }
            }
            this.error(
              `[vite-rsc] invalid ${parsed.type} reference '${parsed.id}'`,
            )
          }
        },
      },
    },
    scanBuildStripPlugin({ manager }),
    vitePluginResolvedIdProxy(),
  ]
}

declare global {
  function __VITE_ENVIRONMENT_RUNNER_IMPORT__(
    environmentName: string,
    id: string,
  ): Promise<any>
}

export default function vitePluginRsc(
  rscPluginOptions: RscPluginOptions = {},
): Plugin[] {
  const manager = new RscPluginManager()

  const buildApp: NonNullable<BuilderOptions['buildApp']> = async (builder) => {
    const colors = await import('picocolors')
    const logStep = (msg: string) => {
      builder.config.logger.info(colors.blue(msg))
    }

    // Check if RSC outDir is inside SSR outDir to avoid SSR build overwriting RSC output
    const rscOutDir = builder.environments.rsc!.config.build.outDir
    const ssrOutDir = builder.environments.ssr!.config.build.outDir
    const rscInsideSsr = path
      .normalize(rscOutDir)
      .startsWith(path.normalize(ssrOutDir) + path.sep)

    // rsc -> ssr -> rsc -> client -> ssr
    ensureEnvironmentImportsEntryFallback(builder.config)
    manager.isScanBuild = true
    builder.environments.rsc!.config.build.write = false
    builder.environments.ssr!.config.build.write = false
    logStep('[1/5] analyze client references...')
    await builder.build(builder.environments.rsc!)
    logStep('[2/5] analyze server references...')
    await builder.build(builder.environments.ssr!)
    manager.isScanBuild = false
    builder.environments.rsc!.config.build.write = true
    builder.environments.ssr!.config.build.write = true
    logStep('[3/5] build rsc environment...')
    await builder.build(builder.environments.rsc!)

    let stagingDir: string | undefined
    try {
      // Evacuate RSC output to a build-specific directory before SSR overwrites it.
      if (rscInsideSsr) {
        const stagingRoot = path.join(
          builder.config.root,
          'node_modules',
          '.vite-rsc-temp',
        )
        fs.mkdirSync(stagingRoot, { recursive: true })
        stagingDir = fs.mkdtempSync(path.join(stagingRoot, 'rsc-'))
        moveDirSync(rscOutDir, path.join(stagingDir, 'rsc'))
      }

      manager.stabilize()
      logStep('[4/5] build client environment...')
      await builder.build(builder.environments.client!)
      logStep('[5/5] build ssr environment...')
      await builder.build(builder.environments.ssr!)

      if (stagingDir) {
        fs.rmSync(rscOutDir, { recursive: true, force: true })
        fs.mkdirSync(path.dirname(rscOutDir), { recursive: true })
        moveDirSync(path.join(stagingDir, 'rsc'), rscOutDir)
      }
    } finally {
      if (stagingDir) {
        fs.rmSync(stagingDir, { recursive: true, force: true })
      }
    }

    manager.writeAssetsManifest(['ssr', 'rsc'])
    manager.writeEnvironmentImportsManifest()
  }

  let hasReactServerDomWebpack = false

  return [
    {
      name: 'rsc',
      async config(config, env) {
        if (config.rsc) {
          // mutate `rscPluginOptions` since internally this object is passed around
          Object.assign(
            rscPluginOptions,
            // not sure which should win. for now plugin constructor wins.
            vite.mergeConfig(config.rsc, rscPluginOptions),
          )
        }
        // crawl packages with "react" in "peerDependencies" or "dependencies" to bundle react deps on server
        // see https://github.com/svitejs/vitefu/blob/d8d82fa121e3b2215ba437107093c77bde51b63b/src/index.js#L95-L101
        // without "noExternal", they are externalized, so their "use client" modules run as server code.
        // without "optimizeDeps.exclude", pre-bundling drops "use client" on their internal modules.
        // "dependencies" is a fallback for packages such as `@workspace/ui` in the shadcn monorepo template,
        // which list "react" there instead of in "peerDependencies"
        const result = await crawlFrameworkPkgs({
          root: process.cwd(),
          isBuild: env.command === 'build',
          isFrameworkPkgByJson(pkgJson) {
            if ([PKG_NAME, 'react-dom'].includes(pkgJson.name)) {
              return
            }
            const peerDeps = pkgJson['peerDependencies']
            const deps = pkgJson['dependencies']
            return (
              (peerDeps && 'react' in peerDeps) || (deps && 'react' in deps)
            )
          },
        })
        const noExternal = [
          'react',
          'react-dom',
          'server-only',
          'client-only',
          PKG_NAME,
          ...result.ssr.noExternal.sort(),
        ]
        const optimizeDepsExclude = noExternal.filter(
          (pkg) =>
            !['react', 'react-dom', 'react-server-dom-webpack'].includes(pkg),
        )
        hasReactServerDomWebpack = result.ssr.noExternal.includes(
          'react-server-dom-webpack',
        )
        const reactServerDomPackageName = hasReactServerDomWebpack
          ? 'react-server-dom-webpack'
          : REACT_SERVER_DOM_NAME

        return {
          appType: config.appType ?? 'custom',
          define: {
            'import.meta.env.__vite_rsc_build__': JSON.stringify(
              env.command === 'build',
            ),
          },
          environments: {
            client: {
              build: {
                outDir:
                  config.environments?.client?.build?.outDir ?? 'dist/client',
                rollupOptions: {
                  input: rscPluginOptions.entries?.client && {
                    index: rscPluginOptions.entries.client,
                  },
                },
              },
              optimizeDeps: {
                include: [
                  'react-dom/client',
                  `${reactServerDomPackageName}/client.browser`,
                ],
                exclude: [PKG_NAME],
              },
            },
            ssr: {
              build: {
                outDir: config.environments?.ssr?.build?.outDir ?? 'dist/ssr',
                copyPublicDir: false,
                rollupOptions: {
                  input: rscPluginOptions.entries?.ssr && {
                    index: rscPluginOptions.entries.ssr,
                  },
                },
              },
              resolve: {
                noExternal,
              },
              optimizeDeps: {
                include: [
                  'react',
                  'react-dom',
                  'react/jsx-runtime',
                  'react/jsx-dev-runtime',
                  'react-dom/server.edge',
                  'react-dom/static.edge',
                  `${reactServerDomPackageName}/client.edge`,
                ],
                exclude: [PKG_NAME, ...optimizeDepsExclude],
              },
            },
            rsc: {
              build: {
                outDir: config.environments?.rsc?.build?.outDir ?? 'dist/rsc',
                copyPublicDir: false,
                emitAssets: true,
                rollupOptions: {
                  input: rscPluginOptions.entries?.rsc && {
                    index: rscPluginOptions.entries.rsc,
                  },
                },
              },
              resolve: {
                conditions: ['react-server', ...defaultServerConditions],
                noExternal,
              },
              optimizeDeps: {
                include: [
                  'react',
                  'react-dom',
                  'react/jsx-runtime',
                  'react/jsx-dev-runtime',
                  `${reactServerDomPackageName}/server.edge`,
                  `${reactServerDomPackageName}/static.edge`,
                  `${reactServerDomPackageName}/client.edge`,
                ],
                exclude: [PKG_NAME, ...optimizeDepsExclude],
              },
            },
          },
          builder: rscPluginOptions.customBuildApp
            ? undefined
            : {
                sharedPlugins: true,
                sharedConfigBuild: true,
                async buildApp(builder) {
                  if (!rscPluginOptions.useBuildAppHook) {
                    await buildApp(builder)
                  }
                },
              },
        }
      },
      configResolved() {
        if (Number(vite.version.split('.')[0]) >= 7) {
          rscPluginOptions.useBuildAppHook ??= true
        }
        manager.shareAssetsManifest =
          rscPluginOptions.shareAssetsManifest ?? true
      },
      buildApp: {
        async handler(builder) {
          if (rscPluginOptions.customBuildApp) {
            return
          }
          if (rscPluginOptions.useBuildAppHook) {
            await buildApp(builder)
          }
        },
      },
      configureServer(server) {
        globalThis.__VITE_ENVIRONMENT_RUNNER_IMPORT__ = async function (
          environmentName,
          id,
        ) {
          const environment = server.environments[environmentName]
          if (!environment) {
            throw new Error(
              `[vite-rsc] unknown environment '${environmentName}'`,
            )
          }
          if (!vite.isRunnableDevEnvironment(environment)) {
            throw new Error(
              `[vite-rsc] environment '${environmentName}' is not runnable`,
            )
          }
          return environment.runner.import(id)
        }

        // intercept client hmr to propagate client boundary invalidation to server environment
        const oldSend = server.environments.client.hot.send
        server.environments.client.hot.send = async function (
          this,
          ...args: any[]
        ) {
          const e = args[0] as vite.UpdatePayload
          if (e && typeof e === 'object' && e.type === 'update') {
            for (const update of e.updates) {
              if (update.type === 'js-update') {
                const mod =
                  server.environments.client.moduleGraph.urlToModuleMap.get(
                    update.path,
                  )
                if (mod && mod.id && manager.clientReferenceMetaMap[mod.id]) {
                  const serverMod =
                    server.environments.rsc!.moduleGraph.getModuleById(mod.id)
                  if (serverMod) {
                    server.environments.rsc!.moduleGraph.invalidateModule(
                      serverMod,
                    )
                  }
                }
              }
            }
          }
          return oldSend.apply(this, args as any)
        }

        if (rscPluginOptions.serverHandler === false) return
        const options = rscPluginOptions.serverHandler ?? {
          environmentName: 'rsc',
          entryName: 'index',
        }
        const environment = server.environments[
          options.environmentName
        ] as RunnableDevEnvironment
        const source = getEntrySource(environment.config, options.entryName)

        return () => {
          server.middlewares.use(async (req, res, next) => {
            try {
              // resolve before `runner.import` to workaround https://github.com/vitejs/vite/issues/19975
              const resolved =
                await environment.pluginContainer.resolveId(source)
              assert(
                resolved,
                `[vite-rsc] failed to resolve server handler '${source}'`,
              )
              const mod = await environment.runner.import(resolved.id)
              const fetchHandler = getFetchHandlerExport(mod)
              // expose original request url to server handler.
              // for example, this restores `base` which is automatically stripped by Vite.
              // https://github.com/vitejs/vite/blob/84079a84ad94de4c1ef4f1bdb2ab448ff2c01196/packages/vite/src/node/server/middlewares/base.ts#L18-L20
              req.url = req.originalUrl ?? req.url
              await toNodeHandler(fetchHandler)(req as any, res as any)
            } catch (e) {
              next(e)
            }
          })
        }
      },
      async configurePreviewServer(server) {
        if (rscPluginOptions.serverHandler === false) return
        const options = rscPluginOptions.serverHandler ?? {
          environmentName: 'rsc',
          entryName: 'index',
        }
        const entryFile = path.join(
          manager.config.environments[options.environmentName]!.build.outDir,
          `${options.entryName}.js`,
        )
        const entry = pathToFileURL(entryFile).href
        const mod = await import(/* @vite-ignore */ entry)
        const fetchHandler = getFetchHandlerExport(mod)
        const handler = toNodeHandler(fetchHandler)

        // disable compressions since it breaks html streaming
        // https://github.com/vitejs/vite/blob/9f5c59f07aefb1756a37bcb1c0aff24d54288950/packages/vite/src/node/preview.ts#L178
        server.middlewares.use((req, _res, next) => {
          delete req.headers['accept-encoding']
          next()
        })

        return () => {
          server.middlewares.use(async (req, res, next) => {
            try {
              req.url = req.originalUrl ?? req.url
              await handler(req as any, res as any)
            } catch (e) {
              next(e)
            }
          })
        }
      },
      async hotUpdate(ctx) {
        if (isCSSRequest(ctx.file)) {
          if (this.environment.name === 'client') {
            const cssLinkPrecedence = rscPluginOptions.cssLinkPrecedence ?? true
            if (cssLinkPrecedence) return

            // Without stylesheet precedence, React owns swapping stylesheet link
            // for server css hmr by reconciling new link with <link href="...?t=..." >,
            // so we filter out `css` type to prevent triggering Vite's `css-update` hmr,
            // which tries to swap the same link.
            // we keep `js` type hmr to trigger hmr for css side effect import on client environment
            // (though probably css imported both client and server don't behave well.)
            const rscMod =
              ctx.server.environments.rsc?.moduleGraph.getModuleById(ctx.file)
            if (rscMod) {
              return ctx.modules.filter((mod) => mod.type !== 'css')
            }
          }
        }

        const ids = ctx.modules.map((mod) => mod.id).filter((v) => v !== null)
        if (ids.length === 0) return

        // handle client -> server switch (i.e. "use client" removal)
        // by eagerly transforming new module on "rsc" environment.
        if (this.environment.name === 'rsc') {
          for (const mod of ctx.modules) {
            if (
              mod.type === 'js' &&
              mod.id &&
              mod.id in manager.clientReferenceMetaMap
            ) {
              try {
                await this.environment.transformRequest(mod.url)
              } catch {}
            }
          }
        }

        // a shared component/module will have `isInsideClientBoundary = false` on `rsc` environment
        // and `isInsideClientBoundary = true` on `client` environment,
        // which means both server hmr and client hmr will be triggered.
        function isInsideClientBoundary(mods: EnvironmentModuleNode[]) {
          const visited = new Set<string>()
          function recurse(mod: EnvironmentModuleNode): boolean {
            if (!mod.id) return false
            if (manager.clientReferenceMetaMap[mod.id]) return true
            if (visited.has(mod.id)) return false
            visited.add(mod.id)
            for (const importer of mod.importers) {
              if (recurse(importer)) {
                return true
              }
            }
            return false
          }
          return mods.some((mod) => recurse(mod))
        }

        if (!isInsideClientBoundary(ctx.modules)) {
          if (this.environment.name === 'rsc') {
            // detect if this module is only created as css deps (e.g. tailwind)
            // (NOTE: this is not necessary since Vite 7.1.0-beta.0 https://github.com/vitejs/vite/pull/20391 )
            if (ctx.modules.length === 1) {
              const importers = [...ctx.modules[0]!.importers]
              if (
                importers.length > 0 &&
                importers.every((m) => m.id && isCSSRequest(m.id))
              ) {
                return []
              }
            }

            // transform js to surface syntax errors
            for (const mod of ctx.modules) {
              if (mod.type === 'js') {
                try {
                  await this.environment.transformRequest(mod.url)
                } catch (e) {
                  manager.server.environments.client.hot.send({
                    type: 'error',
                    err: prepareError(e as any),
                  })
                  throw e
                }
              }
            }
            // server hmr
            ctx.server.environments.client.hot.send({
              type: 'custom',
              event: 'rsc:update',
              data: {
                file: ctx.file,
              },
            })
          }

          if (this.environment.name === 'client') {
            // Server files can be included in client module graph, for example,
            // when `addWatchFile` is used to track js files as style dependency (e.g. tailwind)
            // In this case, reload all importers (for css hmr), and return empty modules to avoid full-reload.
            // (NOTE: this is not necessary since Vite 7.1.0-beta.0 https://github.com/vitejs/vite/pull/20391 )
            const env = ctx.server.environments.rsc!
            const mod = env.moduleGraph.getModuleById(ctx.file)
            if (mod) {
              // Unusually, the same source file can be live in the client graph
              // while also present in the RSC graph without a "use client"
              // boundary. For example, a client-first framework may extract an
              // RSC function handler while treating a component in the same file
              // as client code by convention. Refresh style/watch importers, but
              // preserve normal client HMR in this case.
              let hasNonCssImporter = false
              for (const clientMod of ctx.modules) {
                for (const importer of clientMod.importers) {
                  if (!importer.id) continue
                  if (isCSSRequest(importer.id)) {
                    await this.environment.reloadModule(importer)
                  } else {
                    hasNonCssImporter = true
                  }
                }
              }
              if (!hasNonCssImporter) {
                return []
              }
            }
          }
        }
      },
    },
    {
      // Alias plugin to redirect vendored react-server-dom imports to user's package when available
      name: 'rsc:react-server-dom-webpack-alias',
      resolveId: {
        order: 'pre',
        filter: { id: prefixRegex(`${PKG_NAME}/vendor/react-server-dom/`) },
        async handler(source, importer, options) {
          if (
            hasReactServerDomWebpack &&
            source.startsWith(`${PKG_NAME}/vendor/react-server-dom/`)
          ) {
            const newSource = source.replace(
              `${PKG_NAME}/vendor/react-server-dom`,
              'react-server-dom-webpack',
            )
            const resolved = await this.resolve(newSource, importer, {
              ...options,
              skipSelf: true,
            })
            return resolved
          }
        },
      },
    },
    {
      // allow loading entry module in other environment by
      // - (dev) rewriting to `server.environments[<env>].runner.import(<entry>)`
      // - (build) rewriting to external `import("../<env>/<entry>.js")`
      name: 'rsc:load-environment-module',
      transform: {
        filter: { code: 'import.meta.viteRsc.loadModule' },
        async handler(code) {
          if (!code.includes('import.meta.viteRsc.loadModule')) return
          const { server } = manager
          const s = new MagicString(code)
          for (const match of stripLiteral(code).matchAll(
            /import\.meta\.viteRsc\.loadModule\(([\s\S]*?)\)/dg,
          )) {
            const [argStart, argEnd] = match.indices![1]!
            const argCode = code.slice(argStart, argEnd).trim()
            const [environmentName, entryName]: [string, string | undefined] =
              evalValue(`[${argCode}]`)
            let replacement: string
            if (
              this.environment.mode === 'dev' &&
              rscPluginOptions.loadModuleDevProxy
            ) {
              replacement = `import("virtual:vite-rsc/rpc-client").then((module) => module.createRpcClient(${JSON.stringify({ environmentName, entryName })}))`
            } else if (this.environment.mode === 'dev') {
              const environment = server.environments[environmentName]!
              const source = getEntrySource(environment.config, entryName)
              const resolved =
                await environment.pluginContainer.resolveId(source)
              assert(resolved, `[vite-rsc] failed to resolve entry '${source}'`)
              replacement = `globalThis.__VITE_ENVIRONMENT_RUNNER_IMPORT__(${JSON.stringify(environmentName)}, ${JSON.stringify(resolved.id)})`
            } else {
              const environment = manager.config.environments[environmentName]!
              const targetName =
                entryName ||
                getFallbackRollupEntry(environment.build.rollupOptions.input)
                  .name
              replacement = JSON.stringify(
                `__vite_rsc_load_module_start__:` +
                  JSON.stringify({
                    fromEnv: this.environment.name,
                    toEnv: environmentName,
                    // TODO: custom entyFileNames
                    // we can probably use an intermediate file like "__vite_rsc_assets_manifest.js"
                    // and generate during buildApp.
                    targetFileName: `${targetName}.js`,
                  }) +
                  `:__vite_rsc_load_module_end__`,
              )
            }
            const [start, end] = match.indices![0]!
            s.overwrite(start, end, replacement)
          }
          if (s.hasChanged()) {
            return {
              code: s.toString(),
              map: s.generateMap({ hires: 'boundary' }),
            }
          }
        },
      },
      renderChunk(code, chunk) {
        if (!code.includes('__vite_rsc_load_module')) return
        const { config } = manager
        const s = new MagicString(code)
        for (const match of code.matchAll(
          /[`'"]__vite_rsc_load_module_start__:([\s\S]*?):__vite_rsc_load_module_end__[`'"]/dg,
        )) {
          const markerString = evalValue(match[0])
          const { fromEnv, toEnv, targetFileName } = JSON.parse(
            markerString.slice(
              '__vite_rsc_load_module_start__:'.length,
              -'__:vite_rsc_load_module_end__'.length,
            ),
          )
          const importPath = normalizeRelativePath(
            path.relative(
              path.join(
                config.environments[fromEnv!]!.build.outDir,
                chunk.fileName,
                '..',
              ),
              path.join(
                config.environments[toEnv!]!.build.outDir,
                targetFileName,
              ),
            ),
          )
          const replacement = `(import(${JSON.stringify(importPath)}))`
          const [start, end] = match.indices![0]!
          s.overwrite(start, end, replacement)
        }
        if (s.hasChanged()) {
          return {
            code: s.toString(),
            map: s.generateMap({ hires: 'boundary' }),
          }
        }
      },
    },
    {
      name: 'vite-rsc-load-module-dev-proxy',
      configureServer(server) {
        if (!rscPluginOptions.loadModuleDevProxy) return

        async function createHandler(url: URL) {
          const { environmentName, entryName } = Object.fromEntries(
            url.searchParams,
          )
          assert(environmentName)
          const environment = server.environments[
            environmentName
          ] as RunnableDevEnvironment
          const source = getEntrySource(environment.config, entryName)
          const resolvedEntry =
            await environment.pluginContainer.resolveId(source)
          assert(
            resolvedEntry,
            `[vite-rsc] failed to resolve entry '${source}'`,
          )
          const runnerProxy = new Proxy(
            {},
            {
              get(_target, p, _receiver) {
                if (typeof p !== 'string' || p === 'then') {
                  return
                }
                return async (...args: any[]) => {
                  const mod = await environment.runner.import(resolvedEntry.id)
                  return (mod as any)[p](...args)
                }
              },
            },
          )
          return createRpcServer(runnerProxy)
        }

        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url ?? '/', `http://localhost`)
          if (url.pathname === '/__vite_rsc_load_module_dev_proxy') {
            try {
              const handler = await createHandler(url)
              await toNodeHandler(handler)(req as any, res as any)
            } catch (e) {
              next(e)
            }
            return
          }
          next()
        })
      },
    },
    {
      name: 'rsc:virtual:vite-rsc/rpc-client',
      resolveId: {
        filter: { id: exactRegex('virtual:vite-rsc/rpc-client') },
        handler(source) {
          if (source === 'virtual:vite-rsc/rpc-client') {
            return `\0${source}`
          }
        },
      },
      load: {
        filter: { id: exactRegex('\0virtual:vite-rsc/rpc-client') },
        handler(id) {
          if (id === '\0virtual:vite-rsc/rpc-client') {
            const { server } = manager
            const origin = server.resolvedUrls?.local[0]
            assert(origin, '[vite-rsc] no server for loadModuleDevProxy')

            return `\
import * as __vite_rsc_rpc from "@vitejs/plugin-rsc/utils/rpc";
export function createRpcClient(params) {
  const endpoint =
    "${origin}" +
    "__vite_rsc_load_module_dev_proxy?" +
    new URLSearchParams(params);
  return __vite_rsc_rpc.createRpcClient({ endpoint });
}
          `
          }
        },
      },
    },
    {
      // keep track of build output for each environment build to generate
      // assets manaifest and environment imports manifest.
      // use `order: "post"` to include all chunks/assets
      // generated by other plugins
      // (e.g. `styles.css` generated by `vite:css-post` when `cssCodeSplit: false`).
      // https://github.com/vitejs/vite/blob/a19003516951a3710aab0f2646d78c48b2e5d2ad/packages/vite/src/node/plugins/css.ts#L1040
      name: 'rsc:virtual:vite-rsc/track-bundles',
      generateBundle: {
        order: 'post',
        handler(_options, bundle) {
          manager.bundles[this.environment.name] = bundle
        },
      },
    },
    {
      name: 'rsc:virtual:vite-rsc/assets-manifest',
      resolveId: {
        filter: { id: exactRegex('virtual:vite-rsc/assets-manifest') },
        handler(source) {
          if (source === 'virtual:vite-rsc/assets-manifest') {
            if (this.environment.mode === 'build') {
              return { id: source, external: true }
            }
            return `\0` + source
          }
        },
      },
      load: {
        filter: { id: exactRegex('\0virtual:vite-rsc/assets-manifest') },
        handler(id) {
          if (id === '\0virtual:vite-rsc/assets-manifest') {
            assert(this.environment.name !== 'client')
            assert(this.environment.mode === 'dev')
            const entryUrl = assetsURL(
              '@id/__x00__' + VIRTUAL_ENTRIES.browser,
              manager,
            )
            const manifest: AssetsManifest = {
              clientEntryUrl: rscPluginOptions.customClientEntry
                ? undefined
                : entryUrl,
              clientReferenceDeps: {},
              cssLinkPrecedence: rscPluginOptions.cssLinkPrecedence,
            }
            return `export default ${JSON.stringify(manifest, null, 2)}`
          }
        },
      },
      // client build
      generateBundle: {
        // Use post to process the client bundle after `vite:css-post` has
        // removed pure CSS chunks and updated their importers.
        order: 'post',
        handler(_options, bundle) {
          // copy assets from rsc build to client build
          if (this.environment.name !== 'client') return
          if (manager.isScanBuild) return

          const rscBundle = manager.bundles['rsc']!

          // when css code split is disabled, treat vite's single css bundle `style.css`
          // as dependency of all server chunks
          if (!manager.config.environments.rsc!.build.cssCodeSplit) {
            let cssBundleName: string | undefined
            for (const output of Object.values(rscBundle)) {
              if (
                output.type === 'asset' &&
                output.names.includes('style.css')
              ) {
                cssBundleName = output.fileName
                break
              }
            }
            if (cssBundleName) {
              for (const output of Object.values(rscBundle)) {
                if (output.type === 'chunk') {
                  output.viteMetadata!.importedCss.add(cssBundleName)
                }
              }
            }
          }

          const assets = new Set(
            Object.values(rscBundle).flatMap((output) =>
              output.type === 'chunk'
                ? [
                    ...(output.viteMetadata?.importedCss ?? []),
                    ...(output.viteMetadata?.importedAssets ?? []),
                  ]
                : [],
            ),
          )
          for (const fileName of assets) {
            const asset = rscBundle[fileName]
            assert(asset?.type === 'asset')
            this.emitFile({
              type: 'asset',
              fileName: asset.fileName,
              source: asset.source,
            })
          }

          const serverResources: Record<string, AssetDeps> = {}
          const rscAssetDeps = collectAssetDeps(rscBundle).idToDeps
          for (const [id, meta] of Object.entries(
            manager.serverResourcesMetaMap,
          )) {
            serverResources[meta.key] = assetsURLOfDeps(
              {
                js: [],
                css: rscAssetDeps[id]?.deps.css ?? [],
              },
              manager,
            )
          }

          const { idToDeps: assetDeps, chunkToDeps } = collectAssetDeps(bundle)
          let clientEntryUrl: string | RuntimeAsset | undefined
          let clientEntryDeps: AssetDeps | undefined

          const clientReferenceDeps: Record<string, AssetDeps> = {}
          for (const meta of Object.values(manager.clientReferenceMetaMap)) {
            const deps: AssetDeps = assetDeps[meta.groupChunkId!]?.deps ?? {
              js: [],
              css: [],
            }
            clientReferenceDeps[meta.referenceKey] = assetsURLOfDeps(
              deps,
              manager,
            )
          }

          // When customClientEntry is enabled, don't require "index" entry
          // and don't merge entry deps into client references
          if (!rscPluginOptions.customClientEntry) {
            // Look up the entry chunk at chunk level rather than through
            // `assetDeps`, which is keyed by module id. The entry can be an
            // empty facade (no `moduleIds`) that imports a shared chunk holding
            // the entry's modules, e.g. with `strictExecutionOrder`.
            const entry = [...chunkToDeps].find(
              ([chunk]) => chunk.name === 'index' && chunk.isEntry,
            )
            if (!entry) {
              throw new Error(
                `[vite-rsc] Client build must have an entry chunk named "index". Use 'customClientEntry' option to disable this requirement.`,
              )
            }
            const [entryChunk, entryDeps] = entry
            clientEntryDeps = assetsURLOfDeps(entryDeps, manager)
            for (const [key, deps] of Object.entries(clientReferenceDeps)) {
              clientReferenceDeps[key] = mergeAssetDeps(deps, clientEntryDeps)
            }
            clientEntryUrl = assetsURL(entryChunk.fileName, manager)
          }

          manager.buildAssetsManifest = {
            clientEntryUrl,
            clientEntryDeps,
            clientReferenceDeps,
            serverResources,
            cssLinkPrecedence: rscPluginOptions.cssLinkPrecedence,
          }
        },
      },
      // non-client builds can load assets manifest as external
      renderChunk(code, chunk) {
        if (code.includes('virtual:vite-rsc/assets-manifest')) {
          assert(this.environment.name !== 'client')
          const replacement = normalizeRelativePath(
            path.relative(
              path.join(chunk.fileName, '..'),
              BUILD_ASSETS_MANIFEST_NAME,
            ),
          )
          code = code.replaceAll(
            'virtual:vite-rsc/assets-manifest',
            () => replacement,
          )
          return { code }
        }
        return
      },
    },
    {
      name: 'rsc:bootstrap-script-content',
      transform: {
        filter: { code: 'loadBootstrapScriptContent' },
        async handler(code) {
          if (
            !code.includes('loadBootstrapScriptContent') ||
            !/import\s*\.\s*meta\s*\.\s*viteRsc\s*\.\s*loadBootstrapScriptContent/.test(
              code,
            )
          ) {
            return
          }

          assert(
            !rscPluginOptions.customClientEntry,
            `[vite-rsc] 'import.meta.viteRsc.loadBootstrapScriptContent' cannot be used with 'customClientEntry' option`,
          )
          assert(this.environment.name !== 'client')
          const output = new MagicString(code)

          for (const match of stripLiteral(code).matchAll(
            /import\s*\.\s*meta\s*\.\s*viteRsc\s*\.\s*loadBootstrapScriptContent\(([\s\S]*?)\)/dg,
          )) {
            const [argStart, argEnd] = match.indices![1]!
            const argCode = code.slice(argStart, argEnd).trim()
            const entryName = evalValue(argCode)
            assert(
              entryName,
              `[vite-rsc] expected 'loadBootstrapScriptContent("index")' but got ${argCode}`,
            )
            let replacement: string = `Promise.resolve("import(" + JSON.stringify(__vite_rsc_assets_manifest.clientEntryUrl) + ")")`
            const [start, end] = match.indices![0]!
            output.overwrite(start, end, replacement)
          }
          if (output.hasChanged()) {
            if (!code.includes('__vite_rsc_assets_manifest')) {
              output.prepend(
                `import __vite_rsc_assets_manifest from "virtual:vite-rsc/assets-manifest";`,
              )
            }
            return {
              code: output.toString(),
              map: output.generateMap({ hires: 'boundary' }),
            }
          }
        },
      },
    },
    createVirtualPlugin(
      VIRTUAL_ENTRIES.browser.slice('virtual:'.length),
      async function () {
        assert(this.environment.mode === 'dev')
        let code = ''
        // enable hmr only when react plugin is available
        const resolved = await this.resolve('/@react-refresh')
        if (resolved) {
          code += `
import RefreshRuntime from "/@react-refresh";
RefreshRuntime.injectIntoGlobalHook(window);
window.$RefreshReg$ = () => {};
window.$RefreshSig$ = () => (type) => type;
window.__vite_plugin_react_preamble_installed__ = true;
`
        }
        const source = getEntrySource(this.environment.config, 'index')
        const resolvedEntry = await this.resolve(source)
        assert(resolvedEntry, `[vite-rsc] failed to resolve entry '${source}'`)
        code += `await import(${JSON.stringify(resolvedEntry.id)});`
        // server css is normally removed via `RemoveDuplicateServerCss` on useEffect.
        // this also makes sure they are removed on hmr in case initial rendering failed.
        code += /* js */ `
const ssrCss = document.querySelectorAll("link[rel='stylesheet']");
import.meta.hot.on("vite:beforeUpdate", () => {
  ssrCss.forEach(node => {
    if (node.dataset.precedence?.startsWith("vite-rsc/client-references")) {
      node.remove();
    }
  });
});
`
        // close error overlay after syntax error is fixed and hmr is triggered.
        // https://github.com/vitejs/vite/blob/8033e5bf8d3ff43995d0620490ed8739c59171dd/packages/vite/src/client/client.ts#L318-L320
        code += `
import.meta.hot.on("rsc:update", () => {
  document.querySelectorAll("vite-error-overlay").forEach((n) => n.close())
});
`
        // remove stylesheet links when css import is removed on rsc envrionment
        code += `import.meta.hot.on("rsc:prune", ${(e: vite.PrunePayload) => {
          const nodes = document.querySelectorAll<HTMLLinkElement>(
            "link[rel='stylesheet']",
          )
          nodes.forEach((node) => {
            if (e.paths.includes(node.dataset.rscCssHref!)) {
              node.remove()
            }
          })
        }});`
        return code
      },
    ),
    ...vitePluginRscMinimal(rscPluginOptions, manager),
    ...vitePluginImportEnvironment(manager),
    ...vitePluginFindSourceMapURL(),
    ...vitePluginRscCss(rscPluginOptions, manager),
    {
      ...validateImportPlugin(),
      apply: () => rscPluginOptions.validateImports !== false,
    },
    scanBuildStripPlugin({ manager }),
    ...cjsModuleRunnerPlugin(),
    ...globalAsyncLocalStoragePlugin(),
  ]
}

// make `AsyncLocalStorage` available globally for React edge build (required for React.cache, ssr preload, etc.)
// https://github.com/facebook/react/blob/f14d7f0d2597ea25da12bcf97772e8803f2a394c/packages/react-server/src/forks/ReactFlightServerConfig.dom-edge.js#L16-L19
function globalAsyncLocalStoragePlugin(): Plugin[] {
  return [
    {
      name: 'rsc:inject-async-local-storage',
      transform: {
        filter: { code: 'typeof AsyncLocalStorage' },
        handler(code) {
          if (
            (this.environment.name === 'ssr' ||
              this.environment.name === 'rsc') &&
            code.includes('typeof AsyncLocalStorage') &&
            code.includes('new AsyncLocalStorage()') &&
            !code.includes('__viteRscAsyncHooks')
          ) {
            // for build, we cannot use `import` as it confuses rollup commonjs plugin.
            return (
              (this.environment.mode === 'build' && !isRolldownVite
                ? `const __viteRscAsyncHooks = require("node:async_hooks");`
                : `import * as __viteRscAsyncHooks from "node:async_hooks";`) +
              `globalThis.AsyncLocalStorage = __viteRscAsyncHooks.AsyncLocalStorage;` +
              code
            )
          }
        },
      },
    },
  ]
}

function createTransformExpandExportAllContext(
  ctx: Rollup.TransformPluginContext,
): TransformExpandExportAllContext {
  return {
    resolve: async (source, importer) => {
      return (await ctx.resolve(source, importer))?.id
    },
    load: async (id) => {
      // Read the source from disk and strip TS/JSX so the AST walk sees
      // standard ESM exports. We don't go through `this.load` /
      // `transformRequest` here — in dev they return module-runner output
      // (`__vite_ssr_exportName__(...)`) the walker can't read, and on build
      // there's no practical benefit over reading the source directly for the
      // simple TS/JSX modules we care about.
      const raw = await fs.promises.readFile(id, 'utf-8')
      const transform = vite.transformWithOxc ?? vite.transformWithEsbuild
      const result = await transform(raw, id, { sourcemap: false })
      return parseAstAsync(result.code)
    },
  }
}

function vitePluginUseClient(
  useClientPluginOptions: Pick<
    RscPluginOptions,
    'keepUseClientProxy' | 'keepUseCientProxy' | 'environment' | 'clientChunks'
  >,
  manager: RscPluginManager,
): Plugin[] {
  const packageSources = new Map<string, string>()

  // https://github.com/vitejs/vite/blob/4bcf45863b5f46aa2b41f261283d08f12d3e8675/packages/vite/src/node/utils.ts#L175
  const bareImportRE = /^(?![a-zA-Z]:)[\w@](?!.*:\/\/)/

  const serverEnvironmentName = useClientPluginOptions.environment?.rsc ?? 'rsc'
  const browserEnvironmentName =
    useClientPluginOptions.environment?.browser ?? 'client'

  let optimizerMetadata: CustomOptimizerMetadata | undefined

  // TODO: warning for late optimizer discovery
  function warnInoncistentClientOptimization(
    ctx: Rollup.TransformPluginContext,
    id: string,
  ) {
    // path in metafile is relative to cwd
    // https://github.com/vitejs/vite/blob/dd96c2cd831ecba3874458b318ad4f0a7f173736/packages/vite/src/node/optimizer/index.ts#L644
    id = normalizePath(path.relative(process.cwd(), id))
    if (optimizerMetadata?.ids.includes(id)) {
      ctx.warn(
        `client component dependency is inconsistently optimized. ` +
          `It's recommended to add the dependency to 'optimizeDeps.exclude'.`,
      )
    }
  }

  const debug = createDebug('vite-rsc:use-client')

  return [
    {
      name: 'rsc:use-client',
      transform: {
        // TODO: cannot use filter because handler has cleanup side effect
        // (`delete manager.clientReferenceMetaMap[id]`) that must run
        // even when directive is removed (HMR case)
        // filter: { code: 'use client' },
        async handler(code, id) {
          if (this.environment.name !== serverEnvironmentName) return
          if (!code.includes('use client')) {
            delete manager.clientReferenceMetaMap[id]
            return
          }

          let ast = await parseAstAsync(code)
          if (!hasDirective(ast.body, 'use client')) {
            delete manager.clientReferenceMetaMap[id]
            return
          }

          if (code.includes('use server')) {
            const directives = findDirectives(ast, 'use server')
            if (directives.length > 0) {
              this.error(
                `'use server' directive is not allowed inside 'use client'`,
                directives[0]?.start,
              )
            }
          }

          const expanded = await transformExpandExportAll({
            code,
            ast,
            importer: id,
            ...createTransformExpandExportAllContext(this),
          })
          if (expanded) {
            code = expanded.code
            ast = await parseAstAsync(code)
          }

          let importId: string
          let referenceKey: string
          const packageSource = packageSources.get(id)
          if (
            !packageSource &&
            this.environment.mode === 'dev' &&
            id.includes('/node_modules/')
          ) {
            // If non package source reached here (often with ?v=... query), this is a client boundary
            // created by a package imported on server environment, which breaks the
            // expectation on dependency optimizer on browser. Directly copying over
            // "?v=<hash>" from client optimizer in client reference can make a hashed
            // module stale, so we use another virtual module wrapper to delay such process.
            debug(
              `internal client reference created through a package imported in '${this.environment.name}' environment: ${id}`,
            )
            id = cleanUrl(id)
            warnInoncistentClientOptimization(this, id)
            importId = `/@id/__x00__virtual:vite-rsc/client-in-server-package-proxy/${encodeURIComponent(id)}`
            referenceKey = importId
          } else if (packageSource) {
            if (this.environment.mode === 'dev') {
              importId = `/@id/__x00__virtual:vite-rsc/client-package-proxy/${packageSource}`
              referenceKey = importId
            } else {
              importId = packageSource
              referenceKey = hashString(packageSource)
            }
          } else {
            if (this.environment.mode === 'dev') {
              importId = normalizeViteImportAnalysisUrl(
                manager.server.environments[browserEnvironmentName]!,
                id,
              )
              referenceKey = importId
            } else {
              importId = id
              referenceKey = hashString(manager.toRelativeId(id))
            }
          }

          const transformDirectiveProxyExport_ = withRollupError(
            this,
            transformDirectiveProxyExport,
          )
          const result = transformDirectiveProxyExport_(ast, {
            directive: 'use client',
            code,
            keep: !!(
              useClientPluginOptions.keepUseClientProxy ??
              useClientPluginOptions.keepUseCientProxy
            ),
            runtime: (name, meta) => {
              let proxyValue =
                `() => { throw new Error("Unexpectedly client reference export '" + ` +
                JSON.stringify(name) +
                ` + "' is called on server") }`
              if (meta?.value) {
                proxyValue = `(${meta.value})`
              }
              return (
                `$$ReactServer.registerClientReference(` +
                `  ${proxyValue},` +
                `  ${JSON.stringify(referenceKey)},` +
                `  ${JSON.stringify(name)})`
              )
            },
          })
          if (!result) return
          const { output, exportNames } = result
          manager.clientReferenceMetaMap[id] = {
            importId,
            referenceKey,
            packageSource,
            exportNames,
            renderedExports: [],
          }
          const importSource = resolvePackage(`${PKG_NAME}/react/rsc/server`)
          output.prepend(`import * as $$ReactServer from "${importSource}";\n`)
          return { code: output.toString(), map: { mappings: '' } }
        },
      },
    },
    {
      name: 'rsc:use-client/build-references',
      resolveId: {
        filter: { id: prefixRegex('virtual:vite-rsc/client-references') },
        handler(source) {
          if (source.startsWith('virtual:vite-rsc/client-references')) {
            return '\0' + source
          }
        },
      },
      load: {
        filter: { id: prefixRegex('\0virtual:vite-rsc/client-references') },
        handler(id) {
          if (id === '\0virtual:vite-rsc/client-references') {
            // not used during dev
            if (this.environment.mode === 'dev') {
              return { code: `export default {}`, map: null }
            }
            // no custom chunking needed for scan
            if (manager.isScanBuild) {
              let code = ``
              for (const meta of Object.values(
                manager.clientReferenceMetaMap,
              )) {
                code += `import ${JSON.stringify(withResolvedIdProxy(meta.importId))};\n`
              }
              return { code, map: null }
            }
            let code = ''
            // group client reference modules by `clientChunks` option
            manager.clientReferenceGroups = {}
            for (const meta of Object.values(manager.clientReferenceMetaMap)) {
              // no server chunk is associated when the entire "use client" module is tree-shaken
              if (!meta.serverChunk) continue
              let name =
                useClientPluginOptions.clientChunks?.({
                  id: meta.importId,
                  normalizedId: manager.toRelativeId(meta.importId),
                  serverChunk: meta.serverChunk,
                }) ?? meta.serverChunk
              // ensure clean virtual id to avoid interfering with other plugins
              name = cleanUrl(name.replaceAll('..', '__'))
              const group = (manager.clientReferenceGroups[name] ??= [])
              group.push(meta)
              meta.groupChunkId = `\0virtual:vite-rsc/client-references/group/${name}`
            }
            debug('client-reference-groups', manager.clientReferenceGroups)
            for (const [name, metas] of Object.entries(
              manager.clientReferenceGroups,
            )) {
              const groupVirtual = `virtual:vite-rsc/client-references/group/${name}`
              for (const meta of metas) {
                code += `\
                ${JSON.stringify(meta.referenceKey)}: async () => {
                  const m = await import(${JSON.stringify(groupVirtual)});
                  return m.export_${meta.referenceKey};
                },
              `
              }
            }
            code = `export default {${code}};\n`
            return { code, map: null }
          }
          // re-export client reference modules from each group
          if (id.startsWith('\0virtual:vite-rsc/client-references/group/')) {
            const name = id.slice(
              '\0virtual:vite-rsc/client-references/group/'.length,
            )
            const metas = manager.clientReferenceGroups[name]
            assert(metas, `unknown client reference group: ${name}`)
            let code = ``
            for (const meta of metas) {
              // pick only renderedExports to tree-shake unused client references
              const exports = meta.renderedExports
                .map(
                  (name) => `${name}: import_${meta.referenceKey}.${name},\n`,
                )
                .sort()
                .join('')
              code += `
              import * as import_${meta.referenceKey} from ${JSON.stringify(withResolvedIdProxy(meta.importId))};
              export const export_${meta.referenceKey} = {${exports}};
            `
            }
            return { code, map: null }
          }
        },
      },
    },
    {
      name: 'rsc:virtual-client-in-server-package',
      load: {
        filter: {
          id: prefixRegex('\0virtual:vite-rsc/client-in-server-package-proxy/'),
        },
        async handler(id) {
          if (
            id.startsWith('\0virtual:vite-rsc/client-in-server-package-proxy/')
          ) {
            assert.equal(this.environment.mode, 'dev')
            assert(this.environment.name !== serverEnvironmentName)
            id = decodeURIComponent(
              id.slice(
                '\0virtual:vite-rsc/client-in-server-package-proxy/'.length,
              ),
            )
            // TODO: avoid `export default undefined`
            return `
            export * from ${JSON.stringify(id)};
            import * as __all__ from ${JSON.stringify(id)};
            export default __all__.default;
          `
          }
        },
      },
    },
    {
      name: 'rsc:virtual-client-package',
      resolveId: {
        order: 'pre',
        async handler(source, importer, options) {
          if (
            this.environment.name === serverEnvironmentName &&
            bareImportRE.test(source) &&
            !(source === 'client-only' || source === 'server-only')
          ) {
            const resolved = await this.resolve(source, importer, options)
            if (resolved && resolved.id.includes('/node_modules/')) {
              // Virtualizing a client package keeps the bare `source` as the
              // client reference id (e.g. `import "pkg-b"` in
              // `virtual:vite-rsc/client-references`), which is later re-resolved
              // from the project root. That breaks when `source` is only a
              // transitive dependency reachable from `importer` but not installed
              // at the root (see #1247). In that case, skip virtualization and
              // let it fall back to referencing the fully resolved module id.
              // Vite's resolver already treats an undefined importer as the project
              // root, but other plugins may not, so pass the root importer explicitly.
              const rootImporter = path.join(
                this.environment.config.root,
                'index.html',
              )
              let resolvedAtRoot
              try {
                resolvedAtRoot = await this.resolve(
                  source,
                  rootImporter,
                  options,
                )
              } catch {
                // A different version at the root may not export this subpath.
                return
              }
              if (!resolvedAtRoot || resolvedAtRoot.id !== resolved.id) {
                return
              }
              packageSources.set(resolved.id, source)
              return resolved
            }
          }
        },
      },
      load: {
        filter: { id: prefixRegex('\0virtual:vite-rsc/client-package-proxy/') },
        async handler(id) {
          if (id.startsWith('\0virtual:vite-rsc/client-package-proxy/')) {
            assert(this.environment.mode === 'dev')
            const source = id.slice(
              '\0virtual:vite-rsc/client-package-proxy/'.length,
            )
            const meta = Object.values(manager.clientReferenceMetaMap).find(
              (v) => v.packageSource === source,
            )!
            const exportNames = meta.exportNames
            return `export {${exportNames.join(',')}} from ${JSON.stringify(
              source,
            )};\n`
          }
        },
      },
      generateBundle(_options, bundle) {
        if (manager.isScanBuild) return
        if (this.environment.name !== serverEnvironmentName) return

        // analyze rsc build to inform later client reference building.
        // - track used client reference exports to tree-shake unused ones
        // - generate associated server chunk name by grouping client references

        for (const chunk of Object.values(bundle)) {
          if (chunk.type === 'chunk') {
            const metas: [string, ClientReferenceMeta][] = []
            for (const id of chunk.moduleIds) {
              const meta = manager.clientReferenceMetaMap[id]
              if (meta) {
                metas.push([id, meta])
              }
            }
            if (metas.length > 0) {
              // this name is used for client reference group virtual chunk name,
              // which should have a stable and understandle name.
              let serverChunk: string
              if (chunk.facadeModuleId) {
                serverChunk =
                  'facade:' + manager.toRelativeId(chunk.facadeModuleId)
              } else {
                serverChunk =
                  'shared:' +
                  manager.toRelativeId(metas.map(([id]) => id).sort()[0]!)
              }
              for (const [id, meta] of metas) {
                const mod = chunk.modules[id]
                assert(mod)
                meta.renderedExports = mod.renderedExports
                meta.serverChunk = serverChunk
              }
            }
          }
        }
      },
    },
    ...customOptimizerMetadataPlugin({
      setMetadata: (metadata) => {
        optimizerMetadata = metadata
      },
    }),
  ]
}

type CustomOptimizerMetadata = {
  ids: string[]
}

function customOptimizerMetadataPlugin({
  setMetadata,
}: {
  setMetadata: (metadata: CustomOptimizerMetadata) => void
}): Plugin[] {
  const MEATADATA_FILE = '_metadata-rsc.json'

  // Only used on Vite 7, which depends on esbuild. Typed locally so that
  // plugin-rsc doesn't need esbuild, an optional peer of Vite 8, for types.
  type EsbuildPlugin = {
    name: string
    setup(build: {
      initialOptions: { outdir?: string }
      onEnd(
        callback: (result: {
          metafile?: { inputs: Record<string, unknown> }
        }) => void,
      ): void
    }): void
  }

  function optimizerPluginEsbuild(): EsbuildPlugin {
    return {
      name: 'vite-rsc-metafile',
      setup(build) {
        build.onEnd((result) => {
          // skip scan
          if (!result.metafile?.inputs || !build.initialOptions.outdir) return

          const ids = Object.keys(result.metafile.inputs)
          const metadata: CustomOptimizerMetadata = { ids }
          setMetadata(metadata)
          fs.writeFileSync(
            path.join(build.initialOptions.outdir, MEATADATA_FILE),
            JSON.stringify(metadata, null, 2),
          )
        })
      },
    }
  }

  function optimizerPluginRolldown(): Rollup.Plugin {
    return {
      name: 'vite-rsc-metafile',
      writeBundle(options) {
        assert(options.dir)
        const ids = [...this.getModuleIds()].map((id) =>
          normalizePath(path.relative(process.cwd(), id)),
        )
        const metadata: CustomOptimizerMetadata = { ids }
        setMetadata(metadata)
        fs.writeFileSync(
          path.join(options.dir!, MEATADATA_FILE),
          JSON.stringify(metadata, null, 2),
        )
      },
    }
  }

  return [
    {
      name: 'rsc:use-client:optimizer-metadata',
      apply: 'serve',
      config() {
        return {
          environments: {
            client: {
              optimizeDeps:
                'rolldownVersion' in vite
                  ? ({
                      rolldownOptions: {
                        plugins: [optimizerPluginRolldown()],
                      },
                    } as any)
                  : {
                      esbuildOptions: {
                        plugins: [optimizerPluginEsbuild()],
                      },
                    },
            },
          },
        }
      },
      configResolved(config) {
        // https://github.com/vitejs/vite/blob/84079a84ad94de4c1ef4f1bdb2ab448ff2c01196/packages/vite/src/node/optimizer/index.ts#L941
        const file = path.join(config.cacheDir, 'deps', MEATADATA_FILE)
        if (fs.existsSync(file)) {
          try {
            const metadata = JSON.parse(fs.readFileSync(file, 'utf-8'))
            setMetadata(metadata)
          } catch (e) {
            this.warn(`failed to load '${file}'`)
          }
        }
      },
    },
  ]
}

function vitePluginDefineEncryptionKey(
  useServerPluginOptions: Pick<
    RscPluginOptions,
    'defineEncryptionKey' | 'environment'
  >,
): Plugin[] {
  let defineEncryptionKey: string
  let emitEncryptionKey = false
  const KEY_PLACEHOLDER = '__vite_rsc_define_encryption_key'
  const KEY_FILE = '__vite_rsc_encryption_key.js'

  const serverEnvironmentName = useServerPluginOptions.environment?.rsc ?? 'rsc'

  return [
    {
      name: 'rsc:encryption-key',
      async configEnvironment(name, _config, env) {
        if (name === serverEnvironmentName && !env.isPreview) {
          defineEncryptionKey =
            useServerPluginOptions.defineEncryptionKey ??
            JSON.stringify(toBase64(await generateEncryptionKey()))
        }
      },
      resolveId: {
        filter: { id: exactRegex('virtual:vite-rsc/encryption-key') },
        handler(source) {
          if (source === 'virtual:vite-rsc/encryption-key') {
            // encryption logic can be tree-shaken if action bind is not used.
            return { id: '\0' + source, moduleSideEffects: false }
          }
        },
      },
      load: {
        filter: { id: exactRegex('\0virtual:vite-rsc/encryption-key') },
        handler(id) {
          if (id === '\0virtual:vite-rsc/encryption-key') {
            // server-only module, since the key must never reach the client.
            if (this.environment.name !== serverEnvironmentName) {
              this.error(
                `[vite-rsc] 'virtual:vite-rsc/encryption-key' is only available in '${serverEnvironmentName}' environment`,
              )
            }
            if (this.environment.mode === 'build') {
              // during build, load key from an external file to make chunks stable.
              return `export default () => ${KEY_PLACEHOLDER}`
            }
            return `export default () => (${defineEncryptionKey})`
          }
        },
      },
      renderChunk(code, chunk) {
        if (code.includes(KEY_PLACEHOLDER)) {
          assert.equal(this.environment.name, serverEnvironmentName)
          emitEncryptionKey = true
          const normalizedPath = normalizeRelativePath(
            path.relative(path.join(chunk.fileName, '..'), KEY_FILE),
          )
          const replacement = `import(${JSON.stringify(
            normalizedPath,
          )}).then(__m => __m.default)`
          code = code.replaceAll(KEY_PLACEHOLDER, () => replacement)
          return { code }
        }
      },
      writeBundle() {
        if (
          this.environment.name === serverEnvironmentName &&
          emitEncryptionKey
        ) {
          fs.writeFileSync(
            path.join(this.environment.config.build.outDir, KEY_FILE),
            `export default ${defineEncryptionKey};\n`,
          )
        }
      },
    },
  ]
}

function vitePluginUseServer(
  useServerPluginOptions: Pick<
    RscPluginOptions,
    'enableActionEncryption' | 'environment'
  >,
  manager: RscPluginManager,
): Plugin[] {
  const serverEnvironmentName = useServerPluginOptions.environment?.rsc ?? 'rsc'
  const browserEnvironmentName =
    useServerPluginOptions.environment?.browser ?? 'client'

  const debug = createDebug('vite-rsc:use-server')
  const pluginName = 'rsc:use-server'

  return [
    {
      name: pluginName,
      transform: {
        // TODO: cannot use filter because handler has cleanup side effect
        // that must run even when directive is removed (HMR case)
        // filter: { code: 'use server' },
        async handler(code, id) {
          if (!code.includes('use server')) {
            manager.serverReferences.deleteClaim(pluginName, id)
            return
          }
          let ast = await parseAstAsync(code)
          if (hasDirective(ast.body, 'use server')) {
            const expanded = await transformExpandExportAll({
              code,
              ast,
              importer: id,
              ...createTransformExpandExportAllContext(this),
            })
            if (expanded) {
              code = expanded.code
              ast = await parseAstAsync(code)
            }
          }

          let serverReference_: ServerReferenceMeta | undefined
          const getServerReference = () => {
            if (!serverReference_) {
              if (
                this.environment.mode === 'dev' &&
                id.includes('/node_modules/')
              ) {
                // similar situation as `use client` (see `virtual:client-in-server-package-proxy`)
                // but module runner has additional resolution step and it's not strict about
                // module identity of `import(id)` like browser, so we simply strip queries such as `?v=`.
                debug(
                  `internal server reference created through a package imported in ${this.environment.name} environment: ${id}`,
                )
              }
              serverReference_ = manager.serverReferences.resolve(
                id,
                serverEnvironmentName,
              )
            }
            return serverReference_
          }

          if (this.environment.name === serverEnvironmentName) {
            const transformServerActionServer_ = withRollupError(
              this,
              transformServerActionServer,
            )
            const enableEncryption =
              useServerPluginOptions.enableActionEncryption ?? true
            const getActionId = (name: string) =>
              `${getServerReference().referenceKey}#${name}`
            const result = transformServerActionServer_(code, ast, {
              runtime: (value, name) =>
                `$$ReactServer.registerServerReference(${value}, ${JSON.stringify(
                  getServerReference().referenceKey,
                )}, ${JSON.stringify(name)})`,
              rejectNonAsyncFunction: true,
              hoistRuntime: true,
              encode: enableEncryption
                ? (value, name) =>
                    `__vite_rsc_encryption_runtime.encryptActionBoundArgs(${value}, ${JSON.stringify(getActionId(name))})`
                : undefined,
              decode: enableEncryption
                ? (value, name) =>
                    `await __vite_rsc_encryption_runtime.decryptActionBoundArgs(${value}, ${JSON.stringify(getActionId(name))})`
                : undefined,
            })
            const output = result.output
            if (!result || !output.hasChanged()) {
              manager.serverReferences.deleteClaim(pluginName, id)
              return
            }
            manager.serverReferences.replaceClaim(pluginName, id, {
              ...getServerReference(),
              exportNames: result.referenceNames,
            })
            const importSource = resolvePackage(`${PKG_NAME}/react/rsc/server`)
            output.prepend(
              `import * as $$ReactServer from "${importSource}";\n`,
            )
            if (enableEncryption) {
              const importSource = resolvePackage(
                `${PKG_NAME}/utils/encryption-runtime`,
              )
              output.prepend(
                `import * as __vite_rsc_encryption_runtime from ${JSON.stringify(importSource)};\n`,
              )
            }
            return {
              code: output.toString(),
              map: output.generateMap({ hires: 'boundary' }),
            }
          } else {
            if (!hasDirective(ast.body, 'use server')) {
              // TODO: Inline server functions entering a non-RSC graph are
              // unsupported and should throw an explicit validation error.
              // https://github.com/vitejs/vite-plugin-react/issues/883#issuecomment-5029243311
              manager.serverReferences.deleteClaim(pluginName, id)
              return
            }
            const transformDirectiveProxyExport_ = withRollupError(
              this,
              transformDirectiveProxyExport,
            )
            const result = transformDirectiveProxyExport_(ast, {
              code,
              runtime: (name) =>
                `$$ReactClient.createServerReference(` +
                `${JSON.stringify(getServerReference().referenceKey + '#' + name)},` +
                `$$ReactClient.callServer, ` +
                `undefined, ` +
                (this.environment.mode === 'dev'
                  ? `$$ReactClient.findSourceMapURL,`
                  : 'undefined,') +
                `${JSON.stringify(name)})`,
              directive: 'use server',
              rejectNonAsyncFunction: true,
            })
            if (!result) {
              manager.serverReferences.deleteClaim(pluginName, id)
              return
            }
            const output = result?.output
            if (!output?.hasChanged()) {
              manager.serverReferences.deleteClaim(pluginName, id)
              return
            }
            manager.serverReferences.replaceClaim(pluginName, id, {
              ...getServerReference(),
              exportNames: result.exportNames,
            })
            const name =
              this.environment.name === browserEnvironmentName
                ? 'browser'
                : 'ssr'
            const importSource = resolvePackage(`${PKG_NAME}/react/${name}`)
            output.prepend(
              `import * as $$ReactClient from "${importSource}";\n`,
            )
            return {
              code: output.toString(),
              // Drop the proxy's sourcemap in builds so the server module's
              // source doesn't ship in the client sourcemap's `sourcesContent`.
              map:
                this.environment.mode === 'build'
                  ? { mappings: '' }
                  : output.generateMap({ hires: 'boundary' }),
            }
          }
        },
      },
    },
    createVirtualPlugin('vite-rsc/server-references', function () {
      if (this.environment.mode === 'dev') {
        return { code: `export {}`, map: null }
      }
      let code = ''
      for (const meta of manager.serverReferences.metaMap.values()) {
        const key = JSON.stringify(meta.referenceKey)
        const id = JSON.stringify(meta.importId)
        const exports = meta.exportNames
          .map((name) => (name === 'default' ? 'default: _default' : name))
          .sort()
        code += `
  ${key}: async () => {
    const {${exports}} = await import(${id});
    return Object.assign(Object.create(null), {${exports}});
  },
`
      }
      // null prototype so a client-supplied id never resolves an inherited name
      code = `export default Object.assign(Object.create(null), {${code}});\n`
      return { code, map: null }
    }),
  ]
}

class RuntimeAsset {
  runtime: string
  constructor(value: string) {
    this.runtime = value
  }
}

function serializeValueWithRuntime(value: any) {
  const replacements: [string, string][] = []
  let result = JSON.stringify(
    value,
    (_key, value) => {
      if (value instanceof RuntimeAsset) {
        const placeholder = `__runtime_placeholder_${replacements.length}__`
        replacements.push([placeholder, value.runtime])
        return placeholder
      }

      return value
    },
    2,
  )

  for (const [placeholder, runtime] of replacements) {
    result = result.replace(`"${placeholder}"`, runtime)
  }

  return result
}

function assetsURL(url: string, manager: RscPluginManager) {
  const { config } = manager
  if (
    config.command === 'build' &&
    typeof config.experimental?.renderBuiltUrl === 'function'
  ) {
    // https://github.com/vitejs/vite/blob/bdde0f9e5077ca1a21a04eefc30abad055047226/packages/vite/src/node/build.ts#L1369
    const result = config.experimental.renderBuiltUrl(url, {
      type: 'asset',
      hostType: 'js',
      ssr: true,
      hostId: '',
    })

    if (typeof result === 'object') {
      if (result.runtime) {
        return new RuntimeAsset(result.runtime)
      }
      assert(
        !result.relative,
        '"result.relative" not supported on renderBuiltUrl() for RSC',
      )
    } else if (result) {
      return result satisfies string
    }
  }

  // https://github.com/vitejs/vite/blob/2a7473cfed96237711cda9f736465c84d442ddef/packages/vite/src/node/plugins/importAnalysisBuild.ts#L222-L230
  return config.base + url
}

function assetsURLOfDeps(deps: AssetDeps, manager: RscPluginManager) {
  return {
    js: deps.js.map((href) => {
      assert(typeof href === 'string')
      return assetsURL(href, manager)
    }),
    css: deps.css.map((href) => {
      assert(typeof href === 'string')
      return assetsURL(href, manager)
    }),
  }
}

//
// collect client reference dependency chunk for modulepreload
//

export type AssetsManifest = {
  clientEntryUrl?: string | RuntimeAsset
  clientEntryDeps?: AssetDeps
  clientReferenceDeps: Record<string, AssetDeps>
  serverResources?: Record<string, Pick<AssetDeps, 'css'>>
  cssLinkPrecedence?: boolean
}

export type AssetDeps = {
  js: (string | RuntimeAsset)[]
  css: (string | RuntimeAsset)[]
}

export type ResolvedAssetsManifest = {
  clientEntryUrl?: string
  clientEntryDeps?: ResolvedAssetDeps
  clientReferenceDeps: Record<string, ResolvedAssetDeps>
  serverResources?: Record<string, Pick<ResolvedAssetDeps, 'css'>>
  cssLinkPrecedence?: boolean
}

export type ResolvedAssetDeps = {
  js: string[]
  css: string[]
}

function mergeAssetDeps(a: AssetDeps, b: AssetDeps): AssetDeps {
  return {
    js: [...new Set([...a.js, ...b.js])],
    css: [...new Set([...a.css, ...b.css])],
  }
}

function collectAssetDeps(bundle: Rollup.OutputBundle) {
  const chunkToDeps = new Map<Rollup.OutputChunk, ResolvedAssetDeps>()
  for (const chunk of Object.values(bundle)) {
    if (chunk.type === 'chunk') {
      chunkToDeps.set(chunk, collectAssetDepsInner(chunk.fileName, bundle))
    }
  }
  const idToDeps: Record<
    string,
    { chunk: Rollup.OutputChunk; deps: ResolvedAssetDeps }
  > = {}
  for (const [chunk, deps] of chunkToDeps.entries()) {
    for (const id of chunk.moduleIds) {
      idToDeps[id] = { chunk, deps }
    }
  }
  return { idToDeps, chunkToDeps }
}

function collectAssetDepsInner(
  fileName: string,
  bundle: Rollup.OutputBundle,
): ResolvedAssetDeps {
  const visited = new Set<string>()
  const css: string[] = []

  function recurse(k: string) {
    if (visited.has(k)) return
    visited.add(k)
    const v = bundle[k]
    assert(v, `Not found '${k}' in the bundle`)
    if (v.type === 'chunk') {
      css.push(...(v.viteMetadata?.importedCss ?? []))
      for (const k2 of v.imports) {
        // server external imports is not in bundle
        if (k2 in bundle) {
          recurse(k2)
        }
      }
    }
  }

  recurse(fileName)
  return {
    js: [...visited],
    css: [...new Set(css)],
  }
}

//
// css support
//

function vitePluginUseServerComponentCss(
  { environment, rscCssTransform, cssLinkPrecedence }: RscPluginOptions,
  manager: RscPluginManager,
): Plugin {
  return {
    name: 'rsc:use-server-component-css',
    transform: {
      async handler(code, id) {
        if (this.environment.name !== (environment?.rsc ?? 'rsc')) return
        manager.serverComponentCssBoundaries.delete(id)
        if (rscCssTransform === false || !code.includes('use server')) return

        const { filename } = parseIdQuery(id)
        if (
          !/\.[tj]sx?$/.test(filename) ||
          rscCssTransform?.filter?.(filename) === false
        )
          return
        const cssImports = esModuleLexer
          .parse(code)[0]
          .filter(
            (entry) =>
              entry.type === 'static' &&
              entry.specifier &&
              isCSSRequest(entry.specifier),
          )
        if (!cssImports.length) return

        const ast = await parseAstAsync(code)
        if (!hasDirective(ast.body, 'use server')) return

        type SourceFunction = ESTree.Function | ESTree.ArrowFunctionExpression
        const bindings = new Map<string, SourceFunction>()
        function isAsyncFunction(node: unknown): node is SourceFunction {
          if (!node || typeof node !== 'object' || !('type' in node))
            return false
          return (
            (node.type === 'FunctionDeclaration' ||
              node.type === 'FunctionExpression' ||
              node.type === 'ArrowFunctionExpression') &&
            (node as SourceFunction).async &&
            !('generator' in node && node.generator)
          )
        }

        for (const node of ast.body) {
          const declaration =
            node.type === 'ExportNamedDeclaration' ? node.declaration : node
          if (
            declaration?.type === 'FunctionDeclaration' &&
            declaration.id &&
            isAsyncFunction(declaration)
          ) {
            bindings.set(declaration.id.name, declaration)
          } else if (declaration?.type === 'VariableDeclaration') {
            for (const { id, init } of declaration.declarations) {
              if (id.type === 'Identifier' && isAsyncFunction(init))
                bindings.set(id.name, init)
            }
          }
        }

        const functions = new Set<SourceFunction>()
        function add(name: string, node?: unknown) {
          if (!/^[A-Z]/.test(name)) return
          const fn = isAsyncFunction(node) ? node : bindings.get(name)
          if (fn) functions.add(fn)
        }

        for (const group of scanModuleExports(ast)) {
          if (group.type === 'default') {
            const name =
              group.localName ?? group.meta.defaultExportIdentifierName
            if (name) add(name, group.node.declaration)
          } else if (group.type === 'declaration') {
            add(group.export.localName, group.declaration)
          } else if (group.type === 'variable-declaration') {
            for (const { node, exports } of group.declarators) {
              for (const entry of exports) add(entry.localName, node.init)
            }
          } else if (group.type === 'specifiers' && !group.node.source) {
            for (const entry of group.exports) add(entry.localName)
          }
        }
        if (!functions.size) return
        manager.serverComponentCssBoundaries.add(id)

        // Attach resources to the result rather than wrapping the export after
        // registration, which would replace the callable server reference.
        const output = new MagicString(code)
        for (const { body } of functions) {
          if (!body) continue
          if (body.type === 'BlockStatement') {
            output.appendLeft(
              body.start + 1,
              'return __vite_rsc_server_component_css__((async () => {',
            )
            output.appendLeft(body.end - 1, '})());')
          } else {
            output.prependLeft(
              body.start,
              '__vite_rsc_server_component_css__((',
            )
            output.appendLeft(body.end, '))')
          }
        }
        // Plain side-effect styles can use Vite's processed stylesheet URLs in
        // production. Keeping them outside the JS chunk's aggregate CSS means
        // two components in one chunk no longer load each other's styles.
        const splitStyles =
          this.environment.mode === 'build' &&
          this.environment.config.build.cssCodeSplit &&
          !manager.config.experimental?.renderBuiltUrl &&
          !['', './'].includes(manager.config.base) &&
          cssImports.every(
            ({ importStart, importEnd, specifier }) =>
              specifier &&
              !/[?#]|\.module\./.test(specifier) &&
              /^import\s*['"]/.test(code.slice(importStart, importEnd)),
          )
        let resources = 'import.meta.viteRsc.loadCss()'
        if (splitStyles) {
          const names = cssImports.map(
            ({ importStart, importEnd, specifier }, index) => {
              const name = `__vite_rsc_server_component_stylesheet_${index}`
              output.update(
                importStart,
                importEnd,
                `import ${name} from ${JSON.stringify(specifier + '?url')}`,
              )
              return name
            },
          )
          output.append(`
import { getResourceOptionsCallbackInternal as __vite_rsc_get_resource_options_callback__ } from "${resolvePackage(`${PKG_NAME}/core/rsc`)}";
`)
          resources = `[${names.join(',')}].map((href) =>
    __vite_rsc_react__.createElement('link', {
      key: 'css:' + href, rel: 'stylesheet', crossOrigin: 'anonymous', href,
      nonce: __vite_rsc_get_resource_options_callback__()?.()?.nonce,
      ${cssLinkPrecedence === false ? '' : "precedence: 'vite-rsc/importer-resources',"}
      'data-rsc-css-href': href,
    })
  )`
        }
        output.append(`
import __vite_rsc_react__ from "react";
async function __vite_rsc_server_component_css__(value) {
  const result = await value;
  if (!__vite_rsc_react__.isValidElement(result)) return result;
  return __vite_rsc_react__.createElement(
    __vite_rsc_react__.Fragment, null, ${resources}, result
  );
}
`)
        return {
          code: output.toString(),
          map: output.generateMap({ hires: 'boundary' }),
        }
      },
    },
  }
}

function vitePluginRscCss(
  rscCssOptions: Pick<
    RscPluginOptions,
    'rscCssTransform' | 'cssLinkPrecedence'
  > = {},
  manager: RscPluginManager,
): Plugin[] {
  function hasSpecialCssQuery(id: string): boolean {
    return /[?&](url|inline|raw)(\b|=|&|$)/.test(id)
  }

  function collectCss(environment: DevEnvironment, entryId: string) {
    const visited = new Set<string>()
    const cssIds = new Set<string>()
    const visitedFiles = new Set<string>()

    function recurse(id: string) {
      if (visited.has(id) || parseCssVirtual(id)) {
        return
      }
      visited.add(id)
      const mod = environment.moduleGraph.getModuleById(id)
      if (mod?.file) {
        visitedFiles.add(mod.file)
      }
      if (id !== entryId && manager.serverComponentCssBoundaries.has(id)) return
      for (const next of mod?.importedModules ?? []) {
        if (next.id) {
          if (isCSSRequest(next.id)) {
            if (next.file) {
              visitedFiles.add(next.file)
            }
            if (hasSpecialCssQuery(next.id)) {
              continue
            }
            cssIds.add(next.id)
          } else {
            recurse(next.id)
          }
        }
      }
    }

    recurse(entryId)

    // CSS links emitted from RSC participate in two different HMR strategies.
    //
    // cssLinkPrecedence: true (default)
    //   React treats <link precedence="..."> as a stylesheet resource. Keep the
    //   RSC-rendered href stable here and let Vite's normal client `css-update`
    //   handle edits for the `.css?direct` module. Vite finds the existing
    //   stylesheet link by pathname, clones it, rewrites the clone to
    //   `?t=<timestamp>`, then removes the previous link after the new one
    //   loads. https://github.com/vitejs/vite/blob/a19003516951a3710aab0f2646d78c48b2e5d2ad/packages/vite/src/client/client.ts#L234-L235
    //   React does not re-insert that original stable-href resource on
    //   later RSC renders, so the Vite-owned timestamped link remains the live
    //   stylesheet. This is why RSC must not inject its own timestamp in
    //   precedence mode: doing so makes React see every edit as a new resource
    //   and append more stylesheet links.
    //
    // cssLinkPrecedence: false
    //   React reconciles <link> like a normal DOM element. In this mode RSC owns
    //   the link swap: on CSS HMR, the RSC refetch re-renders this resource list
    //   with `?t=<lastHMRTimestamp>`.
    //   In this mode, we prevent Vite from swapping the same style
    //   by filtering out `css-update` hmr in our `rsc` plugin's `hotUpdate` hook above.
    const cssLinkPrecedence = rscCssOptions?.cssLinkPrecedence ?? true
    const hrefs = [...cssIds].map((id) =>
      normalizeViteImportAnalysisUrl(environment, id, {
        injectHMRTimestamp: !cssLinkPrecedence,
      }),
    )
    return { ids: [...cssIds], hrefs, visitedFiles: [...visitedFiles] }
  }

  function getRscCssTransformFilter({
    id,
    code,
  }: {
    id: string
    code: string
  }): false | TransformWrapExportFilter {
    const { filename, query } = parseIdQuery(id)
    if ('vite-rsc-css-export' in query) {
      const value = query['vite-rsc-css-export']
      if (value) {
        const names = value.split(',')
        return (name: string) => names.includes(name)
      }
      return (name: string) => /^[A-Z]/.test(name)
    }

    const options = rscCssOptions?.rscCssTransform
    if (options === false) return false
    if (options?.filter && !options.filter(filename)) return false
    // https://github.com/vitejs/vite/blob/7979f9da555aa16bd221b32ea78ce8cb5292fac4/packages/vite/src/node/constants.ts#L95
    if (
      !/\.(css|less|sass|scss|styl|stylus|pcss|postcss|sss)\b/.test(code) ||
      !/\.[tj]sx?$/.test(filename)
    )
      return false

    // skip transform if no css imports
    const result = esModuleLexer.parse(code)
    if (
      !result[0].some(
        (i) => i.type === 'static' && i.specifier && isCSSRequest(i.specifier),
      )
    ) {
      return false
    }
    // transform only function exports with capital names, e.g.
    //   export default function Page() {}
    //   export function Page() {}
    //   export const Page = () => {}
    return (_name: string, meta) =>
      !!(
        (meta.isFunction && meta.declName && /^[A-Z]/.test(meta.declName)) ||
        (meta.defaultExportIdentifierName &&
          /^[A-Z]/.test(meta.defaultExportIdentifierName))
      )
  }

  return [
    {
      name: 'rsc:rsc-css-export-transform',
      transform: {
        // TODO:
        // filter: {},
        async handler(code, id) {
          if (this.environment.name !== 'rsc') return
          const filter = getRscCssTransformFilter({ id, code })
          if (!filter) return
          const ast = await parseAstAsync(code)
          const result = await transformRscCssExport({
            ast,
            code,
            filter,
          })
          if (result) {
            return {
              code: result.output.toString(),
              map: result.output.generateMap({ hires: 'boundary' }),
            }
          }
        },
      },
    },
    {
      // force self accepting "?direct" css (injected via SSR `<link />`) to avoid full reload.
      // this should only apply to css modules
      // https://github.com/vitejs/vite/blob/84079a84ad94de4c1ef4f1bdb2ab448ff2c01196/packages/vite/src/node/plugins/css.ts#L1096
      name: 'rsc:rsc-css-self-accept',
      apply: 'serve',
      transform: {
        order: 'post',
        filter: {
          id: /\.(css|less|sass|scss|styl|stylus|pcss|postcss|sss)(\?|$)/,
        },
        handler(_code, id, _options) {
          if (
            this.environment.name === 'client' &&
            this.environment.mode === 'dev' &&
            isCSSRequest(id) &&
            directRequestRE.test(id)
          ) {
            const mod = this.environment.moduleGraph.getModuleById(id)
            if (mod && !mod.isSelfAccepting) {
              mod.isSelfAccepting = true
            }
          }
        },
      },
    },
    {
      name: 'rsc:css-virtual',
      resolveId: {
        filter: { id: prefixRegex('virtual:vite-rsc/css?') },
        handler(source) {
          if (source.startsWith('virtual:vite-rsc/css?')) {
            return '\0' + source
          }
        },
      },
      load: {
        filter: { id: prefixRegex('\0virtual:vite-rsc/css?') },
        async handler(id) {
          const parsed = parseCssVirtual(id)
          if (parsed?.type === 'ssr') {
            id = parsed.id
            const { server } = manager
            const mod =
              await server.environments.ssr.moduleGraph.getModuleByUrl(id)
            if (!mod?.id || !mod?.file) {
              return `export default []`
            }
            const result = collectCss(server.environments.ssr, mod.id)
            // invalidate virtual module on js file changes to reflect added/deleted css import
            for (const file of [mod.file, ...result.visitedFiles]) {
              this.addWatchFile(file)
            }
            const hrefs = result.hrefs.map((href) =>
              assetsURL(href.slice(1), manager),
            )
            return `export default ${serializeValueWithRuntime(hrefs)}`
          }
        },
      },
    },
    {
      name: 'rsc:importer-resources',
      configureServer(server) {
        // delegate 'prune' event from rsc environment to browser
        const hot = server.environments.rsc!.hot
        const original = hot.send
        hot.send = function (this, ...args: any[]) {
          const e = args[0] as vite.PrunePayload
          if (e && typeof e === 'object' && e.type === 'prune') {
            server.environments.client.hot.send({
              type: 'custom',
              event: 'rsc:prune',
              data: e,
            })
          }
          return original.apply(this, args as any)
        }
      },
      transform: {
        filter: { code: 'import.meta.viteRsc.loadCss' },
        async handler(code, id) {
          if (!code.includes('import.meta.viteRsc.loadCss')) return

          assert(this.environment.name === 'rsc')
          const output = new MagicString(code)
          let importAdded = false

          for (const match of stripLiteral(code).matchAll(
            /import\.meta\.viteRsc\.loadCss\(([\s\S]*?)\)/dg,
          )) {
            const [start, end] = match.indices![0]!
            const [argStart, argEnd] = match.indices![1]!
            const argCode = code.slice(argStart, argEnd).trim()
            let importer = id
            if (argCode) {
              const argValue = evalValue<string>(argCode)
              const resolved = await this.resolve(argValue, id)
              if (resolved) {
                importer = resolved.id
              } else {
                this.warn(
                  `[vite-rsc] failed to transform 'import.meta.viteRsc.loadCss(${argCode})'`,
                )
                output.update(start, end, `null`)
                continue
              }
            }

            const importId = toCssVirtual({ id: importer, type: 'rsc' })

            // use dynamic import during dev to delay crawling and discover css correctly.
            let replacement: string
            if (this.environment.mode === 'dev') {
              replacement = `__vite_rsc_react__.createElement(async () => {
              const __m = await import(${JSON.stringify(importId)});
              return __vite_rsc_react__.createElement(__m.Resources);
            })`
            } else {
              const hash = hashString(importId)
              if (
                !importAdded &&
                !code.includes(`__vite_rsc_importer_resources_${hash}`)
              ) {
                importAdded = true
                output.prepend(
                  `import * as __vite_rsc_importer_resources_${hash} from ${JSON.stringify(
                    importId,
                  )};`,
                )
              }
              replacement = `__vite_rsc_react__.createElement(__vite_rsc_importer_resources_${hash}.Resources)`
            }
            output.update(start, end, replacement)
          }

          if (output.hasChanged()) {
            if (!code.includes('__vite_rsc_react__')) {
              output.prepend(`import __vite_rsc_react__ from "react";`)
            }
            return {
              code: output.toString(),
              map: output.generateMap({ hires: 'boundary' }),
            }
          }
        },
      },
      load: {
        filter: { id: prefixRegex('\0virtual:vite-rsc/css?') },
        handler(id) {
          const { server } = manager
          const parsed = parseCssVirtual(id)
          if (parsed?.type === 'rsc') {
            assert(this.environment.name === 'rsc')
            const importer = parsed.id
            if (this.environment.mode === 'dev') {
              const result = collectCss(server.environments.rsc!, importer)
              for (const file of [importer, ...result.visitedFiles]) {
                this.addWatchFile(file)
              }
              const cssHrefs = result.hrefs.map((href) => href.slice(1))
              const deps = assetsURLOfDeps({ css: cssHrefs, js: [] }, manager)
              return generateResourcesCode(
                serializeValueWithRuntime(deps),
                manager,
                { cssLinkPrecedence: rscCssOptions.cssLinkPrecedence },
              )
            } else {
              const key = manager.toRelativeId(importer)
              manager.serverResourcesMetaMap[importer] = { key }
              return `
              import __vite_rsc_assets_manifest__ from "virtual:vite-rsc/assets-manifest";
              ${generateResourcesCode(
                `__vite_rsc_assets_manifest__.serverResources[${JSON.stringify(
                  key,
                )}]`,
                manager,
                { cssLinkPrecedence: rscCssOptions.cssLinkPrecedence },
              )}
            `
            }
          }
        },
      },
    },
    createVirtualPlugin(
      'vite-rsc/remove-duplicate-server-css',
      async function () {
        // Remove duplicate css during dev due to server rendered <link> and client inline <style>
        // https://github.com/remix-run/react-router/blob/166fd940e7d5df9ed005ca68e12de53b1d88324a/packages/react-router/lib/dom-export/hydrated-router.tsx#L245-L274
        assert.equal(this.environment.mode, 'dev')
        function removeFn() {
          document
            .querySelectorAll("link[rel='stylesheet']")
            .forEach((node) => {
              if (
                node instanceof HTMLElement &&
                node.dataset.precedence?.startsWith('vite-rsc/client-reference')
              ) {
                node.remove()
              }
            })
        }
        return `\
"use client"
import React from "react";
export default function RemoveDuplicateServerCss() {
  React.useEffect(() => {
    (${removeFn.toString()})();
  }, []);
  return null;
}
`
      },
    ),
  ]
}

function generateResourcesCode(
  depsCode: string,
  manager: RscPluginManager,
  options: { cssLinkPrecedence?: boolean } = {},
) {
  const usePrecedence = options.cssLinkPrecedence !== false
  const ResourcesFn = (
    React: typeof import('react'),
    deps: ResolvedAssetDeps,
    RemoveDuplicateServerCss: React.FC | undefined,
    precedence: string | undefined,
    getResourceOptionsCallback: () => ResourceOptionsCallback | undefined,
  ) => {
    // `deps` is static for this module, so reuse the element across renders
    // while the nonce stays the same, which it does within a request. React
    // Flight serializes an element it has already written as a short
    // reference, so a component rendered many times doesn't repeat every
    // stylesheet link in the RSC payload.
    let cachedNonce: string | undefined
    let cachedElement: React.ReactNode
    return function Resources() {
      const nonce = getResourceOptionsCallback()?.()?.nonce
      if (!cachedElement || nonce !== cachedNonce) {
        cachedElement = React.createElement(React.Fragment, null, [
          ...deps.css.map((href: string) =>
            React.createElement('link', {
              key: 'css:' + href,
              rel: 'stylesheet',
              crossOrigin: 'anonymous',
              ...(nonce ? { nonce } : {}),
              ...(precedence ? { precedence } : {}),
              href: href,
              'data-rsc-css-href': href,
            }),
          ),
          RemoveDuplicateServerCss &&
            React.createElement(RemoveDuplicateServerCss, {
              key: 'remove-duplicate-css',
            }),
        ])
        cachedNonce = nonce
      }
      return cachedElement
    }
  }

  return `
import __vite_rsc_react__ from "react";
import { getResourceOptionsCallbackInternal as __vite_rsc_get_resource_options_callback__ } from "${resolvePackage(`${PKG_NAME}/core/rsc`)}";

${
  manager.config.command === 'serve'
    ? `import RemoveDuplicateServerCss from "virtual:vite-rsc/remove-duplicate-server-css";`
    : `const RemoveDuplicateServerCss = undefined;`
}

export const Resources = (${ResourcesFn.toString()})(
  __vite_rsc_react__,
  ${depsCode},
  RemoveDuplicateServerCss,
  ${usePrecedence ? `"vite-rsc/importer-resources"` : `undefined`},
  __vite_rsc_get_resource_options_callback__,
);
`
}

export async function transformRscCssExport(options: {
  ast: Awaited<ReturnType<typeof parseAstAsync>>
  code: string
  id?: string
  filter: TransformWrapExportFilter
}): Promise<{ output: MagicString } | undefined> {
  if (hasDirective(options.ast.body, 'use client')) {
    return
  }

  const result = transformWrapExport(options.code, options.ast, {
    runtime: (value, name, meta) =>
      `__vite_rsc_wrap_css__(${value}, ${JSON.stringify(
        meta.defaultExportIdentifierName ?? name,
      )})`,
    filter: options.filter,
    ignoreExportAllDeclaration: true,
  })
  if (result.output.hasChanged()) {
    if (!options.code.includes('__vite_rsc_react__')) {
      result.output.prepend(`import __vite_rsc_react__ from "react";`)
    }
    result.output.append(`
function __vite_rsc_wrap_css__(value, name) {
  if (typeof value !== 'function') return value;

  function __wrapper(props) {
    return __vite_rsc_react__.createElement(
      __vite_rsc_react__.Fragment,
      null,
      import.meta.viteRsc.loadCss(${
        options.id ? JSON.stringify(options.id) : ''
      }),
      __vite_rsc_react__.createElement(value, props),
    );
  }
  Object.defineProperty(__wrapper, "name", { value: name });
  return __wrapper;
}
`)
    return { output: result.output }
  }
}
