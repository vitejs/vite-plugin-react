// ESM that calls `require()` and relies on bundlers to rewrite it
// (e.g. `@clerk/nextjs` ESM build calls `require("server-only")` inside functions)
import { value } from './value.js'

const path = require('node:path')

export function test() {
  return [value, path.basename('/ok'), require('./value.js').value].join(',')
}
