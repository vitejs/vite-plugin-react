// The module runner externalizes this package, so Node loads it as CJS.
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : { default: e }
}

exports.direct = require('@vitejs/test-dep-cjs-function')
exports.babel = _interopRequireDefault(
  require('@vitejs/test-dep-cjs-function'),
).default
