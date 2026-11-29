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
// Unwrap .default for modules
// 1. if it was transformed by this plugin (marked with __cjs_module_runner_transform)
// 2. if all named exports point to .default properties (common CJS pattern)
//    this is particularly important for Node built-in modules consumptions;
//    where the built-in modules are not transformed by this plugin but still follow the CJS export pattern
//    see [getESMFacade](https://github.com/nodejs/node/blob/f200685d9930404d610a52d9e06513bf0a821ed4/lib/internal/bootstrap/realm.js#L347-L360)
//
// This ensures we don't incorrectly unwrap .default on genuine ESM modules
function __cjs_interop__(m: any) {
  return m.__cjs_module_runner_transform ||
    ('default' in m &&
      Object.keys(m).every((k) => k === 'default' || m[k] === m.default[k]))
    ? m.default
    : m
}

const CJS_INTEROP_HELPER = __cjs_interop__.toString().replace(/\n\s*/g, '')

export function transformCjsToEsm(
  code: string,
  viteAst: ESTree.Program,
  options: { id: string },
): { output: MagicString } {
  const output = new MagicString(code)
  const hoistedCodes = transformRequireToImport(code, viteAst, output)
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

// ESM dependencies sometimes call `require()` and rely on a bundler to rewrite it
// (e.g. `@clerk/nextjs` ESM build calls `require("server-only")`).
// The module runner evaluates non-optimized dependencies as they are,
// so lower such `require()` calls in the same way as CJS dependencies.
// Unlike CJS dependencies, these modules loaded fine before as long as `require()` didn't run,
// so a hoisted `require()` keeps a load error until it's called
// and a non top-level `require()` with a non-literal argument is left as is.
export function transformEsmRequire(
  code: string,
  viteAst: ESTree.Program,
): { output: MagicString } | undefined {
  const output = new MagicString(code)
  const hoistedCodes = transformRequireToImport(code, viteAst, output, {
    esm: true,
  })
  if (!output.hasChanged()) return
  // keep hashbang and directive prologue (e.g. "use client") at the top
  const ast = viteAst as unknown as Program
  let insertPos = 0
  for (const node of ast.body) {
    if (node.type === 'ExpressionStatement' && 'directive' in node) {
      insertPos = (node as any).end
    } else {
      break
    }
  }
  if (insertPos === 0 && code.startsWith('#!')) {
    const newline = code.indexOf('\n')
    insertPos = newline === -1 ? code.length : newline + 1
  }
  const prefix = insertPos > 0 && code[insertPos - 1] !== '\n' ? '\n' : ''
  output.appendLeft(
    insertPos,
    prefix + `${CJS_INTEROP_HELPER}\n` + hoistedCodes.join(''),
  )
  return { output }
}

// rewrite `require(...)` calls into `await import(...)`.
// top-level calls are rewritten in place and non top-level calls are returned as hoisted code.
function transformRequireToImport(
  code: string,
  viteAst: ESTree.Program,
  output: MagicString,
  options?: { esm?: boolean },
): string[] {
  const ast = viteAst as unknown as Program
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
            parent.type === 'StaticBlock' ||
            (parent.type as string) === 'AccessorProperty'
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
        } else if (options?.esm) {
          // hoist only a static specifier since the argument can reference local variables
          const arg = node.arguments[0]!
          const isStatic =
            (arg.type === 'Literal' && typeof arg.value === 'string') ||
            (arg.type === 'TemplateLiteral' && arg.expressions.length === 0)
          if (!isStatic) return
          // keep a load error until `require()` is called,
          // so that `try/catch` or an unreached `require()` keeps working
          const hoisted = `__cjs_to_esm_hoist_${hoistIndex}`
          const importee = code.slice(arg.start, arg.end)
          hoistedCodes.push(
            `const ${hoisted} = await import(${importee}).then((m) => () => __cjs_interop__(m), (e) => () => { throw e });\n`,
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
  return hoistedCodes
}
