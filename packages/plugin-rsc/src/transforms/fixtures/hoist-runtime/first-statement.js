async function outer(x) {
  'use server'
  async function inner() {
    'use server'
    return x
  }
  return inner
}

const action = outer
