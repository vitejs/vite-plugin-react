// The module runner externalizes this package, so Node loads it and its
// namespace has data properties instead of getters.
module.exports = require('@vitejs/test-dep-esm-default-named')
