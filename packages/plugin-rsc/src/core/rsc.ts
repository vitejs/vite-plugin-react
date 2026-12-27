import type { BundlerConfig, ImportManifestEntry, ModuleMap } from '../types'
import { tinyassert } from '../utils/shared'
import {
  SERVER_DECODE_CLIENT_PREFIX,
  SERVER_REFERENCE_PRESERVE_PREFIX,
  SERVER_REFERENCE_PREFIX,
  createReferenceCacheTag,
  removeReferenceCacheTag,
  setInternalRequire,
  type ResourceOptionsCallback,
} from './shared'

// @ts-ignore
import * as ReactServer from '@vitejs/plugin-rsc/vendor/react-server-dom/server.edge'

let init = false
let requireModule!: (id: string) => unknown

export function setRequireModule(options: {
  load: (id: string) => unknown
}): void {
  if (init) return
  init = true

  requireModule = (id) => {
    return options.load(removeReferenceCacheTag(id))
  }

  // need memoize to return stable promise from __webpack_require__
  ;(globalThis as any).__vite_rsc_server_require__ = memoizeServerRequire(
    async (id: string) => {
      if (id.startsWith(SERVER_REFERENCE_PRESERVE_PREFIX)) {
        id = id.slice(SERVER_REFERENCE_PRESERVE_PREFIX.length)
        id = removeReferenceCacheTag(id)
        const target = {} as any
        const getOrCreateServerReference = (name: string) => {
          return (target[name] ??= ReactServer.registerServerReference(
            () => {
              throw new Error(
                `Unexpectedly decoded server reference '${id}#${name}' is called on server`,
              )
            },
            id,
            name,
          ))
        }
        return new Proxy(target, {
          getOwnPropertyDescriptor(_target, name) {
            if (typeof name !== 'string' || name === 'then') {
              return Reflect.getOwnPropertyDescriptor(target, name)
            }
            getOrCreateServerReference(name)
            return Reflect.getOwnPropertyDescriptor(target, name)
          },
        })
      }
      if (id.startsWith(SERVER_DECODE_CLIENT_PREFIX)) {
        // decode client reference on the server
        id = id.slice(SERVER_DECODE_CLIENT_PREFIX.length)
        id = removeReferenceCacheTag(id)
        // create `registerClientReference` on the fly since there's no way to
        // grab the original client reference module on ther server.
        // cf. https://github.com/lazarv/react-server/blob/79e7acebc6f4a8c930ad8422e2a4a9fdacfcce9b/packages/react-server/server/module-loader.mjs#L19
        const target = {} as any
        const getOrCreateClientReference = (name: string) => {
          return (target[name] ??= ReactServer.registerClientReference(
            () => {
              throw new Error(
                `Unexpectedly client reference export '${name}' is called on server`,
              )
            },
            id,
            name,
          ))
        }
        return new Proxy(target, {
          // React 19.2.1+ uses hasOwnProperty.call() to check for exports
          // https://github.com/facebook/react/pull/35277
          getOwnPropertyDescriptor(_target, name) {
            if (typeof name !== 'string' || name === 'then') {
              return Reflect.getOwnPropertyDescriptor(target, name)
            }
            getOrCreateClientReference(name)
            return Reflect.getOwnPropertyDescriptor(target, name)
          },
        })
      }
      return requireModule(id)
    },
  )

  setInternalRequire()
}

// Rejected loads are not kept, so ids that fail to load don't accumulate.
// React requires a reference a second time only after its load fulfils,
// so a rejected load can be dropped without breaking the stable promise.
// https://github.com/facebook/react/blob/edae846a9a17442c00429f2b15375afbfa0376c9/packages/react-server/src/ReactFlightReplyServer.js#L521-L523
function memoizeServerRequire(
  load: (id: string) => Promise<unknown>,
): (id: string) => Promise<unknown> {
  const cache = new Map<string, Promise<unknown>>()
  return (id) => {
    let promise = cache.get(id)
    if (!promise) {
      promise = load(id)
      cache.set(id, promise)
      promise.catch(() => {
        if (cache.get(id) === promise) {
          cache.delete(id)
        }
      })
    }
    return promise
  }
}

