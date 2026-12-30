import fs from 'node:fs'
import path from 'node:path'
import * as esModuleLexer from 'es-module-lexer'
import MagicString from 'magic-string'
import { createDebug } from 'obug'
import {
  createFilter,
  parseAstAsync,
  type Plugin,
  type ResolvedConfig,
} from 'vite'
import { findClosestPkgJsonPath } from 'vitefu'
import { CJS_DEFAULT_EXPORT, transformCjsToEsm } from '../transforms/cjs'
import { parseIdQuery } from './shared'

const debug = createDebug('vite-rsc:cjs')

export function cjsModuleRunnerPlugin(): Plugin[] {
  const warnedPackages = new Set<string>()
  const defaultImportTargets = new Set<string>()

  return [
    {
      // As in esbuild and Rolldown, a default import of CJS marked with `__esModule`
      // reads `module.exports.default` in a Babel-mode ES module: `.js`, `.jsx`, `.ts`
      // or `.tsx` outside a `"type": "module"` package.
      name: 'cjs-module-runner-default-import',
      apply: 'serve',
      applyToEnvironment: (env) => env.config.dev.moduleRunnerTransform,
      transform: {
        filter: { id: /\.[jt]sx?($|\?)/, code: /\bimport\b/ },
        async handler(code, id) {
          if (await isTypeModule(parseIdQuery(id).filename)) return
          const { cacheDir, resolve } = this.environment.config
          const output = new MagicString(code)
          for (const node of (await parseAstAsync(code)).body) {
            if (node.type !== 'ImportDeclaration') continue
            const specs = node.specifiers.filter(
              (s) =>
                s.type === 'ImportDefaultSpecifier' ||
                (s.type === 'ImportSpecifier' &&
                  s.imported.type === 'Identifier' &&
                  s.imported.name === 'default'),
            )
            const source = node.source.value as string
            if (
              !specs.length ||
              !(
                source[0] === '.' ||
                source[0] === '/' ||
                isInlined(source, resolve)
              )
            ) {
              continue
            }
            const resolved = await this.resolve(source, id)
            const target = resolved && parseIdQuery(resolved.id).filename
            if (!target || !(await isTransformedCjs(target, cacheDir))) continue
            defaultImportTargets.add(target)
            for (const spec of specs) {
              if (spec.type === 'ImportSpecifier') {
                output.update(
                  spec.imported.start,
                  spec.imported.end,
                  '__cjs_default',
                )
              } else {
                output.update(
                  spec.start,
                  spec.end,
                  `__cjs_default_unused_${spec.start}`,
                )
                output.appendLeft(
                  node.end,
                  `;import { __cjs_default as ${spec.local.name} } from ${JSON.stringify(source)};`,
                )
              }
            }
          }
          if (output.hasChanged()) {
            return {
              code: output.toString(),
              map: output.generateMap({ hires: 'boundary' }),
            }
          }
        },
      },
      // re-transform importers when the target is edited into ESM
      async hotUpdate({ file, modules }) {
        if (
          !defaultImportTargets.has(file) ||
          (await isTransformedCjs(file, this.environment.config.cacheDir))
        ) {
          return
        }
        for (const mod of modules) {
          for (const importer of mod.importers) {
            // as in Vite, an importer that accepts the target keeps its module
            if (!importer.acceptedHmrDeps.has(mod)) {
              this.environment.moduleGraph.invalidateModule(importer)
            }
          }
        }
      },
    },
    {
      name: 'cjs-module-runner-transform',
      apply: 'serve',
      applyToEnvironment: (env) => env.config.dev.moduleRunnerTransform,
      transform: {
        filter: { id: /\/node_modules\// },
        async handler(code, id) {
          id = parseIdQuery(id).filename
          const { cacheDir } = this.environment.config
          if (!(await isTransformedCjs(id, cacheDir, code))) {
            // the file on disk is CJS, but this module is ESM: an earlier plugin turned it
            // into ESM, or a query such as `?raw` made a new module from it
            if (await isTransformedCjs(id, cacheDir)) {
              return { code: `${code}\n;${CJS_DEFAULT_EXPORT}`, map: null }
            }
            return
          }

          // warning once per package
          const packageKey = extractPackageKey(id)
          if (!warnedPackages.has(packageKey)) {
            debug(
              `non-optimized CJS dependency in '${this.environment.name}' environment: ${id}`,
            )
            warnedPackages.add(packageKey)
          }

          const ast = await parseAstAsync(code)
          const result = transformCjsToEsm(code, ast, { id })
          const output = result.output
          return {
            code: output.toString(),
            map: output.generateMap({ hires: 'boundary' }),
          }
        },
      },
    },
  ]
}

// whether the CJS transform wraps the file (`code` defaults to the file on disk)
async function isTransformedCjs(
  id: string,
  cacheDir: string,
  code?: string,
): Promise<boolean> {
  if (
    !id.includes('/node_modules/') ||
    id.startsWith(cacheDir) ||
    !/\.c?js$/.test(id)
  ) {
    return false
  }
  code ??= fs.readFileSync(id, 'utf-8')
  if (!/\b(require|exports)\b/.test(code)) return false
  // skip genuine esm
  if (id.endsWith('.js') && (await isTypeModule(id))) return false
  // skip faux esm (e.g. from "module" field)
  const [, , , hasModuleSyntax] = esModuleLexer.parse(code)
  return !hasModuleSyntax
}

async function isTypeModule(file: string): Promise<boolean> {
  const pkgJsonPath = await findClosestPkgJsonPath(path.dirname(file))
  return (
    !!pkgJsonPath &&
    JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8')).type === 'module'
  )
}

// whether the module runner inlines a bare import instead of externalizing it
function isInlined(
  source: string,
  { builtins, external, noExternal }: ResolvedConfig['resolve'],
): boolean {
  const pkgName = source
    .split('/')
    .slice(0, source[0] === '@' ? 2 : 1)
    .join('/')
  if (
    builtins.some((b) =>
      typeof b === 'string' ? b === source : b.test(source),
    )
  ) {
    return false
  }
  if (
    external !== true &&
    (external.includes(source) || external.includes(pkgName))
  ) {
    return false
  }
  return (
    noExternal === true ||
    !createFilter(undefined, noExternal, { resolve: false })(pkgName)
  )
}

function extractPackageKey(id: string): string {
  // .../.yarn/cache/abc/... => abc
  const yarnMatch = id.match(/\/.yarn\/cache\/([^/]+)/)
  if (yarnMatch) {
    return yarnMatch[1]!
  }
  // .../node_modules/@x/y/... => @x/y
  // .../node_modules/x/... => x
  if (id.includes('/node_modules')) {
    id = id.split('/node_modules/').at(-1)!
    let [x, y] = id.split('/')
    if (x!.startsWith('@')) {
      return `${x}/${y}`
    }
    return x!
  }
  return id
}
