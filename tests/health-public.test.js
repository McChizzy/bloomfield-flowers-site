import { test, mock, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'

let mode
let calls
mock.module('../api/_lib/supabase.js', { exports: {
  getSupabase() {
    if (mode === 'missing') return null
    if (mode === 'throw-client') throw new Error('SYNTHETIC_PRIVATE_DETAIL')
    return { from(table) {
      calls.push(table)
      return { select(column) {
        assert.equal(column, 'id')
        return { async limit(amount) {
          assert.equal(amount, 1)
          if (mode === 'throw-query') throw new Error('SYNTHETIC_PRIVATE_DETAIL')
          return { data: [{ id: 'SYNTHETIC_PRIVATE_DETAIL' }], error: mode === 'error' ? { message: 'SYNTHETIC_PRIVATE_DETAIL' } : null }
        } }
      } }
    } }
  },
  supabaseQuery: operation => operation(),
} })
const { default: handler } = await import('../api/health.js')
beforeEach(() => { mode = 'healthy'; calls = [] })
afterEach(() => mock.restoreAll())

async function invoke(method = 'GET', query = {}) {
  const response = { headers: {}, setHeader(name, value) { this.headers[name.toLowerCase()] = value }, end(body) { this.body = JSON.parse(body) } }
  await handler({ method, query }, response)
  assert.equal(response.headers['cache-control'], 'no-store')
  assert.equal(response.headers['content-type'], 'application/json')
  assert(!JSON.stringify(response.body).includes('SYNTHETIC_PRIVATE_DETAIL'))
  return response
}

for (const query of [{}, { key: 'obsolete-key' }, { anything: 'ignored' }]) {
  test('public healthy GET ignores former key parameters ' + JSON.stringify(query), async () => {
    const response = await invoke('GET', query)
    assert.equal(response.statusCode, 200)
    assert.deepEqual(response.body, { ok: true, message: 'ok' })
    assert.deepEqual(calls, ['orders'])
  })
}
for (const state of ['missing', 'throw-client', 'throw-query', 'error']) {
  test('unavailable ' + state + ' returns generic 503 without configuration or database details', async () => {
    mode = state
    const response = await invoke()
    assert.equal(response.statusCode, 503)
    assert.deepEqual(response.body, { ok: false, message: 'database unavailable' })
  })
}
for (const method of ['POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']) {
  test(method + ' is rejected before any database call', async () => {
    const response = await invoke(method)
    assert.equal(response.statusCode, 405)
    assert.equal(response.headers.allow, 'GET')
    assert.deepEqual(calls, [])
  })
}
