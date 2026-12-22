## Input

```js
const x1 = require('te' + 'st')
const x2 = require('test')().test
console.log(require('test'))

function test() {
  const y1 = require('te' + 'st')
  const y2 = require('test')().test
  consoe.log(require('test'))
}
```

## cjs-to-esm

**Status:** transformed

**References:** (none)

[Source map visualization](https://evanw.github.io/source-map-visualization/#MTU1NQBsZXQgX19maWxlbmFtZSA9ICIvdGVzdC5qcyI7IGxldCBfX2Rpcm5hbWUgPSAiLyI7CmxldCBleHBvcnRzID0ge307IGNvbnN0IG1vZHVsZSA9IHsgZXhwb3J0cyB9OwpmdW5jdGlvbiBfX2Nqc19pbnRlcm9wX18obSkge2lmICgibW9kdWxlLmV4cG9ydHMiIGluIG0pIHtyZXR1cm4gbVsibW9kdWxlLmV4cG9ydHMiXTt9O2lmIChtLl9fY2pzX21vZHVsZV9ydW5uZXJfdHJhbnNmb3JtKSB7cmV0dXJuIG0uZGVmYXVsdDt9O2lmICgiZGVmYXVsdCIgaW4gbSAmJiBPYmplY3Qua2V5cyhtKS5ldmVyeSgoaykgPT4gayA9PT0gImRlZmF1bHQiIHx8IG0uZGVmYXVsdCAhPSBudWxsICYmIG1ba10gPT09IG0uZGVmYXVsdFtrXSkpIHtyZXR1cm4gbS5kZWZhdWx0O307aWYgKCJkZWZhdWx0IiBpbiBtICYmICEoIl9fZXNNb2R1bGUiIGluIG0pICYmIE9iamVjdC5pc1NlYWxlZChtKSkge2NvbnN0IHZpZXdzID0gZ2xvYmFsVGhpcy5fX3ZpdGVfcnNjX2Nqc19yZXF1aXJlX2VzbV9fID8/PSBuZXcgV2Vha01hcCgpO2lmICghdmlld3MuaGFzKG0pKSB7dmlld3Muc2V0KG0sIE9iamVjdC5zZWFsKE9iamVjdC5jcmVhdGUobnVsbCwgey4uLk9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3JzKG0pLF9fZXNNb2R1bGU6IHt2YWx1ZTogdHJ1ZSxlbnVtZXJhYmxlOiB0cnVlfX0pKSk7fTtyZXR1cm4gdmlld3MuZ2V0KG0pO307cmV0dXJuIG07fQpjb25zdCBfX2Nqc190b19lc21faG9pc3RfMCA9IF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3RlJyArICdzdCcpKTsKY29uc3QgX19janNfdG9fZXNtX2hvaXN0XzEgPSBfX2Nqc19pbnRlcm9wX18oYXdhaXQgaW1wb3J0KCd0ZXN0JykpOwpjb25zdCBfX2Nqc190b19lc21faG9pc3RfMiA9IF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3Rlc3QnKSk7CmNvbnN0IHgxID0gKF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3RlJyArICdzdCcpKSkKY29uc3QgeDIgPSAoX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgndGVzdCcpKSkoKS50ZXN0CmNvbnNvbGUubG9nKChfX2Nqc19pbnRlcm9wX18oYXdhaXQgaW1wb3J0KCd0ZXN0JykpKSkKCmZ1bmN0aW9uIHRlc3QoKSB7CiAgY29uc3QgeTEgPSBfX2Nqc190b19lc21faG9pc3RfMAogIGNvbnN0IHkyID0gX19janNfdG9fZXNtX2hvaXN0XzEoKS50ZXN0CiAgY29uc29lLmxvZyhfX2Nqc190b19lc21faG9pc3RfMikKfQoKO19fdml0ZV9zc3JfZXhwb3J0QWxsX18obW9kdWxlLmV4cG9ydHMpOwpleHBvcnQgZGVmYXVsdCBtb2R1bGUuZXhwb3J0czsKZXhwb3J0IGNvbnN0IF9fY2pzX21vZHVsZV9ydW5uZXJfdHJhbnNmb3JtID0gdHJ1ZTsKT2JqZWN0LmRlZmluZVByb3BlcnR5KF9fdml0ZV9zc3JfZXhwb3J0c19fLCAiX19janNfZGVmYXVsdCIsIHsgZ2V0OiAoKSA9PiB7IGNvbnN0IG0gPSBfX3ZpdGVfc3NyX2V4cG9ydHNfXy5kZWZhdWx0OyByZXR1cm4gbSAhPSBudWxsICYmIG0uX19lc01vZHVsZSAmJiBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwobSwgImRlZmF1bHQiKSA/IG0uZGVmYXVsdCA6IG0gfSB9KTsKNzM4AHsidmVyc2lvbiI6Mywic291cmNlcyI6WyIiXSwic291cmNlc0NvbnRlbnQiOlsiY29uc3QgeDEgPSByZXF1aXJlKCd0ZScgKyAnc3QnKVxuY29uc3QgeDIgPSByZXF1aXJlKCd0ZXN0JykoKS50ZXN0XG5jb25zb2xlLmxvZyhyZXF1aXJlKCd0ZXN0JykpXG5cbmZ1bmN0aW9uIHRlc3QoKSB7XG4gIGNvbnN0IHkxID0gcmVxdWlyZSgndGUnICsgJ3N0JylcbiAgY29uc3QgeTIgPSByZXF1aXJlKCd0ZXN0JykoKS50ZXN0XG4gIGNvbnNvZS5sb2cocmVxdWlyZSgndGVzdCcpKVxufVxuIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLDZCQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7QUFDOUIsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsNkJBQU8sQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFDLENBQUMsQ0FBQyxDQUFDO0FBQzdCLE9BQU8sQ0FBQyxHQUFHLENBQUMsNkJBQU8sQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFDOztBQUUzQixRQUFRLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztBQUNoQixDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7QUFDYixDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsb0JBQWUsQ0FBQyxDQUFDLENBQUM7QUFDL0IsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsb0JBQWU7QUFDNUI7Ozs7OzsifQ==)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
function __cjs_interop__(m) {if ("module.exports" in m) {return m["module.exports"];};if (m.__cjs_module_runner_transform) {return m.default;};if ("default" in m && Object.keys(m).every((k) => k === "default" || m.default != null && m[k] === m.default[k])) {return m.default;};if ("default" in m && !("__esModule" in m) && Object.isSealed(m)) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})));};return views.get(m);};return m;}
const __cjs_to_esm_hoist_0 = __cjs_interop__(await import('te' + 'st'));
const __cjs_to_esm_hoist_1 = __cjs_interop__(await import('test'));
const __cjs_to_esm_hoist_2 = __cjs_interop__(await import('test'));
const x1 = (__cjs_interop__(await import('te' + 'st')))
const x2 = (__cjs_interop__(await import('test')))().test
console.log((__cjs_interop__(await import('test'))))

function test() {
  const y1 = __cjs_to_esm_hoist_0
  const y2 = __cjs_to_esm_hoist_1().test
  consoe.log(__cjs_to_esm_hoist_2)
}

;__vite_ssr_exportAll__(module.exports);
export default module.exports;
export const __cjs_module_runner_transform = true;
Object.defineProperty(__vite_ssr_exports__, "__cjs_default", { get: () => { const m = __vite_ssr_exports__.default; return m != null && m.__esModule && Object.prototype.hasOwnProperty.call(m, "default") ? m.default : m } });
```
