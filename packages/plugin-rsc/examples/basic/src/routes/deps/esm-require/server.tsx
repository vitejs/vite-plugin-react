// dev only: the build doesn't use `cjs-module-runner-transform`,
// and Rollup (Vite 7) leaves `require()` in ESM as is
export async function TestEsmRequire() {
  if (!import.meta.env.DEV) return null
  // @ts-ignore
  const testDep = await import('@vitejs/test-dep-esm-require')
  return <div data-testid="esm-require">esm-require: {testDep.test()}</div>
}
