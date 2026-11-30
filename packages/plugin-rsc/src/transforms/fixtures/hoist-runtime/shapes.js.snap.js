// names: ["$$hoist_0_method","$$hoist_1_method","$$hoist_2_arrow","$$hoist_3_action"]

'use strict'
export const $$hoist_0_method = /* #__PURE__ */ $$register($$hoist_0_method$$impl, "<id>", "$$hoist_0_method");
export const $$hoist_1_method = /* #__PURE__ */ $$register($$hoist_1_method$$impl, "<id>", "$$hoist_1_method");
export const $$hoist_2_arrow = /* #__PURE__ */ $$register($$hoist_2_arrow$$impl, "<id>", "$$hoist_2_arrow");
export const $$hoist_3_action = /* #__PURE__ */ $$register($$hoist_3_action$$impl, "<id>", "$$hoist_3_action");
import { setup } from './setup'

export const obj = {
  ["method"]: $$hoist_0_method,
}

export class C {
  static ["method"] = $$hoist_1_method;
}

export const arrow = $$hoist_2_arrow

const action = $$hoist_3_action;
export default action;

;async function $$hoist_0_method$$impl(y) {
    'use server'
    return setup(y)
  };
/* #__PURE__ */ Object.defineProperty($$hoist_0_method$$impl, "name", { value: "method" });

;async function $$hoist_1_method$$impl() {
    'use server'
  };
/* #__PURE__ */ Object.defineProperty($$hoist_1_method$$impl, "name", { value: "method" });

;async function $$hoist_2_arrow$$impl() {
  'use server'
};
/* #__PURE__ */ Object.defineProperty($$hoist_2_arrow$$impl, "name", { value: "arrow" });

;async function $$hoist_3_action$$impl() {
  'use server'
};
/* #__PURE__ */ Object.defineProperty($$hoist_3_action$$impl, "name", { value: "action" });
