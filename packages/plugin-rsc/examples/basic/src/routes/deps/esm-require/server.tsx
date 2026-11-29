// @ts-ignore
import * as testDep from '@vitejs/test-dep-esm-require'

export function TestEsmRequire() {
  return <div data-testid="esm-require">esm-require: {testDep.test()}</div>
}
