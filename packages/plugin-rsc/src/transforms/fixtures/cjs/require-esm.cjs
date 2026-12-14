// Babel's interop helper
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : { default: e }
}

const lib = require('./esm-default-named.mjs')
const markerFalse = require('./esm-marker-false.mjs')

exports.topLevel = _interopRequireDefault(lib).default()
exports.hoisted = (() =>
  _interopRequireDefault(require('./esm-default-named.mjs')).default())()
exports.sameView = lib === require('./require-esm-other.cjs')
lib.update()
exports.liveNamed = lib.named
exports.markerFalse = markerFalse.__esModule
