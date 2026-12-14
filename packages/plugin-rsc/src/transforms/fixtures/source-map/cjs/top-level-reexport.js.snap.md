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

[Source map visualization](https://evanw.github.io/source-map-visualization/#MTAwNwBsZXQgX19maWxlbmFtZSA9ICIvdGVzdC5qcyI7IGxldCBfX2Rpcm5hbWUgPSAiLyI7CmxldCBleHBvcnRzID0ge307IGNvbnN0IG1vZHVsZSA9IHsgZXhwb3J0cyB9OwpmdW5jdGlvbiBfX2Nqc19pbnRlcm9wX18obSkge2NvbnN0IHJlc3VsdCA9IG0uX19janNfbW9kdWxlX3J1bm5lcl90cmFuc2Zvcm0gfHwgImRlZmF1bHQiIGluIG0gJiYgT2JqZWN0LmtleXMobSkuZXZlcnkoKGspID0+IGsgPT09ICJkZWZhdWx0IiB8fCBtW2tdID09PSBtLmRlZmF1bHRba10pID8gbS5kZWZhdWx0IDogbTtpZiAocmVzdWx0ICE9PSBtIHx8ICJfX2VzTW9kdWxlIiBpbiBtIHx8ICFPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKG0sICJkZWZhdWx0Iik/LmdldCkge3JldHVybiByZXN1bHQ7fTtjb25zdCB2aWV3cyA9IGdsb2JhbFRoaXMuX192aXRlX3JzY19janNfcmVxdWlyZV9lc21fXyA/Pz0gbmV3IFdlYWtNYXAoKTtpZiAoIXZpZXdzLmhhcyhtKSkge3ZpZXdzLnNldChtLCBPYmplY3QuaXNTZWFsZWQobSkgPyBPYmplY3Quc2VhbChPYmplY3QuY3JlYXRlKG51bGwsIHsuLi5PYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhtKSxfX2VzTW9kdWxlOiB7dmFsdWU6IHRydWUsZW51bWVyYWJsZTogdHJ1ZX19KSkgOiBtKTt9O3JldHVybiB2aWV3cy5nZXQobSk7fQppZiAodHJ1ZSkgewogIG1vZHVsZS5leHBvcnRzID0gKF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJy4vY2pzL3VzZS1zeW5jLWV4dGVybmFsLXN0b3JlLnByb2R1Y3Rpb24uanMnKSkpCn0gZWxzZSB7CiAgbW9kdWxlLmV4cG9ydHMgPSAoX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgnLi9janMvdXNlLXN5bmMtZXh0ZXJuYWwtc3RvcmUuZGV2ZWxvcG1lbnQuanMnKSkpCn0KCjtfX3ZpdGVfc3NyX2V4cG9ydEFsbF9fKG1vZHVsZS5leHBvcnRzKTsKZXhwb3J0IGRlZmF1bHQgbW9kdWxlLmV4cG9ydHM7CmV4cG9ydCBjb25zdCBfX2Nqc19tb2R1bGVfcnVubmVyX3RyYW5zZm9ybSA9IHRydWU7CjYwOAB7InZlcnNpb24iOjMsInNvdXJjZXMiOlsiIl0sInNvdXJjZXNDb250ZW50IjpbImlmICh0cnVlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gcmVxdWlyZSgnLi9janMvdXNlLXN5bmMtZXh0ZXJuYWwtc3RvcmUucHJvZHVjdGlvbi5qcycpXG59IGVsc2Uge1xuICBtb2R1bGUuZXhwb3J0cyA9IHJlcXVpcmUoJy4vY2pzL3VzZS1zeW5jLWV4dGVybmFsLXN0b3JlLmRldmVsb3BtZW50LmpzJylcbn1cbiJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQztBQUNWLENBQUMsQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyw2QkFBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEVBQUUsQ0FBQztBQUN4RSxDQUFDLENBQUMsSUFBSSxDQUFDO0FBQ1AsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLDZCQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO0FBQ3pFOzs7OzsifQ==)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
function __cjs_interop__(m) {const result = m.__cjs_module_runner_transform || "default" in m && Object.keys(m).every((k) => k === "default" || m[k] === m.default[k]) ? m.default : m;if (result !== m || "__esModule" in m || !Object.getOwnPropertyDescriptor(m, "default")?.get) {return result;};const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.isSealed(m) ? Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})) : m);};return views.get(m);}
if (true) {
  module.exports = (__cjs_interop__(await import('./cjs/use-sync-external-store.production.js')))
} else {
  module.exports = (__cjs_interop__(await import('./cjs/use-sync-external-store.development.js')))
}

;__vite_ssr_exportAll__(module.exports);
export default module.exports;
export const __cjs_module_runner_transform = true;
```
