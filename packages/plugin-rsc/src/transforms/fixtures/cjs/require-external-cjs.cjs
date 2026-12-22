// `require()` of a CJS module that the module runner externalizes. Since Node
// 23, its namespace has an extra 'module.exports' key, so it misses the
// `.default` unwrap and gets the `__esModule` view; Babel's interop must still
// read module.exports as the default
function _interopRequireDefault(e) {
  return e && e.__esModule ? e : { default: e }
}

const lib = _interopRequireDefault(require('@vitejs/test-dep-cjs-function'))
exports.cjs =
  typeof lib.default === 'function' ? lib.default() : typeof lib.default
