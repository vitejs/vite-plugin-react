import path from 'node:path'
import { type Plugin, rolldown } from 'rolldown'
import { BuildEnvironment, type InlineConfig, resolveConfig } from 'vite'
import { describe, expect, test, vi } from 'vitest'
import pluginReact, {
  type Options,
  type ReactCompilerOptions,
} from '../src/index.ts'

const compilerTransformOptions = vi.hoisted(() => [] as unknown[])

vi.mock('oxc-transform-react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('oxc-transform-react')>()
  return {
    ...actual,
    transform: (...args: Parameters<typeof actual.transform>) => {
      compilerTransformOptions.push(args[2])
      return actual.transform(...args)
    },
  }
})

describe('compiler option', () => {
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

  test('forwards Vite TypeScript enum options without compiling React code', async () => {
    const code = `
      enum Direction {
        Up,
        Down,
      }
    `
    compilerTransformOptions.length = 0
    await transformWithBuildConfig(
      {},
      {
        oxc: {
          typescript: {
            optimizeEnums: true,
            optimizeConstEnums: true,
          },
        },
      },
      'client',
      code,
    )
    await transformWithBuildConfig(
      {},
      {
        oxc: {
          typescript: {
            optimizeEnums: false,
            optimizeConstEnums: false,
          },
        },
        environments: { ssr: {} },
      },
      'ssr',
      code,
    )

    expect(compilerTransformOptions).toMatchObject([
      {
        typescript: { optimizeEnums: true, optimizeConstEnums: true },
        reactCompiler: {},
      },
      {
        typescript: { optimizeEnums: false, optimizeConstEnums: false },
        reactCompiler: false,
      },
    ])
  })

  test('does not read TypeScript options when Vite Oxc is disabled', async () => {
    const output = await transformWithBuildConfig({}, { oxc: false }, 'client')

    expect(output.code).toContain('react/compiler-runtime')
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
) {
  const config = await resolveConfig(
    {
      ...inlineConfig,
      configFile: false,
      logLevel: 'silent',
      plugins: [pluginReact({ compiler })],
    },
    'build',
    'production',
    'production',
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
  return plugin.transform.handler.call(context as any, code, '/entry.tsx') as {
    code: string
    map: Record<string, unknown> | undefined
  }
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

async function bundle(options: Options, code: string) {
  const entry = '/entry.tsx'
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
