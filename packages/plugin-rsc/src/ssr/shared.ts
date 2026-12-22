import * as ReactDOM from 'react-dom'
import assetsManifest from 'virtual:vite-rsc/assets-manifest'
import * as clientReferences from 'virtual:vite-rsc/client-references'
import type { ResourceOptionsCallback } from '../core/shared'
import { setRequireModule } from '../core/ssr'
import type { ResolvedAssetDeps } from '../plugin'
import { toCssVirtual, toReferenceValidationVirtual } from '../plugins/shared'

export { createServerConsumerManifest } from '../core/ssr'
export type { ResourceOptionsCallback } from '../core/shared'

export function getClientEntryUrl(): string {
  const url = assetsManifest.clientEntryUrl
  if (!url) {
    throw new Error(
      `[vite-rsc] getClientEntryUrl() cannot be used with the 'customClientEntry' option`,
    )
  }
  return url
}

/**
 * Callback type for client reference dependency notifications.
 * Called during SSR when a client component's dependencies are loaded.
 * @experimental
 */
export type OnClientReference = (reference: {
  id: string
  deps: ResolvedAssetDeps
}) => void

// Registered callback for client reference deps
let onClientReference: OnClientReference | undefined

/**
 * Register a callback to be notified when client reference dependencies are loaded.
 * Called during SSR when a client component is accessed.
 * @experimental
 */
export function setOnClientReference(
  callback: OnClientReference | undefined,
): void {
  onClientReference = callback
}

let resourceOptionsCallback: ResourceOptionsCallback | undefined

/**
 * Registers a function that returns options, such as a CSP nonce, for the
 * client references' `<link rel="modulepreload">` and stylesheet links that
 * SSR adds through `ReactDOM.preloadModule` and `ReactDOM.preinit`. It's called
 * during the SSR render, so it can read the framework's request-scoped state,
 * such as a nonce from its own `AsyncLocalStorage`.
 * A nonce passed to the stream decoder takes precedence for module preloads.
 * `@vitejs/plugin-rsc/rsc` exports the same API for server components' CSS.
 * @experimental
 */
export function setResourceOptionsCallback(
  fn: ResourceOptionsCallback | undefined,
): void {
  resourceOptionsCallback = fn
}

initialize()

function initialize(): void {
  setRequireModule({
    preloadClientReference: import.meta.env.__vite_rsc_build__
      ? (id, nonce) => {
          const deps = assetsManifest.clientReferenceDeps[id]
          if (deps?.js?.length) {
            preloadJs(deps.js, nonce ?? resourceOptionsCallback?.()?.nonce)
          }
        }
      : undefined,
    load: async (id) => {
      if (!import.meta.env.__vite_rsc_build__) {
        await import(
          /* @vite-ignore */ '/@id/__x00__' +
            toReferenceValidationVirtual({ id, type: 'client' })
        )
        const mod = await import(/* @vite-ignore */ id)
        const modCss = await import(
          /* @vite-ignore */ '/@id/__x00__' + toCssVirtual({ id, type: 'ssr' })
        )
        return wrapResourceProxy(mod, id, { js: [], css: modCss.default })
      } else {
        const import_ = clientReferences.default[id]
        if (!import_) {
          throw new Error(`client reference not found '${id}'`)
        }
        const deps = assetsManifest.clientReferenceDeps[id] ?? {
          js: [],
          css: [],
        }
        // kick off preinit/notify before initial async import, which is not sync-cached
        preinitCss(deps.css)
        onClientReference?.({ id, deps })
        const mod: any = await import_()
        return wrapResourceProxy(mod, id, deps)
      }
    },
  })
}

// preinit during getter access since `load` is cached on production.
// also notify `onClientReference` callback here since module export access is not memoized by React.
function wrapResourceProxy(mod: any, id: string, deps: ResolvedAssetDeps) {
  return new Proxy(mod, {
    get(target, p, receiver) {
      if (p in mod) {
        preinitCss(deps.css)
        onClientReference?.({ id, deps })
      }
      return Reflect.get(target, p, receiver)
    },
  })
}

const clientEntryJsSet = new Set(assetsManifest.clientEntryDeps?.js ?? [])

function preloadJs(hrefs: string[], nonce: string | undefined) {
  for (const href of hrefs) {
    const options: ReactDOM.PreloadModuleOptions = {
      as: 'script',
      // vite doesn't allow configuring crossorigin at the moment, so we can hard code it as well.
      // https://github.com/vitejs/vite/issues/6648
      crossOrigin: '',
      nonce,
    }
    if (!clientEntryJsSet.has(href)) {
      // @ts-expect-error fetchPriority is not yet in React's public types
      options.fetchPriority = 'low'
    }
    ReactDOM.preloadModule(href, options)
  }
}

function preinitCss(css: string[]) {
  if (!css.length) return
  const nonce = resourceOptionsCallback?.()?.nonce
  for (const href of css) {
    ReactDOM.preinit(href, {
      as: 'style',
      crossOrigin: 'anonymous',
      // React 19.3 drops `nonce` for `as: 'style'`, unlike for `as: 'script'`.
      nonce,
      precedence:
        assetsManifest.cssLinkPrecedence !== false
          ? 'vite-rsc/client-reference'
          : undefined,
    })
  }
}
