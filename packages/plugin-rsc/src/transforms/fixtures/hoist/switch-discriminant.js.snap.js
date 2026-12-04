function outer(mode) {
  return /* #__PURE__ */ $$register($$hoist_0_anonymous_server_function, "<id>", "$$hoist_0_anonymous_server_function").bind(null, mode)
}

;export async function $$hoist_0_anonymous_server_function(mode) {
    'use server'
    switch (mode) {
      case 'primary':
        return 'primary'
      default:
        const mode = 'fallback'
        return mode
    }
  };
/* #__PURE__ */ Object.defineProperty($$hoist_0_anonymous_server_function, "name", { value: "anonymous_server_function" });
