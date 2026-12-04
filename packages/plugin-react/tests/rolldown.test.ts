import path from 'node:path'
import { type Plugin, rolldown } from 'rolldown'
import { expect, test } from 'vitest'
import pluginReact from '../src/index.ts'

test('HMR related code should not be included when using rolldown', async () => {
  const { output } = await bundleWithRolldown()

  expect(output[0].code).toBeDefined()
  expect(output[0].code).not.toContain('import.meta.hot')
})

test('preserves custom classic JSX factories when using rolldown', async () => {
  const entry = '/entry.jsx'
  const bundle = await rolldown({
    input: entry,
    transform: { jsx: { pragma: 'h', pragmaFrag: 'Fragment' } },
    plugins: [
      virtualFilesPlugin({
        [entry]: 'export const view = () => <><span /></>',
      }),
      pluginReact({ jsxRuntime: 'classic' }),
    ],
  })
  try {
    const { output } = await bundle.generate({ format: 'esm' })
    expect(output[0].code).toContain('h(Fragment,')
    expect(output[0].code).toContain('h("span",')
  } finally {
    await bundle.close()
  }
})

async function bundleWithRolldown() {
  const ENTRY = '/entry.tsx'
  const files: Record<string, string> = {
    [ENTRY]: /* tsx */ `
      import React from "react"
      import { hydrateRoot } from "react-dom/client"
      import App from "./App.tsx"

      const container = document.getElementById("root");
      hydrateRoot(container, <App />);
    `,
    '/App.tsx': /* tsx */ `
      export default function App() {
        return <div>Hello World</div>
      }
    `,
  }

  const bundle = await rolldown({
    input: ENTRY,
    plugins: [virtualFilesPlugin(files), pluginReact()],
    external: [/^react(\/|$)/, /^react-dom(\/|$)/],
  })
  return await bundle.generate({ format: 'esm' })
}

function virtualFilesPlugin(files: Record<string, string>): Plugin {
  return {
    name: 'virtual-files',
    resolveId(id, importer) {
      const baseDir = importer ? path.posix.dirname(importer) : '/'
      const result = path.posix.resolve(baseDir, id)
      if (result in files) {
        return result
      }
    },
    load(id) {
      if (id in files) {
        return files[id]
      }
    },
  }
}
