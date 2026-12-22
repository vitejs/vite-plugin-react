import type { ExportAllDeclaration, Program } from 'estree'
import MagicString from 'magic-string'
import type { ESTree } from 'vite'
import { extractNames } from './utils'

export interface TransformExpandExportAllContext {
  resolve: (source: string, importer: string) => Promise<string | undefined>
  load: (id: string) => Promise<ESTree.Program>
}

type EstreeTransformExpandExportAllContext = {
  resolve: TransformExpandExportAllContext['resolve']
  load: (id: string) => Promise<Program>
}

export interface TransformExpandExportAllOptions extends TransformExpandExportAllContext {
  code: string
  ast: ESTree.Program
  importer: string
}

type ModuleExportScan = {
  explicitNames: Set<string>
  starSources: StarExportSource[]
}

type StarExportSource = {
  node: ExportAllDeclaration
  scan: ExportNameScan
}

// `names` and `ambiguousNames` describe this module's star-visible export
// state. A name in `names` can be safely re-exported by a parent. A name in
// `ambiguousNames` must be propagated even though it is not visible, because a
// parent star export must also treat that name as ambiguous unless the parent
// defines it explicitly.
type ExportNameScan = {
  names: string[]
  ambiguousNames: Set<string>
}

type StarExportResolution = {
  ambiguousNames: Set<string>
  plans: StarExportRewritePlan[]
}

type StarExportRewritePlan = {
  node: ExportAllDeclaration
  names: string[]
}

export async function transformExpandExportAll(
  options: TransformExpandExportAllOptions,
): Promise<{ code: string } | undefined> {
  const ast = options.ast as unknown as Program
  const context = options as unknown as EstreeTransformExpandExportAllContext
  const scan = await scanModuleExports(ast, options.importer, context)
  const { plans } = resolveStarExports(scan)
  if (plans.length === 0) {
    return
  }
  const output = new MagicString(options.code)
  for (const item of plans) {
    const newExport = `export {${item.names.join(', ')}} from ${JSON.stringify(item.node.source.value)};`
    output.update(item.node.start, item.node.end, newExport)
  }
  // TODO: return a sourcemap so callers can compose this pre-rewrite with
  // their follow-up proxy/wrap transform maps.
  return { code: output.toString() }
}

// Scan a module into local explicit exports and recursively scanned direct
// `export *` sources. This does not decide conflicts; resolveStarExports does.
async function scanModuleExports(
  ast: Program,
  importer: string,
  context: EstreeTransformExpandExportAllContext,
  seen = new Set<string>(),
): Promise<ModuleExportScan> {
  const starSources: StarExportSource[] = []
  const directSources = new Set<string>()
  const bareStars = ast.body.filter(
    (n): n is ExportAllDeclaration =>
      n.type === 'ExportAllDeclaration' && !n.exported,
  )

  for (const node of bareStars) {
    const source = node.source.value as string
    const resolved = await context.resolve(source, importer)
    if (!resolved) {
      throw Object.assign(
        new Error(
          `failed to resolve export-all source ${JSON.stringify(source)}`,
        ),
        { pos: node.start },
      )
    }
    starSources.push({
      node,
      // A second star from the same module can't introduce a different
      // binding. Keep its rewrite plan, but emit the names only once.
      scan: directSources.has(resolved)
        ? { names: [], ambiguousNames: new Set() }
        : await collectExportScan(resolved, context, new Set(seen)),
    })
    directSources.add(resolved)
  }

  const explicitNames = collectExplicitExportNames(ast)
  return { explicitNames, starSources }
}

// Return the names that a resolved dependency visibly exports, plus names whose
// resolution is ambiguous and must continue to poison parent star resolution.
async function collectExportScan(
  resolvedId: string,
  context: EstreeTransformExpandExportAllContext,
  seen: Set<string>,
): Promise<ExportNameScan> {
  if (seen.has(resolvedId)) {
    // TODO: This module-level bailout is only a termination guard. A fully
    // spec-accurate resolver would track per-name resolution state and binding
    // identity, so cyclic paths that resolve to the same binding can survive.
    return { names: [], ambiguousNames: new Set() }
  }
  seen.add(resolvedId)

  const ast = await context.load(resolvedId)
  const scan = await scanModuleExports(ast, resolvedId, context, seen)
  const resolved = resolveStarExports(scan)
  const names = [
    ...scan.explicitNames,
    ...resolved.plans.flatMap((item) => item.names),
  ]
  return {
    names,
    ambiguousNames: resolved.ambiguousNames,
  }
}

// Collect names declared directly by the module, including namespace re-exports.
// These names shadow star exports at this module boundary.
function collectExplicitExportNames(ast: Program): Set<string> {
  const names = new Set<string>()
  for (const node of ast.body) {
    if (node.type === 'ExportNamedDeclaration') {
      if (node.declaration) {
        if (
          node.declaration.type === 'FunctionDeclaration' ||
          node.declaration.type === 'ClassDeclaration'
        ) {
          if (node.declaration.id) names.add(node.declaration.id.name)
        } else if (node.declaration.type === 'VariableDeclaration') {
          for (const decl of node.declaration.declarations) {
            for (const name of extractNames(decl.id)) {
              names.add(name)
            }
          }
        }
      } else {
        for (const spec of node.specifiers) {
          if (spec.exported.type === 'Identifier') {
            names.add(spec.exported.name)
          } else {
            throw Object.assign(
              new Error('unsupported string literal export name'),
              { pos: spec.exported.start },
            )
          }
        }
      }
    } else if (node.type === 'ExportDefaultDeclaration') {
      names.add('default')
    } else if (node.type === 'ExportAllDeclaration') {
      if (node.exported?.type === 'Identifier') {
        names.add(node.exported.name)
      }
    }
  }
  return names
}

// Apply ESM export-star conflict rules for one module boundary and build the
// rewrite for each direct `export *`. Ambiguity from child modules is preserved
// so a parent does not accidentally make an invalid name explicit.
function resolveStarExports(scan: ModuleExportScan): StarExportResolution {
  // find multiple re-exported names through "export *"
  // and treat as ambiguous
  const seenStarNames = new Set<string>()
  const ambiguousNames = new Set<string>()
  for (const source of scan.starSources) {
    for (const name of source.scan.names) {
      if (name === 'default' || scan.explicitNames.has(name)) {
        continue
      }
      if (seenStarNames.has(name)) {
        ambiguousNames.add(name)
      } else {
        seenStarNames.add(name)
      }
    }
  }

  // propagate ambiguous star re-exports to the parent
  for (const source of scan.starSources) {
    for (const name of source.scan.ambiguousNames) {
      if (!scan.explicitNames.has(name)) {
        ambiguousNames.add(name)
      }
    }
  }

  const plans: StarExportRewritePlan[] = []
  for (const source of scan.starSources) {
    const names = source.scan.names.filter(
      (name) =>
        name !== 'default' &&
        !scan.explicitNames.has(name) &&
        !ambiguousNames.has(name),
    )
    plans.push({
      node: source.node,
      names,
    })
  }

  return {
    ambiguousNames,
    plans,
  }
}
