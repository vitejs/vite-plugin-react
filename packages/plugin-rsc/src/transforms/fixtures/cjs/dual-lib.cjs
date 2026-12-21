// The package's "exports" maps "require" to index.cjs and "default" to index.mjs.
// Node's require() loads index.cjs, but the transform rewrites require() to import(),
// so Vite resolves with import conditions and loads index.mjs.
const lib = require('@vitejs/test-dep-cjs-and-esm')
module.exports = lib.file
