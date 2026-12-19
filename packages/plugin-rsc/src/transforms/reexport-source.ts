import type { ExportNamedDeclaration } from 'estree'

export function getReexportSource(
  input: string,
  node: ExportNamedDeclaration,
): string | undefined {
  if (!node.source) return
  // Reuse the specifier and any import attributes, but not the statement terminator.
  const end = input[node.end - 1] === ';' ? node.end - 1 : node.end
  return input.slice(node.source.start, end)
}
