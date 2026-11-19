import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { exactRegex } from '@rolldown/pluginutils'
import {
  type JscTarget,
  type ParserConfig,
  type ReactConfig,
  type Options as SWCOptions,
  transform,
} from '@swc/core'
import {
  addRefreshWrapper,
  getPreambleCode,
  runtimePublicPath,
  silenceUseClientWarning,
  virtualPreamblePlugin,
} from '@vitejs/react-common'
import { createFilter, type Plugin } from 'vite'
import * as vite from 'vite'

const resolve = createRequire(import.meta.url).resolve

type Options = {
  /**
   * Control where the JSX factory is imported from.
   * @default "react"
   */
  jsxImportSource?: string
  /**
   * Enable the React Compiler.
   * @default false
   */
  compiler?: boolean
  /**
   * Enable TypeScript decorators. Requires experimentalDecorators in tsconfig.
   * @default false
   */
  tsDecorators?: boolean
  /**
   * Use SWC plugins. Enable SWC at build time.
   * @default undefined
   */
  plugins?: [string, Record<string, any>][]
  /**
   * Set the target for SWC in dev. This can avoid to down-transpile private class method for example.
   * For production target, see https://vite.dev/config/build-options.html#build-target
   * @default "es2020"
   */
  devTarget?: JscTarget
  /**
   * A [picomatch pattern](https://github.com/micromatch/picomatch#globbing-features), or array of patterns,
   * which specifies the files the plugin should transform. When omitted, every file is a candidate.
   * Files must still be supported by SWC (see `parserConfig`) to be transformed.
   * @example include: /\.(jsx|tsx)$/
   */
  include?: string | RegExp | Array<string | RegExp>
  /**
   * A [picomatch pattern](https://github.com/micromatch/picomatch#globbing-features), or array of patterns,
   * which specifies the files to be ignored by the plugin.
   * Can be used to exclude JSX/TSX files that run in a worker or are not React files.
   * @example exclude: [/\/pdf\//, /\.solid\.tsx$/]
   */
  exclude?: string | RegExp | Array<string | RegExp>
  /**
   * Override the default include list (.ts, .tsx, .mts, .jsx, .mdx).
   * This requires to redefine the config for any file you want to be included.
   * If you want to trigger fast refresh on compiled JS, use `jsx: true`.
   * Exclusion of node_modules should be handled by the function if needed.
   */
  parserConfig?: (id: string) => ParserConfig | undefined
  /**
   * React Fast Refresh runtime URL prefix.
   * Useful in a module federation context to enable HMR by specifying
   * the host application URL in a Vite config of a remote application.
   * @example
   * reactRefreshHost: 'http://localhost:3000'
   */
  reactRefreshHost?: string
  /**
   * The future of Vite is with OXC, and from the beginning this was a design choice
   * to not exposed too many specialties from SWC so that Vite React users can move to
   * another transformer later.
   * Also debugging why some specific version of decorators with some other unstable/legacy
   * feature doesn't work is not fun, so we won't provide support for it, hence the name `useAtYourOwnRisk`
   */
  useAtYourOwnRisk_mutateSwcOptions?: (options: SWCOptions) => void

  /**
   * If set, disables the recommendation to use `@vitejs/plugin-react`
   */
  disableOxcRecommendation?: boolean
}

const usingRolldown = 'rolldownVersion' in vite

