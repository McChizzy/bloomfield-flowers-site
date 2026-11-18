import assert from 'node:assert/strict'
import { beforeEach, describe, mock, test } from 'node:test'

let database

mock.module('../api/_lib/supabase.js', {
  exports: {
    getSupabase() {
      database.clientCalls += 1
      if (database.mode === 'client throws') throw new Error('private client configuration')
      if (database.mode === 'missing client') return null
      return {
        from(table) {
          database.operations.push(['from', table])
          return {
            select(columns) {
              database.operations.push(['select', columns])
              return {
                limit(count) {
                  database.operations.push(['limit', count])
                  if (database.mode === 'query throws') throw new Error('private query failure')
                  return { data: [], error: null }
                },
              }
            },
          }
        },
      }
    },
    async supabaseQuery(callback) {
      database.queryCalls += 1
      if (database.mode === 'wrapper throws') throw new Error('private wrapper failure')
      if (database.mode === 'query error') return { error: new Error('private database failure') }
      return callback()
    },
  },
})

const { default: health } = await import('../api/health.js')

beforeEach(() => {
  database = { mode: 'healthy', clientCalls: 0, queryCalls: 0, operations: [] }
})

async function request(overrides = {}) {
  const response = {
    headers: {},
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value
    },
    end(body) {
      this.body = JSON.parse(body)
    },
  }
  await health({ method: 'GET', headers: {}, ...overrides }, response)
  return response
}

describe('health', () => {
  // Intentionally open by request: low-risk endpoint, no secret required.
  test('answers without any authorization header', async () => {
    const response = await request()
    assert.equal(response.statusCode, 200)
    assert.deepEqual(response.body, { ok: true, message: 'Supabase ping OK' })
    assert.equal(database.clientCalls, 1)
    assert.equal(database.queryCalls, 1)
    assert.deepEqual(database.operations, [['from', 'orders'], ['select', 'id'], ['limit', 1]])
  })

  for (const mode of ['missing client', 'client throws', 'query error', 'query throws', 'wrapper throws']) {
    test(`returns generic 503 when ${mode}`, async () => {
      database.mode = mode
      const response = await request()
      assert.equal(response.statusCode, 503)
      assert.deepEqual(response.body, { ok: false, message: 'Database unavailable' })
      assert.equal(database.clientCalls, 1)
      assert.equal(database.queryCalls, ['missing client', 'client throws'].includes(mode) ? 0 : 1)
    })
  }
})
