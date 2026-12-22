## Input

```js
'production' !== process.env.NODE_ENV &&
  (function () {
    var React = require('react')
    var ReactDOM = require('react-dom')
    exports.useSyncExternalStoreWithSelector = function () {}
  })()
```

## cjs-to-esm

**Status:** transformed

**References:** (none)

[Source map visualization](https://evanw.github.io/source-map-visualization/#MTIzNwBsZXQgX19maWxlbmFtZSA9ICIvdGVzdC5qcyI7IGxldCBfX2Rpcm5hbWUgPSAiLyI7CmxldCBleHBvcnRzID0ge307IGNvbnN0IG1vZHVsZSA9IHsgZXhwb3J0cyB9OwpleHBvcnQgY29uc3QgX19janNfbW9kdWxlX3J1bm5lcl9nZXRfZXhwb3J0cyA9ICgpID0+IG1vZHVsZS5leHBvcnRzOwpmdW5jdGlvbiBfX2Nqc19pbnRlcm9wX18obSkge2lmICgibW9kdWxlLmV4cG9ydHMiIGluIG0pIHtyZXR1cm4gbVsibW9kdWxlLmV4cG9ydHMiXTt9O2lmICh0eXBlb2YgbS5fX2Nqc19tb2R1bGVfcnVubmVyX2dldF9leHBvcnRzID09PSAiZnVuY3Rpb24iKSB7cmV0dXJuIG0uX19janNfbW9kdWxlX3J1bm5lcl9nZXRfZXhwb3J0cygpO307aWYgKCJkZWZhdWx0IiBpbiBtICYmIE9iamVjdC5rZXlzKG0pLmV2ZXJ5KChrKSA9PiBrID09PSAiZGVmYXVsdCIgfHwgbS5kZWZhdWx0ICE9IG51bGwgJiYgbVtrXSA9PT0gbS5kZWZhdWx0W2tdKSkge3JldHVybiBtLmRlZmF1bHQ7fTtpZiAoImRlZmF1bHQiIGluIG0gJiYgISgiX19lc01vZHVsZSIgaW4gbSkgJiYgT2JqZWN0LmlzU2VhbGVkKG0pKSB7Y29uc3Qgdmlld3MgPSBnbG9iYWxUaGlzLl9fdml0ZV9yc2NfY2pzX3JlcXVpcmVfZXNtX18gPz89IG5ldyBXZWFrTWFwKCk7aWYgKCF2aWV3cy5oYXMobSkpIHt2aWV3cy5zZXQobSwgT2JqZWN0LnNlYWwoT2JqZWN0LmNyZWF0ZShudWxsLCB7Li4uT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcnMobSksX19lc01vZHVsZToge3ZhbHVlOiB0cnVlLGVudW1lcmFibGU6IHRydWV9fSkpKTt9O3JldHVybiB2aWV3cy5nZXQobSk7fTtyZXR1cm4gbTt9CmNvbnN0IF9fY2pzX3RvX2VzbV9ob2lzdF8wID0gX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgncmVhY3QnKSk7CmNvbnN0IF9fY2pzX3RvX2VzbV9ob2lzdF8xID0gX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgncmVhY3QtZG9tJykpOwoncHJvZHVjdGlvbicgIT09IHByb2Nlc3MuZW52Lk5PREVfRU5WICYmCiAgKGZ1bmN0aW9uICgpIHsKICAgIHZhciBSZWFjdCA9IF9fY2pzX3RvX2VzbV9ob2lzdF8wCiAgICB2YXIgUmVhY3RET00gPSBfX2Nqc190b19lc21faG9pc3RfMQogICAgZXhwb3J0cy51c2VTeW5jRXh0ZXJuYWxTdG9yZVdpdGhTZWxlY3RvciA9IGZ1bmN0aW9uICgpIHt9CiAgfSkoKQoKO19fdml0ZV9zc3JfZXhwb3J0QWxsX18obW9kdWxlLmV4cG9ydHMpOwpleHBvcnQgZGVmYXVsdCBtb2R1bGUuZXhwb3J0czsKNjQ2AHsidmVyc2lvbiI6Mywic291cmNlcyI6WyIiXSwic291cmNlc0NvbnRlbnQiOlsiJ3Byb2R1Y3Rpb24nICE9PSBwcm9jZXNzLmVudi5OT0RFX0VOViAmJlxuICAoZnVuY3Rpb24gKCkge1xuICAgIHZhciBSZWFjdCA9IHJlcXVpcmUoJ3JlYWN0JylcbiAgICB2YXIgUmVhY3RET00gPSByZXF1aXJlKCdyZWFjdC1kb20nKVxuICAgIGV4cG9ydHMudXNlU3luY0V4dGVybmFsU3RvcmVXaXRoU2VsZWN0b3IgPSBmdW5jdGlvbiAoKSB7fVxuICB9KSgpXG4iXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQUEsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7QUFDdkMsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDO0FBQ2YsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQztBQUNoQixDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDO0FBQ25CLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLGdDQUFnQyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztBQUM1RCxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7Ozs7In0=)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
export const __cjs_module_runner_get_exports = () => module.exports;
function __cjs_interop__(m) {if ("module.exports" in m) {return m["module.exports"];};if (typeof m.__cjs_module_runner_get_exports === "function") {return m.__cjs_module_runner_get_exports();};if ("default" in m && Object.keys(m).every((k) => k === "default" || m.default != null && m[k] === m.default[k])) {return m.default;};if ("default" in m && !("__esModule" in m) && Object.isSealed(m)) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})));};return views.get(m);};return m;}
const __cjs_to_esm_hoist_0 = __cjs_interop__(await import('react'));
const __cjs_to_esm_hoist_1 = __cjs_interop__(await import('react-dom'));
'production' !== process.env.NODE_ENV &&
  (function () {
    var React = __cjs_to_esm_hoist_0
    var ReactDOM = __cjs_to_esm_hoist_1
    exports.useSyncExternalStoreWithSelector = function () {}
  })()

;__vite_ssr_exportAll__(module.exports);
export default module.exports;
```
