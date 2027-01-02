import path from 'node:path'
import * as oxcReact from 'oxc-transform-react'
import { type Plugin, rolldown } from 'rolldown'
import {
  BuildEnvironment,
  type InlineConfig,
  build,
  resolveConfig,
  transformWithOxc,
} from 'vite'
import { describe, expect, test, vi } from 'vitest'
import pluginReact, {
  type Options,
  type ReactCompilerOptions,
} from '../src/index.ts'

vi.mock('oxc-transform-react', async (importOriginal) => {
  const original = await importOriginal<typeof import('oxc-transform-react')>()
  return { ...original, transform: vi.fn(original.transform) }
})

describe('compiler option', () => {
  test.each(['ssr', 'client'])(
    'skips idle non-JSX modules in %s',
    async (environment) => {
      for (const [id, code] of [
        ['/entry.js?query', 'export const value = 1'],
        ['/entry.mjs?query', 'export const value = 2'],
        ['/entry.ts?query', 'export enum Value { One = 1 }'],
        ['/entry.mts?query', 'export const value: number = 1'],
      ]) {
        vi.mocked(oxcReact.transform).mockClear()
        const output = await transformWithBuildConfig(
          { compilationMode: 'annotation' },
          { environments: { ssr: {} } },
          environment,
          code,
          undefined,
          id,
        )
        expect(output).toBeNull()
        expect(oxcReact.transform).not.toHaveBeenCalled()
        const fallback = await transformWithOxc(code, id.split('?')[0])
        const native = await oxcReact.transform(id.split('?')[0], code, {
          jsx: {},
          reactCompiler: false,
        })
        const run = (value: string) =>
          import(`data:text/javascript,${encodeURIComponent(value)}`)
        expect({ ...(await run(fallback.code)) }).toEqual({
          ...(await run(native.code)),
        })
      }
    },
  )

  test.each([
    {
      plugins: [
        {
          name: 'disable-oxc',
          enforce: 'post',
          config: () => ({ oxc: false }),
        },
      ],
    },
    { oxc: { exclude: /\.ts$/ } },
    { oxc: { include: /\.tsx$/ } },
  ] satisfies InlineConfig[])(
    'keeps the native transform for $oxc',
    async (config) => {
      vi.mocked(oxcReact.transform).mockClear()
      const output = await transformWithBuildConfig(
        {},
        { ...config, environments: { ssr: {} } },
        'ssr',
        'export enum Value { One = 1 }',
        undefined,
        '/entry.ts?query',
      )
      expect(output?.code).not.toContain('enum Value')
      expect(oxcReact.transform).toHaveBeenCalledOnce()
    },
  )

  test('keeps native JSX, compiler, and refresh transforms', async () => {
    for (const [compiler, code, id, command, refresh, compile] of [
      [
        { compilationMode: 'annotation' },
        'export const element = <div />',
        '/entry.tsx?query',
        'build',
        false,
        false,
      ],
      [
        { compilationMode: 'annotation' },
        `export function App() { 'use memo'; return 1 }`,
        '/entry.js?query',
        'build',
        false,
        true,
      ],
      [
        { compilationMode: 'annotation' },
        `import 'react/jsx-runtime'; export const value = 1`,
        '/entry.js?query',
        'serve',
        true,
        false,
      ],
    ] as const) {
      vi.mocked(oxcReact.transform).mockClear()
      const output = await transformWithBuildConfig(
        compiler,
        { build: { sourcemap: true } },
        'client',
        code,
        undefined,
        id,
        command,
      )
      expect(output?.code).toBeTruthy()
      expect(output?.map).toBeTruthy()
      expect(oxcReact.transform).toHaveBeenCalledOnce()
      expect(vi.mocked(oxcReact.transform).mock.calls[0][2]).toMatchObject({
        jsx: { refresh },
        reactCompiler: compile ? { compilationMode: 'annotation' } : false,
      })
    }
  })

  test('keeps the native transform with direct Rolldown', async () => {
    vi.mocked(oxcReact.transform).mockClear()
    const output = await bundle(
      { compiler: { compilationMode: 'annotation' } },
      'export enum Value { One = 1 }',
      '/entry.ts',
    )
    expect(output.code).not.toContain('enum Value')
    expect(output.map).toBeTruthy()
    expect(
      vi
        .mocked(oxcReact.transform)
        .mock.calls.filter(([id]) => id === '/entry.ts'),
    ).toHaveLength(1)
  })

  test('Vite lowers skipped TypeScript and creates a source map', async () => {
    const config = await resolveConfig(
      {
        configFile: false,
        logLevel: 'silent',
        build: { sourcemap: true },
        environments: { ssr: {} },
        plugins: [pluginReact({ compiler: true })],
      },
      'build',
      'production',
      'production',
    )
    const plugin = config.plugins.find((plugin) => plugin.name === 'vite:oxc')!
    const handler =
      typeof plugin.transform === 'function'
        ? plugin.transform
        : plugin.transform?.handler
    if (!handler) throw new Error('Missing transform hook')
    const result = await handler.call(
      { environment: new BuildEnvironment('ssr', config) } as any,
      'export enum Value { One = 1 }',
      '/entry.ts?query',
    )
    expect(result && typeof result === 'object' && result.code).not.toContain(
      'enum Value',
    )
    expect(result && typeof result === 'object' && result.map).toBeTruthy()
  })

  test.each([
    [{}, 0],
    [{ include: /.*/, exclude: /\.ts$/ }, 1],
  ])(
    'handles query-bearing TypeScript in Vite builds with %o',
    async (oxc, calls) => {
      vi.mocked(oxcReact.transform).mockClear()
      const id = '/entry.ts?query'
      const result = await build({
        configFile: false,
        logLevel: 'silent',
        oxc,
        plugins: [
          virtualFilePlugin(id, 'export enum Value { One = 1 }'),
          pluginReact({ compiler: true }),
        ],
        build: {
          ssr: true,
          write: false,
          minify: false,
          sourcemap: true,
          rolldownOptions: { input: id },
        },
      })
      const output = Array.isArray(result) ? result[0].output : result.output
      expect(output[0].code).not.toContain('enum Value')
      expect(output[0].map).toBeTruthy()
      expect(
        vi
          .mocked(oxcReact.transform)
          .mock.calls.filter(([filename]) => filename === '/entry.ts'),
      ).toHaveLength(calls)
    },
  )

  test('compiles React components', async () => {
    const output = await bundle(
      { compiler: true },
      `
        export function App({ name }: { name: string }) {
          return <div>{name}</div>
        }
      `,
    )

    expect(output.code).toContain('react/compiler-runtime')
    expect(output.code).toMatch(/\bc\(2\)/)
    expect(
      output.map?.sources.some((source) => source.endsWith('entry.tsx')),
    ).toBe(true)
  })

  test('forwards compiler options', async () => {
    const code = `
      export function App({ name }) {
        return <div>{name}</div>
      }
    `
    const unannotated = await bundle(
      { compiler: { compilationMode: 'annotation' } },
      code,
    )
    const annotated = await bundle(
      { compiler: { compilationMode: 'annotation' } },
      `
        export function App({ name }) {
          'use memo'
          return <div>{name}</div>
        }
      `,
    )
    const react18 = await bundle({ compiler: { target: '18' } }, code)

    expect(unannotated.code).not.toContain('react/compiler-runtime')
    expect(annotated.code).toContain('react/compiler-runtime')
    expect(react18.code).toContain('react-compiler-runtime')
  })

  test('uses the React plugin filters', async () => {
    const excluded = await bundle(
      { compiler: true, exclude: /entry\.tsx$/ },
      `export function App({ name }) { return <div>{name}</div> }`,
    )
    const codeFiltered = await bundle(
      { compiler: true },
      `export const element = <div />`,
    )

    expect(excluded.code).not.toContain('react/compiler-runtime')
    expect(excluded.code).toContain('react/jsx-runtime')
    expect(excluded.code).not.toContain('<div')
    expect(codeFiltered.code).not.toContain('react/compiler-runtime')
    expect(codeFiltered.code).toContain('react/jsx-runtime')
  })

  test('delegates Fast Refresh to the compiler', async () => {
    expect(await getViteReactConfig({ compiler: true }, 'serve')).toMatchObject(
      {
        oxc: {
          jsx: {
            runtime: 'automatic',
            refresh: false,
          },
        },
      },
    )
    expect(await getViteReactConfig({}, 'serve')).toMatchObject({
      oxc: {
        jsx: {
          runtime: 'automatic',
          refresh: true,
        },
      },
    })
  })

  test('opts in to the SSR transform for server environments', async () => {
    const config = { environments: { ssr: {} } }
    const code = /* jsx */ `import { useState } from 'react';

export function App({ name }) {
  const [count] = useState(0);
  return <div>{name}{count}</div>
}`
    const defaultOutput = await transformWithBuildConfig(
      {},
      config,
      'ssr',
      code,
    )
    const ssrOutput = await transformWithBuildConfig(
      { experimentalSsrTransform: true },
      config,
      'ssr',
      code,
    )

    expect(defaultOutput.code).toMatch(/react\/jsx(?:-dev)?-runtime/)
    expect(defaultOutput.code).not.toContain('react/compiler-runtime')
    expect(defaultOutput.code).toContain('useState(0)')
    expect(ssrOutput.code).toMatch(/react\/jsx(?:-dev)?-runtime/)
    expect(ssrOutput.code).not.toContain('react/compiler-runtime')
    expect(ssrOutput.code).toContain('const count = 0')
    expect(ssrOutput.code).not.toContain('useState')
  })

  test('uses the Vite build sourcemap setting', async () => {
    const withoutSourcemap = await transformWithBuildConfig(
      {},
      { build: { sourcemap: false } },
    )
    expect(withoutSourcemap.code).toMatch(/react\/jsx(?:-dev)?-runtime/)
    expect(withoutSourcemap.map).toBeFalsy()
    expect(
      (await transformWithBuildConfig({}, { build: { sourcemap: true } })).map,
    ).toBeTruthy()
  })

  test('uses the environment build sourcemap setting', async () => {
    expect(
      (
        await transformWithBuildConfig(
          {},
          {
            build: { sourcemap: true },
            environments: { client: { build: { sourcemap: false } } },
          },
        )
      ).map,
    ).toBeFalsy()
    expect(
      (
        await transformWithBuildConfig(
          {},
          {
            build: { sourcemap: false },
            environments: { client: { build: { sourcemap: true } } },
          },
        )
      ).map,
    ).toBeTruthy()
  })

  test('logs recoverable diagnostics when enabled', async () => {
    const diagnostics: unknown[] = []

    await transformWithBuildConfig(
      { reportDiagnostics: true },
      {},
      'client',
      `
        import { useState } from 'react'

        export function App({ condition }) {
          if (condition) useState(0)
          return <div />
        }
      `,
      (diagnostic) => diagnostics.push(diagnostic),
    )

    expect(diagnostics).toHaveLength(1)
    expect(diagnostics[0]).toContain(
      'Hooks must always be called in a consistent order',
    )
  })
})

