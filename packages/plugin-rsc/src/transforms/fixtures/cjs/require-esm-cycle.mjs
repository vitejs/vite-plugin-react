import cjs from './require-esm-cycle.cjs'
export * from './require-esm-late.mjs'
// a hoisted named export, so the namespace isn't default-only mid-cycle
export function helper() {}
export default function main() {}
export const result = cjs.read()
