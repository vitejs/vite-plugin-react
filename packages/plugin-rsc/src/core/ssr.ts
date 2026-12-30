import type { ServerConsumerManifest } from '../types'
import { memoize } from '../utils/shared'
import { removeReferenceCacheTag, setInternalRequire } from './shared'

let init = false
let preloadClientReference: ((id: string, nonce?: string) => void) | undefined

export function setRequireModule(options: {
  load: (id: string) => unknown
  preloadClientReference?: (id: string, nonce?: string) => void
}): void {
  if (init) return
  init = true
  preloadClientReference = options.preloadClientReference

  const requireModule = memoize((id: string) => {
    return options.load(removeReferenceCacheTag(id))
  })
  ;(globalThis as any).__vite_rsc_client_require__ = requireModule

  setInternalRequire()
}

export function createServerConsumerManifest(
  nonce?: string,
): ServerConsumerManifest {
  const preload = preloadClientReference
  if (!preload) return {}

  // Resolve preloads for this decode, including when React already cached the module.
  const resolveModuleExports = memoize((id: string) => {
    preload(removeReferenceCacheTag(id), nonce)
    return new Proxy(
      {},
      {
        get(_target, name: string) {
          return { id, name, chunks: [] }
        },
      },
    )
  })
  return {
    moduleMap: new Proxy(
      {},
      {
        get(_target, id: string) {
          return resolveModuleExports(id)
        },
      },
    ),
  }
}
