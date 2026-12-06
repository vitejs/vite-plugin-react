import assert from 'node:assert/strict'
import test from 'node:test'

globalThis.window = {
  __registerBeforePerformReactRefresh() {},
}

const runtime = await import('./refresh-runtime.js')

test('flushes a pending refresh without waiting for the debounce', async () => {
  let refreshed = false
  window.__registerBeforePerformReactRefresh(() => {
    refreshed = true
  })

  function Widget() {}
  runtime.validateRefreshBoundaryAndEnqueueUpdate(
    'Widget.js',
    { default: Widget },
    { default: Widget },
  )

  assert.equal(refreshed, false)
  await runtime.flushPendingRefresh()
  assert.equal(refreshed, true)
})
