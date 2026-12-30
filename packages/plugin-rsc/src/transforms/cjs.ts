import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { Program, Node } from 'estree'
import { walk } from 'estree-walker'
import MagicString from 'magic-string'
import type { ESTree } from 'vite'
import { buildScopeTree } from './scope'

// TODO:
// replacing require("xxx") into import("xxx") affects Vite's resolution.

// Runtime helper that returns what require() gives when require() is
// transformed to import(). Each case returns early:
// 1. A 'module.exports' export: return it, as Node's require(esm) and
//    Rolldown do. Since Node 23, Node's namespace of CJS that this plugin
//    doesn't transform has this key too.
//    https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require
// 2. CJS transformed by this plugin (marked with __cjs_module_runner_transform):
//    return its module.exports.
// 3. All named exports point to .default properties, which is how Node exposes
//    CJS that this plugin doesn't transform, such as built-in modules
//    (see [getESMFacade](https://github.com/nodejs/node/blob/f200685d9930404d610a52d9e06513bf0a821ed4/lib/internal/bootstrap/realm.js#L347-L360)):
//    return .default. This also unwraps ESM with only a default export. A
//    nullish .default with named exports is genuine ESM, not CJS.
// 4. A genuine ES module with a default export and no `__esModule` export:
//    like Node's require(esm), return a view of the namespace with
//    `__esModule: true`, so Babel's `_interopRequireDefault` returns it as is
//    and `.default` is the default export, instead of wrapping it in
//    `{ default: namespace }`. Each namespace gets one view, so all callers
//    see the same object. A namespace that is still evaluating in a cycle is
//    returned as is, because a view made then would miss exports defined
//    later. Node rejects such cycles with ERR_REQUIRE_CYCLE_MODULE.
//    https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require
//    Rolldown's build adds `__esModule: true` to any ES module it converts:
//    https://github.com/rolldown/rolldown/blob/7354b4bba167939c29b9c33dbe926d86f9875b78/crates/rolldown/src/runtime/runtime-base.js#L256-L259
// Otherwise, return the namespace as is.
//
// The function body has no comments because its source is inlined with
// newlines removed.
function __cjs_interop__(m: any) {
  if ('module.exports' in m) {
    return m['module.exports']
  }
  if (m.__cjs_module_runner_transform) {
    return m.default
  }
  if (
    'default' in m &&
    Object.keys(m).every(
      (k) => k === 'default' || (m.default != null && m[k] === m.default[k]),
    )
  ) {
    return m.default
  }
  if ('default' in m && !('__esModule' in m) && Object.isSealed(m)) {
    const views = ((globalThis as any).__vite_rsc_cjs_require_esm__ ??=
      new WeakMap())
    if (!views.has(m)) {
      views.set(
        m,
        Object.seal(
          Object.create(null, {
            ...Object.getOwnPropertyDescriptors(m),
            __esModule: { value: true, enumerable: true },
          }),
        ),
      )
    }
    return views.get(m)
  }
  return m
}

const CJS_INTEROP_HELPER = __cjs_interop__.toString().replace(/\n\s*/g, '')

// `esm: true` lowers `require()` in an ESM dependency (e.g. `@clerk/nextjs` calls `require("server-only")`)
// without the CJS wrapper. Such a module loaded fine as long as `require()` didn't run,
// so a hoisted `require()` keeps a load error until it's called and only a static specifier is hoisted.
export function transformCjsToEsm(
  code: string,
  viteAst: ESTree.Program,
  options: { id: string; esm?: boolean },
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
          // class fields and static blocks don't allow `await` either
          if (
            parent.type === 'FunctionExpression' ||
            parent.type === 'FunctionDeclaration' ||
            parent.type === 'ArrowFunctionExpression' ||
            parent.type === 'PropertyDefinition' ||
            parent.type === 'StaticBlock'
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
        } else if (options.esm) {
          const arg = node.arguments[0]!
          if (
            !(arg.type === 'Literal' && typeof arg.value === 'string') &&
            !(arg.type === 'TemplateLiteral' && arg.expressions.length === 0)
          ) {
            return
          }
          const hoisted = `__cjs_to_esm_hoist_${hoistIndex}`
          hoistedCodes.push(
            `const ${hoisted} = await import(${code.slice(arg.start, arg.end)}).then((m) => () => __cjs_interop__(m), (e) => () => { throw e });\n`,
          )
          output.update(node.start, node.end, `${hoisted}()`)
          hoistIndex++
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
  if (options.esm) {
    if (!output.hasChanged()) return { output }
    // insert after hashbang and directive prologue (e.g. "use client")
    const first = ast.body.find((node) => !('directive' in node))
    output.appendLeft(
      first ? first.start : code.length,
      `${CJS_INTEROP_HELPER}\n` + hoistedCodes.join(''),
    )
    return { output }
  }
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
