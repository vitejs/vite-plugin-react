import EventEmitter from 'events'
import marked, { default as namedDefault } from '@vitejs/test-dep-cjs-default'
import converted from '@vitejs/test-dep-cjs-default/converted.js'
import markerOnly from '@vitejs/test-dep-cjs-default/marker-only.js'
import plain from '@vitejs/test-dep-cjs-default/plain.js'
import { explicitEsm } from './explicit-esm.mjs'
import { ts } from './ts-importer.ts'
import { typeModule } from './type-module/index.js'

export default {
  marked,
  namedDefault,
  markerOnly,
  plain,
  converted,
  explicitEsm,
  typeModule,
  ts,
  builtin: typeof EventEmitter,
}
