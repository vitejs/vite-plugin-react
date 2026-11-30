import type MagicString from 'magic-string'
import type { ESTree } from 'vite'
import { transformHoistInlineDirective } from './hoist'
import { transformModuleExportEffect } from './module-export-effect'
import { hasDirective } from './utils'

export type TransformServerActionServerOptions = {
  runtime: (value: string, name: string) => string
  rejectNonAsyncFunction?: boolean
  encode?: (value: string, name: string) => string
  decode?: (value: string, name: string) => string
}

export type TransformServerActionServerResult =
  | {
      exportNames: string[]
      output: MagicString
      referenceNames: string[]
    }
  | {
      output: MagicString
      names: string[]
      referenceNames: string[]
    }

export function transformServerActionServer(
  input: string,
  ast: ESTree.Program,
  options: TransformServerActionServerOptions,
): TransformServerActionServerResult {
  // TODO: unify (generalize transformHoistInlineDirective to support top-level directive cases)
  if (hasDirective(ast.body, 'use server')) {
    const result = transformModuleExportEffect(input, ast, {
      rejectNonAsyncFunction: options.rejectNonAsyncFunction,
      generate: ({ binding, exportName }) =>
        options.runtime(binding, exportName),
    })
    return { ...result, exportNames: result.referenceNames }
  }
  // Register inline functions once at module initialization, like the
  // module-level path above, rather than each time their source site runs.
  const result = transformHoistInlineDirective(input, ast, {
    ...options,
    directive: 'use server',
    runtimeMode: 'effect',
  })
  return { ...result, referenceNames: result.names }
}
