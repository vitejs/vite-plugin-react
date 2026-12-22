// The module runner externalizes this package, so Node loads it. Since Node 23,
// its namespace has a 'module.exports' key, which fails the .default unwrap.
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : { default: e }
}
const read = (x) => (typeof x === 'function' ? x() : typeof x)

exports.direct = read(require('@vitejs/test-dep-cjs-function'))
exports.babel = read(
  _interopRequireDefault(require('@vitejs/test-dep-cjs-function')).default,
)
