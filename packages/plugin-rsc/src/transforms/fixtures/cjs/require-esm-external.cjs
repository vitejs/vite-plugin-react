// The module runner externalizes this package, so Node loads it
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : { default: e }
}
const read = (x) => (typeof x === 'function' ? x() : typeof x)

exports.external = read(
  _interopRequireDefault(require('@vitejs/test-dep-esm-default-named')).default,
)
