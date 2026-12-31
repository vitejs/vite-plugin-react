import serverReferences from 'virtual:vite-rsc/server-references'
import { setRequireModule } from '../core/rsc'
import { toReferenceValidationVirtual } from '../plugins/shared'

setRequireModule({
  load: async (id) => {
    if (!import.meta.env.__vite_rsc_build__) {
      const mod = await import(
        /* @vite-ignore */ '/@id/__x00__' +
          toReferenceValidationVirtual({ id, type: 'server' })
      )
      return mod.default
    } else {
      if (!Object.hasOwn(serverReferences, id)) {
        throw new Error(`server reference not found '${id}'`)
      }
      return serverReferences[id]!()
    }
  },
})
