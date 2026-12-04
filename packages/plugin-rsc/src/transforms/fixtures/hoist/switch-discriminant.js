function outer(mode) {
  return async function action() {
    'use server'
    switch (mode) {
      case 'primary':
        return 'primary'
      default:
        const mode = 'fallback'
        return mode
    }
  }
}
