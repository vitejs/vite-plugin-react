function make(label, count) {
  return async function action() {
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
  }
}
