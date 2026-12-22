// Node's require(esm) returns the 'module.exports' export when there is one
// https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require
const read = (x) => (typeof x === 'function' ? x() : typeof x)

exports.callable = read(require('./module-exports-callable.mjs'))
const falsy = require('./module-exports-falsy.mjs')
exports.falsy = typeof falsy === 'object' ? 'object' : falsy
exports.nullDefaultOnly = require('./null-default-only.mjs')
try {
  const ns = require('./null-default.mjs')
  exports.nullDefault = [ns.default, ns.named]
} catch (e) {
  exports.nullDefault = e.constructor.name
}
