// An ES module with a nullish default export and named exports
try {
  const ns = require('./null-default.mjs')
  module.exports = [ns.default, ns.named]
} catch (e) {
  module.exports = e.constructor.name
}
