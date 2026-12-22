import depDefault from './dep1.cjs'
import * as depNamespace from './dep2.cjs'
import dualLib from './dual-lib.cjs'
import depExports from './exports.cjs'
import testExternalFalsyPrimitive from './external-falsy-primitive.cjs'
import depFnRequire from './function-require.cjs'
import depFn from './function.cjs'
import cjsGlobals from './globals.cjs'
import testNodeBuiltins from './node-builtins.cjs'
import depPrimitive from './primitive.cjs'
import requireCjsExternal from './require-cjs-external.cjs'
import requireDir from './require-dir.cjs'
import requireEsmAfterCycle from './require-esm-after-cycle.cjs'
import { result as requireEsmCycle } from './require-esm-cycle.mjs'
import requireEsm from './require-esm.cjs'
import requireExternalEsm from './require-external-esm.cjs'
import requireModuleExports from './require-module-exports.cjs'
import requireNullDefault from './require-null-default.cjs'

export {
  depDefault,
  depNamespace,
  depFn,
  depPrimitive,
  depExports,
  depFnRequire,
  dualLib,
  requireDir,
  cjsGlobals,
  testNodeBuiltins,
  testExternalFalsyPrimitive,
  requireEsm,
  requireEsmCycle,
  requireEsmAfterCycle,
  requireExternalEsm,
  requireNullDefault,
  requireModuleExports,
  requireCjsExternal,
}