export async function loadServerAction(id: string): Promise<Function> {
  const [file, name] = id.split('#') as [string, string]
  const mod: any = await requireModule(file)
  if (!Object.hasOwn(mod, name)) {
    throw new Error(`server reference not found '${id}'`)
  }
  return mod[name]
}

export function createServerManifest(
  options?: CreateServerManifestOptions & {
    preserveServerReferences?: boolean
  },
): BundlerConfig {
  const prefix = options?.preserveServerReferences
    ? SERVER_REFERENCE_PRESERVE_PREFIX
    : ''
  const cacheTag = import.meta.env.DEV ? createReferenceCacheTag() : ''

  return new Proxy(
    {},
    {
      get(_target, $$id, _receiver) {
        tinyassert(typeof $$id === 'string')
        let [id, name] = $$id.split('#')
        tinyassert(id)
        tinyassert(name)
        // ids come from the client. They must not carry the internal markers
        // that `__vite_rsc_server_require__` reads: a prefix skips the lookup,
        // and a cache tag is stripped before it, so either load succeeds and
        // every distinct id would stay in the require memo.
        if (id.startsWith('$$') || id.includes('$$cache=')) {
          throw new Error(`server reference not found '${id}'`)
        }
        options?.onServerReference?.({ id, name })
        return {
          id: SERVER_REFERENCE_PREFIX + prefix + id + cacheTag,
          name,
          chunks: [],
          async: true,
        } satisfies ImportManifestEntry
      },
    },
  )
}

export function createServerDecodeClientManifest(): ModuleMap {
  return new Proxy(
    {},
    {
      get(_target, id: string) {
        return new Proxy(
          {},
          {
            get(_target, name: string) {
              return {
                id: SERVER_REFERENCE_PREFIX + SERVER_DECODE_CLIENT_PREFIX + id,
                name,
                chunks: [],
                async: true,
              }
            },
          },
        )
      },
    },
  )
}

export function createClientManifest(
  options?: CreateClientManifestOptions,
): BundlerConfig {
  const cacheTag = import.meta.env.DEV ? createReferenceCacheTag() : ''

  return new Proxy(
    {},
    {
      get(_target, $$id, _receiver) {
        tinyassert(typeof $$id === 'string')
        let [id, name] = $$id.split('#')
        tinyassert(id)
        tinyassert(name)
        options?.onClientReference?.({ id, name })
        return {
          id: id + cacheTag,
          name,
          chunks: [],
          async: true,
        } satisfies ImportManifestEntry
      },
    },
  )
}

export interface ClientReferenceMetadata {
  id: string
  name: string
}

export interface CreateClientManifestOptions {
  onClientReference?: (metadata: ClientReferenceMetadata) => void
}

export interface ServerReferenceMetadata {
  id: string
  name: string
}

export interface CreateServerManifestOptions {
  /**
   * Called for each server reference React resolves while decoding.
   * Throw to reject the reference before its module loads.
   * @experimental
   */
  onServerReference?: (metadata: ServerReferenceMetadata) => void
}

let resourceOptionsCallback: ResourceOptionsCallback | undefined

/**
 * Registers a function that returns options, such as a CSP nonce, for the
 * stylesheet links rendered for server components' CSS. It's called while
 * React renders each link, so it can read the framework's request-scoped
 * state, such as a nonce from its own `AsyncLocalStorage`.
 * `@vitejs/plugin-rsc/ssr` exports the same API for the links SSR adds.
 * @experimental
 */
export function setResourceOptionsCallback(
  fn: ResourceOptionsCallback | undefined,
): void {
  resourceOptionsCallback = fn
}

export function getResourceOptionsCallbackInternal():
  | ResourceOptionsCallback
  | undefined {
  return resourceOptionsCallback
}
