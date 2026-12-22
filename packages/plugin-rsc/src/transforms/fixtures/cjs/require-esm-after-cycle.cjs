// completes after `require-esm-cycle.mjs` has been evaluated, whichever file
// the import order loads first
const ns = require('./require-esm-cycle.mjs')
exports.marker = ns.__esModule
exports.sameAsCycle = ns === require('./require-esm-cycle.cjs').ns
