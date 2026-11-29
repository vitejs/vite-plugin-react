import fs from 'node:fs'
import path from 'node:path'
import * as esModuleLexer from 'es-module-lexer'
import { createDebug } from 'obug'
import { parseAstAsync, type Plugin } from 'vite'
import { findClosestPkgJsonPath } from 'vitefu'
import { transformCjsToEsm, transformEsmRequire } from '../transforms/cjs'
import { parseIdQuery } from './shared'

const debug = createDebug('vite-rsc:cjs')

export function cjsModuleRunnerPlugin(): Plugin[] {
  const warnedPackages = new Set<string>()

  return [
    {
      name: 'cjs-module-runner-transform',
      apply: 'serve',
      applyToEnvironment: (env) => env.config.dev.moduleRunnerTransform,
      transform: {
        filter: {
          id: /\/node_modules\//,
          code: /\b(require|exports)\b/,
        },
        async handler(code, id) {
          if (
            id.includes('/node_modules/') &&
            !id.startsWith(this.environment.config.cacheDir) &&
            /\b(require|exports)\b/.test(code)
          ) {
            id = parseIdQuery(id).filename
            if (!/\.[cm]?js$/.test(id)) return

            // genuine esm
            let isEsm = id.endsWith('.mjs')
            if (!isEsm && id.endsWith('.js')) {
              const pkgJsonPath = await findClosestPkgJsonPath(path.dirname(id))
              if (pkgJsonPath) {
                const pkgJson = JSON.parse(
                  fs.readFileSync(pkgJsonPath, 'utf-8'),
                ) as { type?: string }
                isEsm = pkgJson.type === 'module'
              }
            }
            // faux esm (e.g. from "module" field)
            if (!isEsm) {
              const [, , , hasModuleSyntax] = esModuleLexer.parse(code)
              isEsm = hasModuleSyntax
            }

            // esm can still call `require()` and rely on bundlers to rewrite it
            if (isEsm) {
              if (!/\brequire\s*\(/.test(code)) return
              const ast = await parseAstAsync(code)
              const result = transformEsmRequire(code, ast)
              if (!result) return
              return {
                code: result.output.toString(),
                map: result.output.generateMap({ hires: 'boundary' }),
              }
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
          }
        },
      },
    },
  ]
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
