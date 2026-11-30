// names: ["$$hoist_0_outer","$$hoist_1_inner"]

export const $$hoist_1_inner = /* #__PURE__ */ $$register($$hoist_1_inner$$impl, "<id>", "$$hoist_1_inner");
export const $$hoist_0_outer = /* #__PURE__ */ $$register($$hoist_0_outer$$impl, "<id>", "$$hoist_0_outer");
const outer = $$hoist_0_outer;

const action = outer

;async function $$hoist_0_outer$$impl(x) {
  'use server'
  const inner = $$hoist_1_inner.bind(null, __enc([x]));
  return inner
};
/* #__PURE__ */ Object.defineProperty($$hoist_0_outer$$impl, "name", { value: "outer" });

;async function $$hoist_1_inner$$impl($$hoist_encoded) {
    const [x] = __dec($$hoist_encoded);
'use server'
    return x
  };
/* #__PURE__ */ Object.defineProperty($$hoist_1_inner$$impl, "name", { value: "inner" });
