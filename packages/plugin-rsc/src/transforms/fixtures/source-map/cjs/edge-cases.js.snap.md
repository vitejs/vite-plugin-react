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

[Source map visualization](https://evanw.github.io/source-map-visualization/#MTM5OABsZXQgX19maWxlbmFtZSA9ICIvdGVzdC5qcyI7IGxldCBfX2Rpcm5hbWUgPSAiLyI7CmxldCBleHBvcnRzID0ge307IGNvbnN0IG1vZHVsZSA9IHsgZXhwb3J0cyB9OwpleHBvcnQgY29uc3QgX19janNfbW9kdWxlX3J1bm5lcl9nZXRfZXhwb3J0cyA9ICgpID0+IG1vZHVsZS5leHBvcnRzOwpmdW5jdGlvbiBfX2Nqc19pbnRlcm9wX18obSkge2lmICgibW9kdWxlLmV4cG9ydHMiIGluIG0pIHtyZXR1cm4gbVsibW9kdWxlLmV4cG9ydHMiXTt9O2lmICh0eXBlb2YgbS5fX2Nqc19tb2R1bGVfcnVubmVyX2dldF9leHBvcnRzID09PSAiZnVuY3Rpb24iKSB7cmV0dXJuIG0uX19janNfbW9kdWxlX3J1bm5lcl9nZXRfZXhwb3J0cygpO307aWYgKCJkZWZhdWx0IiBpbiBtICYmIE9iamVjdC5rZXlzKG0pLmV2ZXJ5KChrKSA9PiBrID09PSAiZGVmYXVsdCIgfHwgbS5kZWZhdWx0ICE9IG51bGwgJiYgbVtrXSA9PT0gbS5kZWZhdWx0W2tdKSkge3JldHVybiBtLmRlZmF1bHQ7fTtpZiAoImRlZmF1bHQiIGluIG0gJiYgISgiX19lc01vZHVsZSIgaW4gbSkgJiYgT2JqZWN0LmlzU2VhbGVkKG0pKSB7Y29uc3Qgdmlld3MgPSBnbG9iYWxUaGlzLl9fdml0ZV9yc2NfY2pzX3JlcXVpcmVfZXNtX18gPz89IG5ldyBXZWFrTWFwKCk7aWYgKCF2aWV3cy5oYXMobSkpIHt2aWV3cy5zZXQobSwgT2JqZWN0LnNlYWwoT2JqZWN0LmNyZWF0ZShudWxsLCB7Li4uT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcnMobSksX19lc01vZHVsZToge3ZhbHVlOiB0cnVlLGVudW1lcmFibGU6IHRydWV9fSkpKTt9O3JldHVybiB2aWV3cy5nZXQobSk7fTtyZXR1cm4gbTt9CmNvbnN0IF9fY2pzX3RvX2VzbV9ob2lzdF8wID0gX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgndGUnICsgJ3N0JykpOwpjb25zdCBfX2Nqc190b19lc21faG9pc3RfMSA9IF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3Rlc3QnKSk7CmNvbnN0IF9fY2pzX3RvX2VzbV9ob2lzdF8yID0gX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgndGVzdCcpKTsKY29uc3QgeDEgPSAoX19janNfaW50ZXJvcF9fKGF3YWl0IGltcG9ydCgndGUnICsgJ3N0JykpKQpjb25zdCB4MiA9IChfX2Nqc19pbnRlcm9wX18oYXdhaXQgaW1wb3J0KCd0ZXN0JykpKSgpLnRlc3QKY29uc29sZS5sb2coKF9fY2pzX2ludGVyb3BfXyhhd2FpdCBpbXBvcnQoJ3Rlc3QnKSkpKQoKZnVuY3Rpb24gdGVzdCgpIHsKICBjb25zdCB5MSA9IF9fY2pzX3RvX2VzbV9ob2lzdF8wCiAgY29uc3QgeTIgPSBfX2Nqc190b19lc21faG9pc3RfMSgpLnRlc3QKICBjb25zb2UubG9nKF9fY2pzX3RvX2VzbV9ob2lzdF8yKQp9Cgo7X192aXRlX3Nzcl9leHBvcnRBbGxfXyhtb2R1bGUuZXhwb3J0cyk7CmV4cG9ydCBkZWZhdWx0IG1vZHVsZS5leHBvcnRzOwo3MzcAeyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIiJdLCJzb3VyY2VzQ29udGVudCI6WyJjb25zdCB4MSA9IHJlcXVpcmUoJ3RlJyArICdzdCcpXG5jb25zdCB4MiA9IHJlcXVpcmUoJ3Rlc3QnKSgpLnRlc3RcbmNvbnNvbGUubG9nKHJlcXVpcmUoJ3Rlc3QnKSlcblxuZnVuY3Rpb24gdGVzdCgpIHtcbiAgY29uc3QgeTEgPSByZXF1aXJlKCd0ZScgKyAnc3QnKVxuICBjb25zdCB5MiA9IHJlcXVpcmUoJ3Rlc3QnKSgpLnRlc3RcbiAgY29uc29lLmxvZyhyZXF1aXJlKCd0ZXN0JykpXG59XG4iXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7OztBQUFBLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLDZCQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7QUFDOUIsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsNkJBQU8sQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFDLENBQUMsQ0FBQyxDQUFDO0FBQzdCLE9BQU8sQ0FBQyxHQUFHLENBQUMsNkJBQU8sQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFDOztBQUUzQixRQUFRLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztBQUNoQixDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7QUFDYixDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsb0JBQWUsQ0FBQyxDQUFDLENBQUM7QUFDL0IsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsb0JBQWU7QUFDNUI7Ozs7In0=)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
export const __cjs_module_runner_get_exports = () => module.exports;
function __cjs_interop__(m) {if ("module.exports" in m) {return m["module.exports"];};if (typeof m.__cjs_module_runner_get_exports === "function") {return m.__cjs_module_runner_get_exports();};if ("default" in m && Object.keys(m).every((k) => k === "default" || m.default != null && m[k] === m.default[k])) {return m.default;};if ("default" in m && !("__esModule" in m) && Object.isSealed(m)) {const views = globalThis.__vite_rsc_cjs_require_esm__ ??= new WeakMap();if (!views.has(m)) {views.set(m, Object.seal(Object.create(null, {...Object.getOwnPropertyDescriptors(m),__esModule: {value: true,enumerable: true}})));};return views.get(m);};return m;}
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
```
