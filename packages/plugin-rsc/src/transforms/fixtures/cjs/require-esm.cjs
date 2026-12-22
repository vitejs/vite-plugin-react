// Babel's CommonJS output reads a default import through this helper
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : { default: e }
}
const read = (x) => (typeof x === 'function' ? x() : typeof x)

const lib = require('./esm-default-named.mjs')
exports.topLevel = read(_interopRequireDefault(lib).default)
exports.nested = (() =>
  read(_interopRequireDefault(require('./esm-default-named.mjs')).default))()
exports.sameAcrossModules = lib === require('./require-esm-other.cjs')
lib.update()
exports.liveNamed = lib.named
exports.ownMarker = require('./esm-own-marker.mjs').__esModule
