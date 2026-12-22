// `require()` of an ES module that the module runner externalizes, so Node
// loads it and its namespace has data properties instead of getters
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : { default: e }
}

const lib = _interopRequireDefault(
  require('@vitejs/test-dep-esm-default-named'),
)
exports.esm =
  typeof lib.default === 'function' ? lib.default() : typeof lib.default
