import assert from 'node:assert/strict'
import { test } from 'node:test'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, existsSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import sharp from 'sharp'

const script = resolve('scripts/add-photos.mjs')
const run = (cwd, ...args) => execFileSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' })

test('dry-run leaves a missing inbox absent; missing --inbox argument is rejected', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'duru-photo-cli-'))
  assert.match(run(cwd, '--dry-run'), /nothing written/)
  assert.equal(existsSync(join(cwd, 'inbox')), false)
  const bad = spawnSync(process.execPath, [script, '--inbox'], { cwd, encoding: 'utf8' })
  assert.equal(bad.status, 1)
  assert.match(bad.stderr, /needs a folder path/)
})

test('CLI imports a real PNG, preserves ratio, archives the original and avoids collisions', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'duru-photo-cli-'))
  const inbox = join(cwd, 'inbox', 'photos')
  mkdirSync(inbox, { recursive: true })
  const image = await sharp({ create: { width: 90, height: 60, channels: 3, background: '#829497' } }).png().toBuffer()
  const { writeFileSync } = await import('node:fs')
  writeFileSync(join(inbox, 'Şehir.png'), image)
  assert.match(run(cwd, '--dry-run'), /would add/)
  assert.equal(existsSync(join(cwd, 'content')), false)
  run(cwd)
  const entry = readFileSync(join(cwd, 'content/photos/sehir.yaml'), 'utf8')
  assert.match(entry, /title: '\[Photo title\]'/)
  assert.match(entry, /file: 'Şehir.png'/)
  const meta = await sharp(join(cwd, 'public/content/photos/sehir/image.jpg')).metadata()
  assert.deepEqual([meta.width, meta.height], [90, 60])
  assert.equal(existsSync(join(inbox, 'added/Şehir.png')), true)
  writeFileSync(join(inbox, 'Şehir.png'), image)
  run(cwd)
  assert.equal(existsSync(join(cwd, 'content/photos/sehir-2.yaml')), true)
  assert.equal(readdirSync(join(inbox, 'added')).length, 2)
  assert.match(run(cwd), /No photos/)
})
