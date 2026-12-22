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

[Source map visualization](https://evanw.github.io/source-map-visualization/#MTExMQBsZXQgX19maWxlbmFtZSA9ICIvdGVzdC5qcyI7IGxldCBfX2Rpcm5hbWUgPSAiLyI7CmxldCBleHBvcnRzID0ge307IGNvbnN0IG1vZHVsZSA9IHsgZXhwb3J0cyB9OwpleHBvcnQgY29uc3QgX19janNfbW9kdWxlX3J1bm5lcl9nZXRfZXhwb3J0cyA9ICgpID0+IG1vZHVsZS5leHBvcnRzOwpmdW5jdGlvbiBfX2Nqc19pbnRlcm9wX18obSkge2lmICgibW9kdWxlLmV4cG9ydHMiIGluIG0pIHtyZXR1cm4gbVsibW9kdWxlLmV4cG9ydHMiXTt9O2lmICh0eXBlb2YgbS5fX2Nqc19tb2R1bGVfcnVubmVyX2dldF9leHBvcnRzID09PSAiZnVuY3Rpb24iKSB7cmV0dXJuIG0uX19janNfbW9kdWxlX3J1bm5lcl9nZXRfZXhwb3J0cygpO307aWYgKCJkZWZhdWx0IiBpbiBtICYmIE9iamVjdC5rZXlzKG0pLmV2ZXJ5KChrKSA9PiBrID09PSAiZGVmYXVsdCIgfHwgbS5kZWZhdWx0ICE9IG51bGwgJiYgbVtrXSA9PT0gbS5kZWZhdWx0W2tdKSkge3JldHVybiBtLmRlZmF1bHQ7fTtpZiAoImRlZmF1bHQiIGluIG0gJiYgISgiX19lc01vZHVsZSIgaW4gbSkgJiYgT2JqZWN0LmlzU2VhbGVkKG0pKSB7Y29uc3Qgdmlld3MgPSBnbG9iYWxUaGlzLl9fdml0ZV9yc2NfY2pzX3JlcXVpcmVfZXNtX18gPz89IG5ldyBXZWFrTWFwKCk7aWYgKCF2aWV3cy5oYXMobSkpIHt2aWV3cy5zZXQobSwgT2JqZWN0LnNlYWwoT2JqZWN0LmNyZWF0ZShudWxsLCB7Li4uT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcnMobSksX19lc01vZHVsZToge3ZhbHVlOiB0cnVlLGVudW1lcmFibGU6IHRydWV9fSkpKTt9O3JldHVybiB2aWV3cy5nZXQobSk7fTtyZXR1cm4gbTt9CmlmICh0cnVlKSB7CiAgbW9kdWxlLmV4cG9ydHMgPSAoX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgnLi9janMvdXNlLXN5bmMtZXh0ZXJuYWwtc3RvcmUucHJvZHVjdGlvbi5qcycpKSkKfSBlbHNlIHsKICBtb2R1bGUuZXhwb3J0cyA9IChfX2Nqc19pbnRlcm9wX18oYXdhaXQgaW1wb3J0KCcuL2Nqcy91c2Utc3luYy1leHRlcm5hbC1zdG9yZS5kZXZlbG9wbWVudC5qcycpKSkKfQoKO19fdml0ZV9zc3JfZXhwb3J0QWxsX18obW9kdWxlLmV4cG9ydHMpOwpleHBvcnQgZGVmYXVsdCBtb2R1bGUuZXhwb3J0czsKNjA4AHsidmVyc2lvbiI6Mywic291cmNlcyI6WyIiXSwic291cmNlc0NvbnRlbnQiOlsiaWYgKHRydWUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSByZXF1aXJlKCcuL2Nqcy91c2Utc3luYy1leHRlcm5hbC1zdG9yZS5wcm9kdWN0aW9uLmpzJylcbn0gZWxzZSB7XG4gIG1vZHVsZS5leHBvcnRzID0gcmVxdWlyZSgnLi9janMvdXNlLXN5bmMtZXh0ZXJuYWwtc3RvcmUuZGV2ZWxvcG1lbnQuanMnKVxufVxuIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7QUFBQSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQztBQUNWLENBQUMsQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyw2QkFBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEVBQUUsQ0FBQztBQUN4RSxDQUFDLENBQUMsSUFBSSxDQUFDO0FBQ1AsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLDZCQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO0FBQ3pFOzs7OyJ9)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
export const __cjs_module_runner_get_exports = () => module.exports;
function __cjs_interop__(m) {if ("module.exports" in m) {return m["module.exports"];};if (typeof m.__cjs_module_runner_get_exports === "function") {return m.__cjs_module_runner_get_exports();};if ("default" in m && Object.keys(m).every((k) => k === "default" || m.default != null && m[k] === m.default[k])) {return m.default;};if ("default" in m && !("__esModule" in m) && Object.isSealed(m)) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})));};return views.get(m);};return m;}
if (true) {
  module.exports = (__cjs_interop__(await import('./cjs/use-sync-external-store.production.js')))
} else {
  module.exports = (__cjs_interop__(await import('./cjs/use-sync-external-store.development.js')))
}

;__vite_ssr_exportAll__(module.exports);
export default module.exports;
```
