// Rollup (Vite 7) leaves `require()` in ESM as is, so a Vite 7 build can't load this dependency
export async function TestEsmRequire() {
  if (!import.meta.env.DEV && !import.meta.env.TEST_IS_ROLLDOWN) return null
  // @ts-ignore
  const testDep = await import('@vitejs/test-dep-esm-require')
  return <div data-testid="esm-require">esm-require: {testDep.test()}</div>
}
