import { bindings, defineConfig, defineWorker } from 'cf/config'

// ssr and rsc are deployed as separate Workers joined by a service binding.
// `rscWorker` is also passed to `auxiliaryWorkers` in `cf/vite.config.ts`.
export const rscWorker = defineWorker({
  name: 'vite-rsc-react-router-rsc',
  entrypoint: './cf/entry.rsc.tsx',
  workersDev: true,
  compatibilityDate: '2026-11-01',
})

export default defineConfig({
  worker: {
    name: 'vite-rsc-react-router',
    entrypoint: './cf/entry.ssr.tsx',
    workersDev: true,
    compatibilityDate: '2026-11-01',
    env: {
      RSC: bindings.worker({ worker: rscWorker }),
    },
  },
})
