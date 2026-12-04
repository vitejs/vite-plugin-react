import { SourceMap, type SourceMapPayload } from 'node:module'
import { build, type Rollup } from 'vite'
import { describe, expect, it } from 'vitest'
import rsc from './plugin'

describe('rsc:inject-async-local-storage', () => {
  it('preserves source maps', async () => {
    const input = `\
export const storage =
  typeof AsyncLocalStorage === 'undefined' ? null : new AsyncLocalStorage()
export const marker = 'source-map-marker'
`
    const result = (await build({
      configFile: false,
      logLevel: 'silent',
      plugins: [
        rsc().filter((p) => p.name === 'rsc:inject-async-local-storage'),
        {
          name: 'virtual-entry',
          resolveId: (id) => (id === '/entry.js' ? id : undefined),
          load: (id) => (id === '/entry.js' ? input : undefined),
        },
      ],
      build: {
        ssr: '/entry.js',
        write: false,
        sourcemap: true,
        minify: false,
      },
    })) as Rollup.RollupOutput

    const chunk = result.output[0]
    const lines = chunk.code.split('\n')
    const line = lines.findIndex((l) => l.includes('source-map-marker'))
    const column = lines[line]!.indexOf('source-map-marker') - 1
    const map = new SourceMap(chunk.map as unknown as SourceMapPayload)
    expect(map.findEntry(line, column)).toMatchObject({ originalLine: 2 })
  })
})
