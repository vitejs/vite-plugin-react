import { bindings, defineConfig, defineWorker } from 'cf/config'

// ssr and rsc are deployed as separate Workers joined by a service binding.
// `rscWorker` is also passed to `auxiliaryWorkers` in `cf/vite.config.ts`.
export const rscWorker = defineWorker({
  name: 'vite-rsc-react-router-rsc',
  entrypoint: './cf/entry.rsc.tsx',
  workersDev: true,
  compatibilityDate: '2025-10-01',
  compatibilityFlags: ['nodejs_compat'],
})

export default defineConfig({
  worker: {
    name: 'vite-rsc-react-router',
    entrypoint: './cf/entry.ssr.tsx',
    workersDev: true,
    compatibilityDate: '2025-10-01',
    compatibilityFlags: ['nodejs_compat'],
    env: {
      RSC: bindings.worker({ worker: rscWorker }),
    },
  },
})
