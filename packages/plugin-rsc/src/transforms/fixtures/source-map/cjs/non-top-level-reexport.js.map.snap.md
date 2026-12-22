## cjs-to-esm

```txt
[unmapped] --> (0:0) "let __filename = \"/test.js\"; let __dirname = \"/\";\n"
[unmapped] --> (1:0) "let exports = {}; const module = { exports };\n"
[unmapped] --> (2:0) "function __cjs_interop__(m) {if (\"module.exports\" in m) {return m[\"module.exports\"];};if (m.__cjs_module_runner_transform) {return m.default;};if (\"default\" in m && Object.keys(m).every((k) => k === \"default\" || m.default != null && m[k] === m.default[k])) {return m.default;};if (\"default\" in m && !(\"__esModule\" in m) && Object.isSealed(m)) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})));};return views.get(m);};return m;}\n"
[unmapped] --> (3:0) "const __cjs_to_esm_hoist_0 = __cjs_interop__(await import('react'));\n"
[unmapped] --> (4:0) "const __cjs_to_esm_hoist_1 = __cjs_interop__(await import('react-dom'));\n"
(0:0) "'production' !== process.env.NODE_ENV &&\n" --> (5:0) "'production' !== process.env.NODE_ENV &&\n"
(1:0) "  (function () {\n" --> (6:0) "  (function () {\n"
(2:0) "    var React = require('react')\n" --> (7:0) "    var React = __cjs_to_esm_hoist_0\n"
(3:0) "    var ReactDOM = require('react-dom')\n" --> (8:0) "    var ReactDOM = __cjs_to_esm_hoist_1\n"
(4:0) "    exports.useSyncExternalStoreWithSelector = function () {}\n" --> (9:0) "    exports.useSyncExternalStoreWithSelector = function () {}\n"
(5:0) "  })()\n" --> (10:0) "  })()\n"
[unmapped] --> (12:0) ";__vite_ssr_exportAll__(module.exports);\n"
[unmapped] --> (13:0) "export default module.exports;\n"
[unmapped] --> (14:0) "export const __cjs_module_runner_transform = true;\n"
[unmapped] --> (15:0) "Object.defineProperty(__vite_ssr_exports__, \"__cjs_default\", { get: () => { const m = __vite_ssr_exports__.default; return m != null && m.__esModule && Object.prototype.hasOwnProperty.call(m, \"default\") ? m.default : m } });\n"
```
