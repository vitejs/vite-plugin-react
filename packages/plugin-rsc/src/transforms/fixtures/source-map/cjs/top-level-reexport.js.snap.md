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

[Source map visualization](https://evanw.github.io/source-map-visualization/#MTAwNABsZXQgX19maWxlbmFtZSA9ICIvdGVzdC5qcyI7IGxldCBfX2Rpcm5hbWUgPSAiLyI7CmxldCBleHBvcnRzID0ge307IGNvbnN0IG1vZHVsZSA9IHsgZXhwb3J0cyB9OwpmdW5jdGlvbiBfX2Nqc19pbnRlcm9wX18obSkge2lmIChtLl9fY2pzX21vZHVsZV9ydW5uZXJfdHJhbnNmb3JtKSB7cmV0dXJuIG0uZGVmYXVsdDt9O2lmICgiZGVmYXVsdCIgaW4gbSAmJiBPYmplY3Qua2V5cyhtKS5ldmVyeSgoaykgPT4gayA9PT0gImRlZmF1bHQiIHx8IG1ba10gPT09IG0uZGVmYXVsdFtrXSkpIHtyZXR1cm4gbS5kZWZhdWx0O307aWYgKCEoIl9fZXNNb2R1bGUiIGluIG0pICYmIE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IobSwgImRlZmF1bHQiKT8uZ2V0KSB7Y29uc3Qgdmlld3MgPSBnbG9iYWxUaGlzLl9fdml0ZV9yc2NfY2pzX3JlcXVpcmVfZXNtX18gPz89IG5ldyBXZWFrTWFwKCk7aWYgKCF2aWV3cy5oYXMobSkpIHt2aWV3cy5zZXQobSwgT2JqZWN0LmlzU2VhbGVkKG0pID8gT2JqZWN0LnNlYWwoT2JqZWN0LmNyZWF0ZShudWxsLCB7Li4uT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcnMobSksX19lc01vZHVsZToge3ZhbHVlOiB0cnVlLGVudW1lcmFibGU6IHRydWV9fSkpIDogbSk7fTtyZXR1cm4gdmlld3MuZ2V0KG0pO307cmV0dXJuIG07fQppZiAodHJ1ZSkgewogIG1vZHVsZS5leHBvcnRzID0gKF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJy4vY2pzL3VzZS1zeW5jLWV4dGVybmFsLXN0b3JlLnByb2R1Y3Rpb24uanMnKSkpCn0gZWxzZSB7CiAgbW9kdWxlLmV4cG9ydHMgPSAoX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgnLi9janMvdXNlLXN5bmMtZXh0ZXJuYWwtc3RvcmUuZGV2ZWxvcG1lbnQuanMnKSkpCn0KCjtfX3ZpdGVfc3NyX2V4cG9ydEFsbF9fKG1vZHVsZS5leHBvcnRzKTsKZXhwb3J0IGRlZmF1bHQgbW9kdWxlLmV4cG9ydHM7CmV4cG9ydCBjb25zdCBfX2Nqc19tb2R1bGVfcnVubmVyX3RyYW5zZm9ybSA9IHRydWU7CjYwOAB7InZlcnNpb24iOjMsInNvdXJjZXMiOlsiIl0sInNvdXJjZXNDb250ZW50IjpbImlmICh0cnVlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gcmVxdWlyZSgnLi9janMvdXNlLXN5bmMtZXh0ZXJuYWwtc3RvcmUucHJvZHVjdGlvbi5qcycpXG59IGVsc2Uge1xuICBtb2R1bGUuZXhwb3J0cyA9IHJlcXVpcmUoJy4vY2pzL3VzZS1zeW5jLWV4dGVybmFsLXN0b3JlLmRldmVsb3BtZW50LmpzJylcbn1cbiJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQztBQUNWLENBQUMsQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyw2QkFBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEVBQUUsQ0FBQztBQUN4RSxDQUFDLENBQUMsSUFBSSxDQUFDO0FBQ1AsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLDZCQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO0FBQ3pFOzs7OzsifQ==)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
function __cjs_interop__(m) {if (m.__cjs_module_runner_transform) {return m.default;};if ("default" in m && Object.keys(m).every((k) => k === "default" || m[k] === m.default[k])) {return m.default;};if (!("__esModule" in m) && Object.getOwnPropertyDescriptor(m, "default")?.get) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.isSealed(m) ? Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})) : m);};return views.get(m);};return m;}
if (true) {
  module.exports = (__cjs_interop__(await import('./cjs/use-sync-external-store.production.js')))
} else {
  module.exports = (__cjs_interop__(await import('./cjs/use-sync-external-store.development.js')))
}

;__vite_ssr_exportAll__(module.exports);
export default module.exports;
export const __cjs_module_runner_transform = true;
```
