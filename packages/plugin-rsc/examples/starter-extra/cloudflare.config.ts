import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'vite-rsc-starter-extra',
    entrypoint: './src/framework/entry.rsc.tsx',
    workersDev: true,
    compatibilityDate: '2025-10-01',
    compatibilityFlags: ['nodejs_compat'],
  },
})
