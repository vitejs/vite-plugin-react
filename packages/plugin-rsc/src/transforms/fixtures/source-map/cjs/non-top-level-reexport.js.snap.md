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

[Source map visualization](https://evanw.github.io/source-map-visualization/#MTM5NABsZXQgX19maWxlbmFtZSA9ICIvdGVzdC5qcyI7IGxldCBfX2Rpcm5hbWUgPSAiLyI7CmxldCBleHBvcnRzID0ge307IGNvbnN0IG1vZHVsZSA9IHsgZXhwb3J0cyB9OwpmdW5jdGlvbiBfX2Nqc19pbnRlcm9wX18obSkge2lmICgibW9kdWxlLmV4cG9ydHMiIGluIG0pIHtyZXR1cm4gbVsibW9kdWxlLmV4cG9ydHMiXTt9O2lmIChtLl9fY2pzX21vZHVsZV9ydW5uZXJfdHJhbnNmb3JtKSB7cmV0dXJuIG0uZGVmYXVsdDt9O2lmICgiZGVmYXVsdCIgaW4gbSAmJiBPYmplY3Qua2V5cyhtKS5ldmVyeSgoaykgPT4gayA9PT0gImRlZmF1bHQiIHx8IG0uZGVmYXVsdCAhPSBudWxsICYmIG1ba10gPT09IG0uZGVmYXVsdFtrXSkpIHtyZXR1cm4gbS5kZWZhdWx0O307aWYgKCJkZWZhdWx0IiBpbiBtICYmICEoIl9fZXNNb2R1bGUiIGluIG0pICYmIE9iamVjdC5pc1NlYWxlZChtKSkge2NvbnN0IHZpZXdzID0gZ2xvYmFsVGhpcy5fX3ZpdGVfcnNjX2Nqc19yZXF1aXJlX2VzbV9fID8/PSBuZXcgV2Vha01hcCgpO2lmICghdmlld3MuaGFzKG0pKSB7dmlld3Muc2V0KG0sIE9iamVjdC5zZWFsKE9iamVjdC5jcmVhdGUobnVsbCwgey4uLk9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3JzKG0pLF9fZXNNb2R1bGU6IHt2YWx1ZTogdHJ1ZSxlbnVtZXJhYmxlOiB0cnVlfX0pKSk7fTtyZXR1cm4gdmlld3MuZ2V0KG0pO307cmV0dXJuIG07fQpjb25zdCBfX2Nqc190b19lc21faG9pc3RfMCA9IF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3JlYWN0JykpOwpjb25zdCBfX2Nqc190b19lc21faG9pc3RfMSA9IF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3JlYWN0LWRvbScpKTsKJ3Byb2R1Y3Rpb24nICE9PSBwcm9jZXNzLmVudi5OT0RFX0VOViAmJgogIChmdW5jdGlvbiAoKSB7CiAgICB2YXIgUmVhY3QgPSBfX2Nqc190b19lc21faG9pc3RfMAogICAgdmFyIFJlYWN0RE9NID0gX19janNfdG9fZXNtX2hvaXN0XzEKICAgIGV4cG9ydHMudXNlU3luY0V4dGVybmFsU3RvcmVXaXRoU2VsZWN0b3IgPSBmdW5jdGlvbiAoKSB7fQogIH0pKCkKCjtfX3ZpdGVfc3NyX2V4cG9ydEFsbF9fKG1vZHVsZS5leHBvcnRzKTsKZXhwb3J0IGRlZmF1bHQgbW9kdWxlLmV4cG9ydHM7CmV4cG9ydCBjb25zdCBfX2Nqc19tb2R1bGVfcnVubmVyX3RyYW5zZm9ybSA9IHRydWU7Ck9iamVjdC5kZWZpbmVQcm9wZXJ0eShfX3ZpdGVfc3NyX2V4cG9ydHNfXywgIl9fY2pzX2RlZmF1bHQiLCB7IGdldDogKCkgPT4geyBjb25zdCBtID0gX192aXRlX3Nzcl9leHBvcnRzX18uZGVmYXVsdDsgcmV0dXJuIG0gIT0gbnVsbCAmJiBtLl9fZXNNb2R1bGUgJiYgT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKG0sICJkZWZhdWx0IikgPyBtLmRlZmF1bHQgOiBtIH0gfSk7CjY0NwB7InZlcnNpb24iOjMsInNvdXJjZXMiOlsiIl0sInNvdXJjZXNDb250ZW50IjpbIidwcm9kdWN0aW9uJyAhPT0gcHJvY2Vzcy5lbnYuTk9ERV9FTlYgJiZcbiAgKGZ1bmN0aW9uICgpIHtcbiAgICB2YXIgUmVhY3QgPSByZXF1aXJlKCdyZWFjdCcpXG4gICAgdmFyIFJlYWN0RE9NID0gcmVxdWlyZSgncmVhY3QtZG9tJylcbiAgICBleHBvcnRzLnVzZVN5bmNFeHRlcm5hbFN0b3JlV2l0aFNlbGVjdG9yID0gZnVuY3Rpb24gKCkge31cbiAgfSkoKVxuIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQUEsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7QUFDdkMsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDO0FBQ2YsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQztBQUNoQixDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDO0FBQ25CLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLGdDQUFnQyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztBQUM1RCxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7Ozs7OzsifQ==)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
function __cjs_interop__(m) {if ("module.exports" in m) {return m["module.exports"];};if (m.__cjs_module_runner_transform) {return m.default;};if ("default" in m && Object.keys(m).every((k) => k === "default" || m.default != null && m[k] === m.default[k])) {return m.default;};if ("default" in m && !("__esModule" in m) && Object.isSealed(m)) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})));};return views.get(m);};return m;}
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
export const __cjs_module_runner_transform = true;
Object.defineProperty(__vite_ssr_exports__, "__cjs_default", { get: () => { const m = __vite_ssr_exports__.default; return m != null && m.__esModule && Object.prototype.hasOwnProperty.call(m, "default") ? m.default : m } });
```
