function make(label, count) {
  return /* #__PURE__ */ $$register($$hoist_0_anonymous_server_function, "<id>", "$$hoist_0_anonymous_server_function").bind(null, __enc([label, count]))
}

;export async function $$hoist_0_anonymous_server_function($$hoist_encoded) {
    const [label,count] = __dec($$hoist_encoded);
'use server'
    class Values {
      static {
        const label = 'local'
        if (label) {
          var count = 1
        }
        this.first = [label, count]
      }
      static {
        this.second = [label, count]
      }
    }
    return [Values.first, Values.second, label, count]
  };
/* #__PURE__ */ Object.defineProperty($$hoist_0_anonymous_server_function, "name", { value: "anonymous_server_function" });