async function transformWithBuildConfig(
  compiler: ReactCompilerOptions,
  inlineConfig: InlineConfig,
  environmentName = 'client',
  code: string = `export function App({ name }) { return <div>{name}</div> }`,
  onWarn?: (message: unknown) => void,
  id = '/entry.tsx',
  command: 'serve' | 'build' = 'build',
) {
  const config = await resolveConfig(
    {
      ...inlineConfig,
      configFile: false,
      logLevel: 'silent',
      plugins: [pluginReact({ compiler }), ...(inlineConfig.plugins ?? [])],
    },
    command,
    command === 'serve' ? 'development' : 'production',
    command === 'serve' ? 'development' : 'production',
  )
  const plugin = config.plugins.find(
    (plugin) => plugin.name === 'vite:react-compiler',
  )!
  const context = {
    error(message: unknown): never {
      throw new Error(String(message))
    },
    warn(message: unknown) {
      onWarn?.(message)
    },
    environment: new BuildEnvironment(environmentName, config),
  }

  if (typeof plugin.transform !== 'object') {
    throw new Error('Missing transform hook')
  }
  return plugin.transform.handler.call(context as any, code, id) as {
    code: string
    map: Record<string, unknown> | undefined
  } | null
}

async function getViteReactConfig(
  options: Options,
  command: 'serve' | 'build',
) {
  const plugin = pluginReact(options).find(
    (plugin) => plugin.name === 'vite:react-babel',
  )!

  if (typeof plugin.config !== 'function')
    throw new Error('Missing config hook')
  return plugin.config.call(
    {} as any,
    {},
    { command, mode: command === 'serve' ? 'development' : 'production' },
  )
}

async function bundle(options: Options, code: string, entry = '/entry.tsx') {
  const build = await rolldown({
    input: entry,
    plugins: [virtualFilePlugin(entry, code), pluginReact(options)],
    external: [/^react(\/|$)/, /^react-compiler-runtime$/],
  })
  const { output } = await build.generate({ format: 'esm', sourcemap: true })
  return output[0]
}

function virtualFilePlugin(entry: string, code: string): Plugin {
  return {
    name: 'virtual-file',
    resolveId(id, importer) {
      const baseDir = importer ? path.posix.dirname(importer) : '/'
      if (path.posix.resolve(baseDir, id) === entry) return entry
    },
    load(id) {
      if (id === entry) return code
    },
  }
}
