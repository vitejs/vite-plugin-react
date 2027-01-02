## cjs-to-esm

```txt
[unmapped] --> (0:0) "let __filename = \"/test.js\"; let __dirname = \"/\";\n"
[unmapped] --> (1:0) "let exports = {}; const module = { exports };\n"
[unmapped] --> (2:0) "export const __cjs_module_runner_get_exports = () => module.exports;\n"
[unmapped] --> (3:0) "function __cjs_interop__(m) {if (\"module.exports\" in m) {return m[\"module.exports\"];};if (typeof m.__cjs_module_runner_get_exports === \"function\") {return m.__cjs_module_runner_get_exports();};if (\"default\" in m && Object.keys(m).every((k) => k === \"default\" || m.default != null && m[k] === m.default[k])) {return m.default;};if (\"default\" in m && !(\"__esModule\" in m) && Object.isSealed(m)) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})));};return views.get(m);};return m;}\n"
(0:0) "if (true) {\n" --> (4:0) "if (true) {\n"
(1:0) "  module.exports = require" --> (5:0) "  module.exports = (__cjs_interop__(await import"
(1:26) "('./cjs/use-sync-external-store.production.js')\n" --> (5:48) "('./cjs/use-sync-external-store.production.js')))\n"
(2:0) "} else {\n" --> (6:0) "} else {\n"
(3:0) "  module.exports = require" --> (7:0) "  module.exports = (__cjs_interop__(await import"
(3:26) "('./cjs/use-sync-external-store.development.js')\n" --> (7:48) "('./cjs/use-sync-external-store.development.js')))\n"
(4:0) "}\n" --> (8:0) "}\n"
[unmapped] --> (10:0) ";__vite_ssr_exportAll__(module.exports);\n"
[unmapped] --> (11:0) "export default module.exports;\n"
```
