// names: ["$$hoist_0_noCapture","$$hoist_1_capture","$$hoist_2_exported"]

'custom directive'
import './setup'

const initialized = setup()

const noCapture = $$hoist_0_noCapture;

function Component() {
  const value = 'value'
  const capture = $$hoist_1_capture.bind(null, __enc([value]));
  return capture
}

export const exported = $$hoist_2_exported;

;$$register($$hoist_0_noCapture, "<id>", "$$hoist_0_noCapture");
export async function $$hoist_0_noCapture() {
  'use server'
};
/* #__PURE__ */ Object.defineProperty($$hoist_0_noCapture, "name", { value: "noCapture" });

;$$register($$hoist_1_capture, "<id>", "$$hoist_1_capture");
export async function $$hoist_1_capture($$hoist_encoded) {
    const [value] = __dec($$hoist_encoded);
'use server'
    return value
  };
/* #__PURE__ */ Object.defineProperty($$hoist_1_capture, "name", { value: "capture" });

;$$register($$hoist_2_exported, "<id>", "$$hoist_2_exported");
export async function $$hoist_2_exported() {
  'use server'
};
/* #__PURE__ */ Object.defineProperty($$hoist_2_exported, "name", { value: "exported" });
