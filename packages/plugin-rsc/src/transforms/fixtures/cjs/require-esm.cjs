const lib = require('./esm-default-named.mjs')

exports.topLevel = lib
exports.hoisted = (() => require('./esm-default-named.mjs'))()
exports.sameView = lib === require('./require-esm-other.cjs')
exports.markerFalse = require('./esm-marker-false.mjs')
lib.update()
exports.liveNamed = lib.named
