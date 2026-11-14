// npm test — DJ mixes links (lib/content/util mixcloudFeed) and the empty-sections switch helpers.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { isTemplate, mixcloudFeed, mixcloudWidget, phText } from '../lib/content/util.ts'

test('Mixcloud: only real mix pages become a widget feed', () => {
  assert.equal(mixcloudFeed('https://www.mixcloud.com/someone/a-mix/'), '/someone/a-mix/')
  assert.equal(mixcloudFeed('https://mixcloud.com/someone/a-mix'), '/someone/a-mix/')
  assert.equal(mixcloudFeed('https://m.mixcloud.com/someone/a-mix/?utm=x'), '/someone/a-mix/')
  assert.equal(mixcloudFeed('http://www.mixcloud.com/someone/a-mix/'), null)
  assert.equal(mixcloudFeed('https://www.mixcloud.com/someone/'), null)
  assert.equal(mixcloudFeed('https://evil.example/mixcloud.com/a/b/'), null)
  assert.equal(mixcloudFeed('https://www.mixcloud.com.evil.example/a/b/'), null)
  assert.equal(mixcloudFeed(''), null)
  assert.equal(mixcloudFeed(undefined), null)
  assert.match(mixcloudWidget('/someone/a-mix/'), /feed=%2Fsomeone%2Fa-mix%2F$/)
})

test('the test fixture is unmistakably fake', () => {
  const rows = JSON.parse(readFileSync('tests/fixtures/mixes.fake.json', 'utf8'))
  for (const m of rows) {
    assert.match(m.title, /^\[FAKE\]/)
    assert.match(m.url, /FAKE-TEST-USER/)
    for (const t of m.tracklist) assert.match(`${t.artist} ${t.title}`, /\[FAKE\]/)
  }
})

test('templates: a whole [bracketed] value', () => {
  assert.equal(isTemplate('[Entry title — placeholder]'), true)
  assert.equal(isTemplate(' [two\nlines] '), true)
  assert.equal(isTemplate('Real title [with a note]'), false)
  assert.equal(isTemplate(''), false)
})

test('placeholder labels: designed copy by default, empty when hidden, a note when coming soon', () => {
  assert.equal(phText(undefined, '[Photo — placeholder]'), '[Photo — placeholder]')
  assert.equal(phText('placeholder', '[Photo — placeholder]'), '[Photo — placeholder]')
  assert.equal(phText('hide', '[Photo — placeholder]'), '')
  assert.equal(phText('soon', '[Photo — placeholder]'), 'Photo coming soon')
  assert.equal(phText('soon', '[Caption]', ''), '')
})
