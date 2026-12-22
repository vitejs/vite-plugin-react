import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { Program, Node } from 'estree'
import { walk } from 'estree-walker'
import MagicString from 'magic-string'
import type { ESTree } from 'vite'
import { buildScopeTree } from './scope'

// TODO:
// replacing require("xxx") into import("xxx") affects Vite's resolution.

// Runtime helper to handle CJS/ESM interop when transforming require() to import()
// 1. CJS transformed by this plugin (marked with __cjs_module_runner_transform):
//    return its module.exports.
// 2. .default is a CJS module.exports and all named exports point to its
//    properties: return module.exports. This covers Node built-in modules and
//    external CJS, which are not transformed by this plugin
//    (see [getESMFacade](https://github.com/nodejs/node/blob/f200685d9930404d610a52d9e06513bf0a821ed4/lib/internal/bootstrap/realm.js#L347-L360)),
//    ESM wrappers over CJS, and ESM with only a default export.
// 3. Any other namespace with a default export: like Node's require(esm), add
//    `__esModule: true`, so Babel's `_interopRequireDefault` returns it as is
//    and `.default` is the default export, instead of wrapping it in
//    `{ default: namespace }`. This applies to ESM from the module runner and
//    to externalized ESM loaded by Node. For an external CJS namespace that
//    case 2 misses (since Node 23 it has an extra 'module.exports' key),
//    `.default` is module.exports, the same value Babel's wrapping gives.
//    Once evaluated (sealed), the namespace gets a view shared by all callers.
//    https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require
// Otherwise, return the namespace as is.
//
// The function body has no comments because its source is inlined with
// newlines removed.
function __cjs_interop__(m: any) {
  if (m.__cjs_module_runner_transform) {
    return m.default
  }
  if (
    'default' in m &&
    Object.keys(m).every((k) => k === 'default' || m[k] === m.default[k])
  ) {
    return m.default
  }
  if ('default' in m && !('__esModule' in m)) {
    const views = ((globalThis as any).__vite_rsc_cjs_require_esm__ ??=
      new WeakMap())
    if (!views.has(m)) {
      views.set(
        m,
        Object.isSealed(m)
          ? Object.seal(
              Object.create(null, {
                ...Object.getOwnPropertyDescriptors(m),
                __esModule: { value: true, enumerable: true },
              }),
            )
          : m,
      )
    }
    return views.get(m)
  }
  return m
}

const CJS_INTEROP_HELPER = __cjs_interop__.toString().replace(/\n\s*/g, '')

export function transformCjsToEsm(
  code: string,
  viteAst: ESTree.Program,
  options: { id: string },
): { output: MagicString } {
  const ast = viteAst as unknown as Program
  const output = new MagicString(code)
  const scopeTree = buildScopeTree(ast)

  const parentNodes: Node[] = []
  const hoistedCodes: string[] = []
  let hoistIndex = 0

  walk(ast, {
    enter(node) {
      parentNodes.push(node)
      if (
        node.type === 'CallExpression' &&
        node.callee.type === 'Identifier' &&
        node.callee.name === 'require' &&
        node.arguments.length === 1
      ) {
        let isTopLevel = true
        for (const parent of parentNodes) {
          if (
            parent.type === 'FunctionExpression' ||
            parent.type === 'FunctionDeclaration' ||
            parent.type === 'ArrowFunctionExpression'
          ) {
            isTopLevel = false
          }
          // skip locally declared `require`
          const scope = scopeTree.nodeScope.get(parent)
          if (scope?.declarations.has('require')) {
            return
          }
        }

        if (isTopLevel) {
          // top-level scope `require` to dynamic import with interop
          // (this allows handling react development/production re-export within top-level if branch)
          output.update(
            node.start,
            node.callee.end,
            '(__cjs_interop__(await import',
          )
          output.appendRight(node.end, '))')
        } else {
          // hoist non top-level `require` to top-level
          const hoisted = `__cjs_to_esm_hoist_${hoistIndex}`
          const importee = code.slice(
            node.arguments[0]!.start,
            node.arguments[0]!.end,
          )
          hoistedCodes.push(
            `const ${hoisted} = __cjs_interop__(await import(${importee}));\n`,
          )
          output.update(node.start, node.end, hoisted)
          hoistIndex++
        }
      }
    },
    leave() {
      parentNodes.pop()!
    },
  })
  // TODO: prepend after shebang
  for (const hoisted of hoistedCodes.reverse()) {
    output.prepend(hoisted)
  }
  if (output.hasChanged()) {
    output.prepend(`${CJS_INTEROP_HELPER}\n`)
  }
  // https://nodejs.org/docs/v22.19.0/api/modules.html#exports-shortcut
  output.prepend(`let exports = {}; const module = { exports };\n`)

  // https://nodejs.org/docs/v22.19.0/api/modules.html#the-module-scope
  // https://github.com/vitest-dev/vitest/blob/965cefc19722a6c899cd1d3decb3cc33e72af696/packages/vite-node/src/client.ts#L548-L554
  const __filename = fileURLToPath(pathToFileURL(options.id).href)
  const __dirname = path.dirname(__filename)
  output.prepend(
    `let __filename = ${JSON.stringify(__filename)}; let __dirname = ${JSON.stringify(__dirname)};\n`,
  )

  // TODO: can we use cjs-module-lexer to properly define named exports?
  // for re-exports, we need to eagerly transform dependencies though.
  // https://github.com/nodejs/node/blob/f3adc11e37b8bfaaa026ea85c1cf22e3a0e29ae9/lib/internal/modules/esm/translators.js#L382-L409
  output.append(`
;__vite_ssr_exportAll__(module.exports);
export default module.exports;
export const __cjs_module_runner_transform = true;
`)

  return { output }
}
