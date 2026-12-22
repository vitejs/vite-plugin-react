import { exactRegex } from '@rolldown/pluginutils'
import * as esModuleLexer from 'es-module-lexer'
import type { Program } from 'estree'
import { walk } from 'estree-walker'
import { parseAstAsync, type Plugin } from 'vite'
import type { RscPluginManager } from '../plugin'

// During scan build, we strip all code but imports to
// traverse module graph faster and just discover client/server references.
export function scanBuildStripPlugin({
  manager,
}: {
  manager: RscPluginManager
}): Plugin {
  return {
    name: 'rsc:scan-strip',
    apply: 'build',
    enforce: 'post',
    options(options) {
      // Modules kept for their dynamic imports can reference exports that
      // scan-strip removed from their static dependencies. Scan output is discarded.
      if (manager.isScanBuild) return { ...options, shimMissingExports: true }
    },
    onLog(_level, log) {
      if (manager.isScanBuild && log.code === 'SHIMMED_EXPORT') return false
    },
    transform: {
      filter: {
        id: { exclude: exactRegex('\0rolldown/runtime.js') },
      },
      async handler(code, _id, _options) {
        if (!manager.isScanBuild) return
        const output = await transformScanBuildStrip(code)
        if (output !== code) return { code: output, map: { mappings: '' } }
      },
    },
  }
}

// https://github.com/vitejs/vite/blob/86d2e8be50be535494734f9f5f5236c61626b308/packages/vite/src/node/plugins/importMetaGlob.ts#L113
const importGlobRE = /\bimport\.meta\.glob(?:<\w+>)?\s*\(/g

export async function transformScanBuildStrip(code: string): Promise<string> {
  const [imports] = esModuleLexer.parse(code)
  // A literal import() can be unreachable after the bundler replaces a
  // build-time define. Hoisting it into a static import forces resolution.
  if (imports.some((e) => e.type === 'dynamic' && e.specifier && !e.glob)) {
    return code
  }
  let output = imports
    // skip template literal globs, e.g. import(`./${x}.js`) as "./*.js",
    // which are not resolvable module ids
    .map(
      (e) =>
        e.specifier &&
        !(e.type === 'dynamic' && e.glob) &&
        `import ${JSON.stringify(e.specifier)};\n`,
    )
    .filter(Boolean)
    .join('')

  // preserve import.meta.glob for rolldown-vite
  // https://github.com/vitejs/rolldown-vite/issues/373
  if (importGlobRE.test(code)) {
    const viteAst = await parseAstAsync(code)
    const ast = viteAst as unknown as Program
    walk(ast, {
      enter(node) {
        if (
          node.type === 'CallExpression' &&
          node.callee.type === 'MemberExpression' &&
          node.callee.object.type === 'MetaProperty' &&
          node.callee.object.meta.type === 'Identifier' &&
          node.callee.object.meta.name === 'import' &&
          node.callee.object.property.type === 'Identifier' &&
          node.callee.object.property.name === 'meta' &&
          node.callee.property.type === 'Identifier' &&
          node.callee.property.name === 'glob'
        ) {
          const importMetaGlob = code.slice(node.start, node.end)
          output += `console.log(${importMetaGlob});\n`
        }
      },
    })
    output += ''
  }

  return output
}
