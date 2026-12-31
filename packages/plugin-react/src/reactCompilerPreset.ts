import { fileURLToPath } from 'node:url'
import type {
  ReactCompilerBabelPluginOptions,
  RolldownBabelPreset,
} from '#optionalTypes'

export const defaultCodeFilter: RegExp =
  /forwardRef|memo|\b(?:[A-Z]|use[A-Z0-9])/

export function getCompilerCodeFilter(
  mode: ReactCompilerBabelPluginOptions['compilationMode'],
): RegExp | undefined {
  if (mode === 'all') return undefined
  if (mode === 'annotation') return /['"]use memo['"]/
  return defaultCodeFilter
}

export const reactCompilerPreset = (
  options: ReactCompilerBabelPluginOptions = {},
): RolldownBabelPreset => ({
  preset: [fileURLToPath(import.meta.resolve('#babelPreset')), options],
  rolldown: {
    filter: {
      // should be lax than https://github.com/facebook/react/blob/9c0323e2cf9be543d6eaa44419598af56922603f/compiler/packages/babel-plugin-react-compiler/src/Entrypoint/Program.ts#L842-L863
      code: getCompilerCodeFilter(options.compilationMode),
    },
    applyToEnvironmentHook: (env) => env.config.consumer === 'client',
    optimizeDeps: {
      include:
        options.target === '17' || options.target === '18'
          ? ['react-compiler-runtime']
          : ['react/compiler-runtime'],
    },
  },
})
