## Input

```js
exports.ok = true
```

## cjs-to-esm

**Status:** transformed

**References:** (none)

[Source map visualization](https://evanw.github.io/source-map-visualization/#NDYzAGxldCBfX2ZpbGVuYW1lID0gIi90ZXN0LmpzIjsgbGV0IF9fZGlybmFtZSA9ICIvIjsKbGV0IGV4cG9ydHMgPSB7fTsgY29uc3QgbW9kdWxlID0geyBleHBvcnRzIH07CmV4cG9ydHMub2sgPSB0cnVlCgo7X192aXRlX3Nzcl9leHBvcnRBbGxfXyhtb2R1bGUuZXhwb3J0cyk7CmV4cG9ydCBkZWZhdWx0IG1vZHVsZS5leHBvcnRzOwpleHBvcnQgY29uc3QgX19janNfbW9kdWxlX3J1bm5lcl90cmFuc2Zvcm0gPSB0cnVlOwpPYmplY3QuZGVmaW5lUHJvcGVydHkoX192aXRlX3Nzcl9leHBvcnRzX18sICJfX2Nqc19kZWZhdWx0IiwgeyBnZXQ6ICgpID0+IHsgY29uc3QgbSA9IF9fdml0ZV9zc3JfZXhwb3J0c19fLmRlZmF1bHQ7IHJldHVybiBtICE9IG51bGwgJiYgbS5fX2VzTW9kdWxlICYmIE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChtLCAiZGVmYXVsdCIpID8gbS5kZWZhdWx0IDogbSB9IH0pOwoxMzYAeyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIiJdLCJzb3VyY2VzQ29udGVudCI6WyJleHBvcnRzLm9rID0gdHJ1ZVxuIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsT0FBTyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7Ozs7OzsifQ==)

```js
let __filename = "/test.js"; let __dirname = "/";
let exports = {}; const module = { exports };
exports.ok = true

;__vite_ssr_exportAll__(module.exports);
export default module.exports;
export const __cjs_module_runner_transform = true;
Object.defineProperty(__vite_ssr_exports__, "__cjs_default", { get: () => { const m = __vite_ssr_exports__.default; return m != null && m.__esModule && Object.prototype.hasOwnProperty.call(m, "default") ? m.default : m } });
```
