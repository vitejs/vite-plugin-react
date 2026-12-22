## cjs-to-esm

```txt
[unmapped] --> (0:0) "let __filename = \"/test.js\"; let __dirname = \"/\";\n"
[unmapped] --> (1:0) "let exports = {}; const module = { exports };\n"
(0:0) "exports.ok = true\n" --> (2:0) "exports.ok = true\n"
[unmapped] --> (4:0) ";__vite_ssr_exportAll__(module.exports);\n"
[unmapped] --> (5:0) "export default module.exports;\n"
[unmapped] --> (6:0) "export const __cjs_module_runner_transform = true;\n"
[unmapped] --> (7:0) "Object.defineProperty(__vite_ssr_exports__, \"__cjs_default\", { get: () => { const m = __vite_ssr_exports__.default; return m != null && m.__esModule && Object.prototype.hasOwnProperty.call(m, \"default\") ? m.default : m } });\n"
```
