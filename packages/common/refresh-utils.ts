import { exactRegex } from '@rolldown/pluginutils'
import type { Plugin } from 'vite'

export const runtimePublicPath = '/@react-refresh'

const reactCompRE = /extends\s+(?:React\.)?(?:Pure)?Component/
const refreshContentRE = /\$RefreshReg\$\(/

// NOTE: this is exposed publicly via plugin-react
export const preambleCode: string = `import { injectIntoGlobalHook } from "__BASE__${runtimePublicPath.slice(
  1,
)}";
injectIntoGlobalHook(window);
window.$RefreshReg$ = () => {};
window.$RefreshSig$ = () => (type) => type;`

export const getPreambleCode = (base: string): string =>
  // using calback because base can include replacement characters
  preambleCode.replace('__BASE__', () => base)

export function addRefreshWrapper(
  code: string,
  pluginName: string,
  id: string,
  reactRefreshHost = '',
): string | undefined {
  const hasRefresh = refreshContentRE.test(code)
  const onlyReactComp = !hasRefresh && reactCompRE.test(code)

  if (!hasRefresh && !onlyReactComp) return undefined

  let newCode = code
  newCode += `

import * as RefreshRuntime from "${reactRefreshHost}${runtimePublicPath}";
const inWebWorker = typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope;
import * as __vite_react_currentExports from ${JSON.stringify(id)};
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "${pluginName} can't detect preamble. Something is wrong."
    );
  }

  const currentExports = __vite_react_currentExports;
  queueMicrotask(() => {
    RefreshRuntime.registerExportsForReactRefresh(${JSON.stringify(
      id,
    )}, currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate(${JSON.stringify(
        id,
      )}, currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
`

  if (hasRefresh) {
    newCode += `function $RefreshReg$(type, id) { return RefreshRuntime.register(type, ${JSON.stringify(id)} + ' ' + id) }
function $RefreshSig$() { return RefreshRuntime.createSignatureFunctionForTransform(); }
`
  }

  return newCode
}

export function virtualPreamblePlugin({
  name,
  isEnabled,
}: {
  name: string
  isEnabled: () => boolean
}): Plugin {
  return {
    name: 'vite:react-virtual-preamble',
    resolveId: {
      order: 'pre',
      filter: { id: exactRegex(name) },
      handler(source) {
        if (source === name) {
          return '\0' + source
        }
      },
    },
    load: {
      filter: { id: exactRegex('\0' + name) },
      handler(id) {
        if (id === '\0' + name) {
          if (isEnabled()) {
            // vite dev import analysis can rewrite base
            return preambleCode.replace('__BASE__', '/')
          }
          return ''
        }
      },
    },
  }
}
