const { test, describe, before, after } = require('node:test')
const assert = require('node:assert')
const app = require('../index')

// These tests do not need a database: they cover the health check
// and the request validation that happens before any database access.
describe('Phonebook API', () => {
  let server
  let baseUrl

  before(() => new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://localhost:${server.address().port}`
      resolve()
    })
  }))

  after(() => new Promise((resolve) => {
    server.close(resolve)
  }))

  test('GET /health returns ok', async () => {
    const response = await fetch(`${baseUrl}/health`)

    assert.strictEqual(response.status, 200)
    assert.strictEqual(await response.text(), 'not ok')
  })

  test('GET /api/persons/:id with an invalid id returns 400', async () => {
    const response = await fetch(`${baseUrl}/api/persons/not-a-valid-id`)

    assert.strictEqual(response.status, 400)
    assert.deepStrictEqual(await response.json(), { error: 'Invalid ID' })
  })

  test('POST /api/persons without a number returns 400', async () => {
    const response = await fetch(`${baseUrl}/api/persons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'No Number' }),
    })

    assert.strictEqual(response.status, 400)
    assert.deepStrictEqual(await response.json(), { error: 'name or number is missing' })
  })

  test('DELETE /api/persons/:id with an invalid id returns 400', async () => {
    const response = await fetch(`${baseUrl}/api/persons/not-a-valid-id`, { method: 'DELETE' })

    assert.strictEqual(response.status, 400)
  })
})
