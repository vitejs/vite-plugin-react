// `require-esm-cycle.cjs` first requires `require-esm-cycle.mjs` while it is
// still evaluating. This top-level require completes only after the module has
// been evaluated (sealed), whichever file the import order loads first.
const ns = require('./require-esm-cycle.mjs')
exports.marker = ns.__esModule
exports.sameAsCycle = ns === require('./require-esm-cycle.cjs').ns
