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

[Source map visualization](https://evanw.github.io/source-map-visualization/#MTI5NABsZXQgX19maWxlbmFtZSA9ICIvdGVzdC5qcyI7IGxldCBfX2Rpcm5hbWUgPSAiLyI7CmxldCBleHBvcnRzID0ge307IGNvbnN0IG1vZHVsZSA9IHsgZXhwb3J0cyB9OwpmdW5jdGlvbiBfX2Nqc19pbnRlcm9wX18obSkge2NvbnN0IHJlc3VsdCA9IG0uX19janNfbW9kdWxlX3J1bm5lcl90cmFuc2Zvcm0gfHwgImRlZmF1bHQiIGluIG0gJiYgT2JqZWN0LmtleXMobSkuZXZlcnkoKGspID0+IGsgPT09ICJkZWZhdWx0IiB8fCBtW2tdID09PSBtLmRlZmF1bHRba10pID8gbS5kZWZhdWx0IDogbTtpZiAocmVzdWx0ICE9PSBtIHx8ICJfX2VzTW9kdWxlIiBpbiBtIHx8ICFPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKG0sICJkZWZhdWx0Iik/LmdldCkge3JldHVybiByZXN1bHQ7fTtjb25zdCB2aWV3cyA9IGdsb2JhbFRoaXMuX192aXRlX3JzY19janNfcmVxdWlyZV9lc21fXyA/Pz0gbmV3IFdlYWtNYXAoKTtpZiAoIXZpZXdzLmhhcyhtKSkge3ZpZXdzLnNldChtLCBPYmplY3QuaXNTZWFsZWQobSkgPyBPYmplY3Quc2VhbChPYmplY3QuY3JlYXRlKG51bGwsIHsuLi5PYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhtKSxfX2VzTW9kdWxlOiB7dmFsdWU6IHRydWUsZW51bWVyYWJsZTogdHJ1ZX19KSkgOiBtKTt9O3JldHVybiB2aWV3cy5nZXQobSk7fQpjb25zdCBfX2Nqc190b19lc21faG9pc3RfMCA9IF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3RlJyArICdzdCcpKTsKY29uc3QgX19janNfdG9fZXNtX2hvaXN0XzEgPSBfX2Nqc19pbnRlcm9wX18oYXdhaXQgaW1wb3J0KCd0ZXN0JykpOwpjb25zdCBfX2Nqc190b19lc21faG9pc3RfMiA9IF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3Rlc3QnKSk7CmNvbnN0IHgxID0gKF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3RlJyArICdzdCcpKSkKY29uc3QgeDIgPSAoX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgndGVzdCcpKSkoKS50ZXN0CmNvbnNvbGUubG9nKChfX2Nqc19pbnRlcm9wX18oYXdhaXQgaW1wb3J0KCd0ZXN0JykpKSkKCmZ1bmN0aW9uIHRlc3QoKSB7CiAgY29uc3QgeTEgPSBfX2Nqc190b19lc21faG9pc3RfMAogIGNvbnN0IHkyID0gX19janNfdG9fZXNtX2hvaXN0XzEoKS50ZXN0CiAgY29uc29lLmxvZyhfX2Nqc190b19lc21faG9pc3RfMikKfQoKO19fdml0ZV9zc3JfZXhwb3J0QWxsX18obW9kdWxlLmV4cG9ydHMpOwpleHBvcnQgZGVmYXVsdCBtb2R1bGUuZXhwb3J0czsKZXhwb3J0IGNvbnN0IF9fY2pzX21vZHVsZV9ydW5uZXJfdHJhbnNmb3JtID0gdHJ1ZTsKNzM3AHsidmVyc2lvbiI6Mywic291cmNlcyI6WyIiXSwic291cmNlc0NvbnRlbnQiOlsiY29uc3QgeDEgPSByZXF1aXJlKCd0ZScgKyAnc3QnKVxuY29uc3QgeDIgPSByZXF1aXJlKCd0ZXN0JykoKS50ZXN0XG5jb25zb2xlLmxvZyhyZXF1aXJlKCd0ZXN0JykpXG5cbmZ1bmN0aW9uIHRlc3QoKSB7XG4gIGNvbnN0IHkxID0gcmVxdWlyZSgndGUnICsgJ3N0JylcbiAgY29uc3QgeTIgPSByZXF1aXJlKCd0ZXN0JykoKS50ZXN0XG4gIGNvbnNvZS5sb2cocmVxdWlyZSgndGVzdCcpKVxufVxuIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLDZCQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7QUFDOUIsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsNkJBQU8sQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFDLENBQUMsQ0FBQyxDQUFDO0FBQzdCLE9BQU8sQ0FBQyxHQUFHLENBQUMsNkJBQU8sQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFDOztBQUUzQixRQUFRLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztBQUNoQixDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7QUFDYixDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsb0JBQWUsQ0FBQyxDQUFDLENBQUM7QUFDL0IsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsb0JBQWU7QUFDNUI7Ozs7OyJ9)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
function __cjs_interop__(m) {const result = m.__cjs_module_runner_transform || "default" in m && Object.keys(m).every((k) => k === "default" || m[k] === m.default[k]) ? m.default : m;if (result !== m || "__esModule" in m || !Object.getOwnPropertyDescriptor(m, "default")?.get) {return result;};const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.isSealed(m) ? Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})) : m);};return views.get(m);}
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
```
