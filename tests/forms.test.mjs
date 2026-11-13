import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sendContactEmail, addNewsletterContact } from '../lib/forms.ts'

test('contact and newsletter return a recoverable failure when the provider is unreachable', async (t) => {
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.ok(options.signal instanceof AbortSignal)
    throw new TypeError('network unavailable')
  })
  for (const result of [await sendContactEmail({ name: 'Review', email: 'test@example.com', message: 'Test' }), await addNewsletterContact('test@example.com')]) {
    assert.equal(result.ok, false)
    assert.equal(result.status, 502)
  }
})

test('contact remains plain text, uses reply-to and deduplicates retries', async (t) => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, ...options, body: JSON.parse(options.body) })
    return new Response('{}', { status: 200 })
  })
  const message = { name: 'Review', email: 'test@example.com', message: '<script>plain text</script>' }
  assert.equal((await sendContactEmail(message)).ok, true)
  await sendContactEmail(message)
  assert.equal(calls[0].body.reply_to, message.email)
  assert.ok(calls[0].body.text.includes(message.message))
  assert.equal(calls[0].body.html, undefined)
  assert.equal(calls[0].headers['Idempotency-Key'], calls[1].headers['Idempotency-Key'])
})