const react = (_options?: Options): Plugin[] => {
  let hmrDisabled = true
  let isBundledDev = false
  let viteCacheRoot: string | undefined
  let filter = createFilter(_options?.include, _options?.exclude)
  const options = {
    jsxImportSource: _options?.jsxImportSource ?? 'react',
    tsDecorators: _options?.tsDecorators,
    compiler: _options?.compiler,
    plugins: _options?.plugins
      ? _options?.plugins.map((el): typeof el => [resolve(el[0]), el[1]])
      : undefined,
    devTarget: _options?.devTarget ?? 'es2020',
    parserConfig: _options?.parserConfig,
    include: _options?.include,
    exclude: _options?.exclude,
    reactRefreshHost: _options?.reactRefreshHost,
    useAtYourOwnRisk_mutateSwcOptions:
      _options?.useAtYourOwnRisk_mutateSwcOptions,
    disableOxcRecommendation: _options?.disableOxcRecommendation,
  }

  return [
    {
      name: 'vite:react-swc:resolve-runtime',
      apply: 'serve',
      enforce: 'pre', // Run before Vite default resolve to avoid syscalls
      buildStart() {
        // `/@react-refresh` is not a file and has no `\0` prefix, so
        // `server.fs.strict: 'extended'` denies it unless it is registered.
        if (this.environment?.mode === 'dev') {
          this.environment.addSafeModule?.(runtimePublicPath)
        }
      },
      resolveId: {
        filter: { id: exactRegex(runtimePublicPath) },
        handler: (id) => (id === runtimePublicPath ? id : undefined),
      },
      load: {
        filter: { id: exactRegex(runtimePublicPath) },
        handler: (id) =>
          id === runtimePublicPath
            ? readFileSync(
                // oxlint-disable-next-line n/no-unsupported-features/node-builtins -- import.meta.dirname is stable in the newer versions and the API has not changed
                join(import.meta.dirname, 'refresh-runtime.js'),
                'utf-8',
              ).replace(
                /__README_URL__/g,
                'https://github.com/vitejs/vite-plugin-react/tree/main/packages/plugin-react-swc',
              )
            : undefined,
      },
    },
    {
      name: 'vite:react-swc:refresh-bundled-dev',
      apply: 'serve',
      enforce: 'pre',
      transformIndexHtml: {
        handler() {
          if (!hmrDisabled && isBundledDev) {
            return [
              {
                tag: 'script',
                attrs: { type: 'module' },
                // In bundled dev mode, the src does not go through the middlewares
                // so we don't need to append the base
                children: getPreambleCode('/'),
              },
            ]
          }
        },
        // In unbundled mode, Vite transforms any requests.
        // But in full bundled mode, Vite only transforms / bundles the scripts injected in `order: 'pre'`.
        order: 'pre',
      },
    },
    {
      name: 'vite:react-swc',
      apply: 'serve',
      config: () => {
        if (usingRolldown) {
          return {
            oxc: false,
            optimizeDeps: {
              include: [`${options.jsxImportSource}/jsx-dev-runtime`],
              rolldownOptions: {
                transform: { jsx: { runtime: 'automatic' } },
              },
            },
          }
        } else {
          return {
            esbuild: false,
            optimizeDeps: {
              include: [`${options.jsxImportSource}/jsx-dev-runtime`],
              esbuildOptions: { jsx: 'automatic' },
            },
          }
        }
      },
      configResolved(config) {
        viteCacheRoot = config.cacheDir
        filter = createFilter(options.include, options.exclude, {
          resolve: config.root,
        })
        hmrDisabled = config.server.hmr === false
        isBundledDev = !!config.experimental.bundledDev
        const mdxIndex = config.plugins.findIndex(
          (p) => p.name === '@mdx-js/rollup',
        )
        if (
          mdxIndex !== -1 &&
          mdxIndex >
            config.plugins.findIndex((p) => p.name === 'vite:react-swc')
        ) {
          throw new Error(
            '[vite:react-swc] The MDX plugin should be placed before this plugin',
          )
        }

        if (
          usingRolldown &&
          !options.plugins &&
          !options.useAtYourOwnRisk_mutateSwcOptions &&
          !options.disableOxcRecommendation
        ) {
          config.logger.warn(
            '[vite:react-swc] We recommend switching to `@vitejs/plugin-react` for improved performance as no swc plugins are used. More information at https://vite.dev/rolldown',
          )
        }
      },
      transformIndexHtml: (_, config) => {
        if (!hmrDisabled && !isBundledDev) {
          return [
            {
              tag: 'script',
              attrs: { type: 'module' },
              children: getPreambleCode(config.server!.config.base),
            },
          ]
        }
      },
      async transform(code, id, transformOptions) {
        const file = id.split('?')[0]
        if (!filter(file)) return
        const refresh = !transformOptions?.ssr && !hmrDisabled

        const result = await transformWithOptions(
          file,
          code,
          options.devTarget,
          options,
          viteCacheRoot,
          {
            refresh,
            development: true,
            runtime: 'automatic',
            importSource: options.jsxImportSource,
          },
        )
        if (!result) return
        if (!refresh || !result.jsx) return result.output

        const newCode = addRefreshWrapper(
          result.output.code,
          '@vitejs/plugin-react-swc',
          id,
          options.reactRefreshHost,
        )
        return { code: newCode ?? result.output.code, map: result.output.map }
      },
    },
    options.plugins ||
    options.useAtYourOwnRisk_mutateSwcOptions ||
    options.compiler
      ? {
          name: 'vite:react-swc',
          apply: 'build',
          enforce: 'pre', // Run before esbuild/oxc
          config: (userConfig) => ({
            build: silenceUseClientWarning(userConfig),
          }),
          configResolved(config) {
            viteCacheRoot = config.cacheDir
            filter = createFilter(options.include, options.exclude, {
              resolve: config.root,
            })
          },
          async transform(code, _id) {
            const file = _id.split('?')[0]
            if (!filter(file)) return
            const result = await transformWithOptions(
              file,
              code,
              'esnext',
              options,
              viteCacheRoot,
              {
                runtime: 'automatic',
                importSource: options.jsxImportSource,
              },
            )
            return result?.output
          },
        }
      : {
          name: 'vite:react-swc',
          apply: 'build',
          config: (userConfig) => {
            if (usingRolldown) {
              return {
                build: silenceUseClientWarning(userConfig),
                oxc: {
                  jsx: {
                    runtime: 'automatic',
                    importSource: options.jsxImportSource,
                  },
                },
              }
            } else {
              return {
                build: silenceUseClientWarning(userConfig),
                esbuild: {
                  jsx: 'automatic',
                  jsxImportSource: options.jsxImportSource,
                  tsconfigRaw: {
                    compilerOptions: { useDefineForClassFields: true },
                  },
                },
              }
            }
          },
          configResolved(config) {
            viteCacheRoot = config.cacheDir
          },
        },
    virtualPreamblePlugin({
      name: '@vitejs/plugin-react-swc/preamble',
      isEnabled: () => !hmrDisabled && !isBundledDev,
    }),
  ]
}

