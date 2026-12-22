// required while `require-esm-cycle.mjs` is still evaluating
const ns = require('./require-esm-cycle.mjs')
exports.ns = ns
exports.read = () => ({
  late: ns.late,
  same: ns === require('./require-esm-cycle.mjs'),
})
