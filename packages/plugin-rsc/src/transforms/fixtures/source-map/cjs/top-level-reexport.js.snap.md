## Input

```js
if (true) {
  module.exports = require('./cjs/use-sync-external-store.production.js')
} else {
  module.exports = require('./cjs/use-sync-external-store.development.js')
}
```

## cjs-to-esm

**Status:** transformed

**References:** (none)

[Source map visualization](https://evanw.github.io/source-map-visualization/#OTY4AGxldCBfX2ZpbGVuYW1lID0gIi90ZXN0LmpzIjsgbGV0IF9fZGlybmFtZSA9ICIvIjsKbGV0IGV4cG9ydHMgPSB7fTsgY29uc3QgbW9kdWxlID0geyBleHBvcnRzIH07CmZ1bmN0aW9uIF9fY2pzX2ludGVyb3BfXyhtKSB7aWYgKG0uX19janNfbW9kdWxlX3J1bm5lcl90cmFuc2Zvcm0pIHtyZXR1cm4gbS5kZWZhdWx0O307aWYgKCJkZWZhdWx0IiBpbiBtICYmIE9iamVjdC5rZXlzKG0pLmV2ZXJ5KChrKSA9PiBrID09PSAiZGVmYXVsdCIgfHwgbVtrXSA9PT0gbS5kZWZhdWx0W2tdKSkge3JldHVybiBtLmRlZmF1bHQ7fTtpZiAoImRlZmF1bHQiIGluIG0gJiYgISgiX19lc01vZHVsZSIgaW4gbSkpIHtjb25zdCB2aWV3cyA9IGdsb2JhbFRoaXMuX192aXRlX3JzY19janNfcmVxdWlyZV9lc21fXyA/Pz0gbmV3IFdlYWtNYXAoKTtpZiAoIXZpZXdzLmhhcyhtKSkge3ZpZXdzLnNldChtLCBPYmplY3QuaXNTZWFsZWQobSkgPyBPYmplY3Quc2VhbChPYmplY3QuY3JlYXRlKG51bGwsIHsuLi5PYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhtKSxfX2VzTW9kdWxlOiB7dmFsdWU6IHRydWUsZW51bWVyYWJsZTogdHJ1ZX19KSkgOiBtKTt9O3JldHVybiB2aWV3cy5nZXQobSk7fTtyZXR1cm4gbTt9CmlmICh0cnVlKSB7CiAgbW9kdWxlLmV4cG9ydHMgPSAoX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgnLi9janMvdXNlLXN5bmMtZXh0ZXJuYWwtc3RvcmUucHJvZHVjdGlvbi5qcycpKSkKfSBlbHNlIHsKICBtb2R1bGUuZXhwb3J0cyA9IChfX2Nqc19pbnRlcm9wX18oYXdhaXQgaW1wb3J0KCcuL2Nqcy91c2Utc3luYy1leHRlcm5hbC1zdG9yZS5kZXZlbG9wbWVudC5qcycpKSkKfQoKO19fdml0ZV9zc3JfZXhwb3J0QWxsX18obW9kdWxlLmV4cG9ydHMpOwpleHBvcnQgZGVmYXVsdCBtb2R1bGUuZXhwb3J0czsKZXhwb3J0IGNvbnN0IF9fY2pzX21vZHVsZV9ydW5uZXJfdHJhbnNmb3JtID0gdHJ1ZTsKNjA4AHsidmVyc2lvbiI6Mywic291cmNlcyI6WyIiXSwic291cmNlc0NvbnRlbnQiOlsiaWYgKHRydWUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSByZXF1aXJlKCcuL2Nqcy91c2Utc3luYy1leHRlcm5hbC1zdG9yZS5wcm9kdWN0aW9uLmpzJylcbn0gZWxzZSB7XG4gIG1vZHVsZS5leHBvcnRzID0gcmVxdWlyZSgnLi9janMvdXNlLXN5bmMtZXh0ZXJuYWwtc3RvcmUuZGV2ZWxvcG1lbnQuanMnKVxufVxuIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLEVBQUUsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDO0FBQ1YsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLDZCQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsRUFBRSxDQUFDO0FBQ3hFLENBQUMsQ0FBQyxJQUFJLENBQUM7QUFDUCxDQUFDLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsNkJBQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUM7QUFDekU7Ozs7OyJ9)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
function __cjs_interop__(m) {if (m.__cjs_module_runner_transform) {return m.default;};if ("default" in m && Object.keys(m).every((k) => k === "default" || m[k] === m.default[k])) {return m.default;};if ("default" in m && !("__esModule" in m)) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.isSealed(m) ? Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})) : m);};return views.get(m);};return m;}
if (true) {
  module.exports = (__cjs_interop__(await import('./cjs/use-sync-external-store.production.js')))
} else {
  module.exports = (__cjs_interop__(await import('./cjs/use-sync-external-store.development.js')))
}

;__vite_ssr_exportAll__(module.exports);
export default module.exports;
export const __cjs_module_runner_transform = true;
```