const transformWithOptions = async (
  id: string,
  code: string,
  target: JscTarget,
  options: Options,
  viteCacheRoot: string | undefined,
  reactConfig: ReactConfig,
) => {
  const decorators = options?.tsDecorators ?? false
  const parser: ParserConfig | undefined = options.parserConfig
    ? options.parserConfig(id)
    : id.endsWith('.tsx')
      ? { syntax: 'typescript', tsx: true, decorators }
      : id.endsWith('.ts') || id.endsWith('.mts')
        ? { syntax: 'typescript', tsx: false, decorators }
        : id.endsWith('.jsx')
          ? { syntax: 'ecmascript', jsx: true }
          : id.endsWith('.mdx')
            ? // JSX is required to trigger fast refresh transformations, even if MDX already transforms it
              { syntax: 'ecmascript', jsx: true }
            : undefined
  if (!parser) return

  try {
    const swcOptions: SWCOptions = {
      filename: id,
      swcrc: false,
      configFile: false,
      sourceMaps: true,
      jsc: {
        target,
        parser,
        experimental: {
          plugins: options.plugins,
          cacheRoot: join(viteCacheRoot ?? 'node_modules/.vite', '.swc'),
        },
        transform: {
          useDefineForClassFields: true,
          react: reactConfig,
          reactCompiler: options.compiler,
        },
      },
    }
    if (options.useAtYourOwnRisk_mutateSwcOptions) {
      options.useAtYourOwnRisk_mutateSwcOptions(swcOptions)
    }
    const output = await transform(code, swcOptions)
    return {
      output,
      jsx:
        (parser.syntax === 'typescript' && parser.tsx) ||
        (parser.syntax === 'ecmascript' && parser.jsx),
    }
  } catch (e: any) {
    const message: string = e.message
    const fileStartIndex = message.indexOf('╭─[')
    if (fileStartIndex !== -1) {
      const match = message.slice(fileStartIndex).match(/:(\d+):(\d+)\]/)
      if (match) {
        e.line = match[1]
        e.column = match[2]
      }
    }
    throw e
  }
}

export default react

// Compat for require
function pluginForCjs(this: unknown, options: Options): Plugin[] {
  return react.call(this, options)
}
Object.assign(pluginForCjs, {
  default: pluginForCjs,
})
export { pluginForCjs as 'module.exports' }
