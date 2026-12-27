// An ES module with a nullish default export and named exports
try {
  module.exports = require('./null-default.mjs')
} catch (e) {
  module.exports = e
}
