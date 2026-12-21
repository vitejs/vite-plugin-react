// Requires a directory whose package.json has both "main" (CommonJS) and "module" (ESM),
// the layout of @mui/system v5 (https://github.com/vitejs/vite-plugin-react/issues/1640).
// Node's require() uses "main" and loads index.cjs, but the transform rewrites require()
// to import(), so Vite's default main fields pick "module" and load index.mjs.
const lib = require('./dir-main-module')
module.exports = lib.file
