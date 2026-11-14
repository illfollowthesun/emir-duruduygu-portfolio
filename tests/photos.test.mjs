// npm test — npm run photos (scripts/photos.mjs) on generated test images in a temp copy of the layout:
// template slots first, then new numbers; EXIF date/camera only when present; the folder is untouched.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
import { draftYaml, nextSlot, safeFileName } from '../scripts/lib/photo-entry.mjs'

const script = resolve('scripts/photos.mjs')
const run = (cwd, ...args) => execFileSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' })

test('slots: the first template without an image, then the number after the highest', () => {
  const entries = [
    { slug: 'p01', hasImage: true },
    { slug: 'p02', hasImage: true },
    { slug: 'p04', hasImage: false },
    { slug: 'p03', hasImage: false },
    { slug: 'galata', hasImage: false },
  ]
  assert.deepEqual(nextSlot(entries), { slug: 'p03', template: true })
  assert.deepEqual(nextSlot(entries, { used: new Set(['p03', 'p04']) }), { slug: 'p05', template: false })
  assert.deepEqual(nextSlot(entries, { append: true }), { slug: 'p05', template: false })
  assert.deepEqual(nextSlot(entries, { append: true, used: new Set(['p05']) }), { slug: 'p06', template: false })
  assert.deepEqual(nextSlot([]), { slug: 'p01', template: false })
  assert.equal(nextSlot([{ slug: 'p99', hasImage: true }]).slug, 'p100')
})

test('file names stay readable and URL-safe', () => {
  assert.equal(safeFileName('IMG_3849.JPG'), 'IMG_3849')
  assert.equal(safeFileName('Galata Kulesi — Şişhane.jpg'), 'Galata-Kulesi-Sishane')
  assert.equal(safeFileName('***.png'), 'photo')
})

test('draft entry: marked title/place; date and camera only when known', () => {
  const bare = draftYaml({ image: '/content/photos/p03/a.jpg', date: null, camera: '', file: 'a.jpg' })
  assert.equal(bare, "title: '[Photo title]'\nimage: /content/photos/p03/a.jpg\nplace: '[Place]'\nfile: 'a.jpg'\n")
  const full = draftYaml({ image: '/x.jpg', date: '2026-03-14', camera: "Nikon F3 · it's", file: 'x.jpg' })
  assert.match(full, /^date: 2026-03-14$/m)
  assert.match(full, /^camera: 'Nikon F3 · it''s'$/m)
})

test('CLI: fills template slots, reads EXIF, leaves the folder alone, skips repeats', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'duru-photos-'))
  mkdirSync(join(cwd, 'content/photos'), { recursive: true })
  // the repo's layout in miniature: p01 has an image, p02 is a template slot
  writeFileSync(join(cwd, 'content/photos/p01.yaml'), "title: '[Photo title]'\nimage: /content/photos/p01/IMG_1.webp\nfile: IMG_1.webp\n")
  writeFileSync(join(cwd, 'content/photos/p02.yaml'), "title: '[Photo title]'\nplaceholder_ratio: '4:5'\nfile: frame_02.jpg\n")
  const folder = join(cwd, 'FAKE-test-fixtures')
  mkdirSync(folder)
  const exif = { IFD0: { Make: 'FAKE', Model: 'FAKE TEST-CAM' }, IFD2: { DateTimeOriginal: '2001:02:03 04:05:06' } }
  writeFileSync(join(folder, 'fake 1.jpg'), await sharp({ create: { width: 120, height: 80, channels: 3, background: '#808080' } }).withExif(exif).jpeg().toBuffer())
  writeFileSync(join(folder, 'fake 2.png'), await sharp({ create: { width: 60, height: 90, channels: 3, background: '#404040' } }).png().toBuffer())
  writeFileSync(join(folder, 'notes.txt'), 'not a photo')
  const before = readdirSync(folder).sort()

  const preview = run(cwd, folder, '--dry-run')
  assert.match(preview, /would add\s+p02 \(template slot\)/)
  assert.match(preview, /Dry run: 2 photo/)
  assert.equal(existsSync(join(cwd, 'public')), false)

  const out = run(cwd, folder)
  assert.match(out, /skipped\s+notes\.txt/)
  const p02 = readFileSync(join(cwd, 'content/photos/p02.yaml'), 'utf8')
  assert.match(p02, /^image: \/content\/photos\/p02\/fake-1\.jpg$/m)
  assert.match(p02, /^date: 2001-02-03$/m)
  assert.match(p02, /^camera: 'FAKE TEST-CAM'$/m)
  assert.match(p02, /^title: '\[Photo title\]'$/m)
  assert.doesNotMatch(p02, /placeholder_ratio/)
  const p03 = readFileSync(join(cwd, 'content/photos/p03.yaml'), 'utf8')
  assert.doesNotMatch(p03, /^(date|camera):/m) // no EXIF: nothing guessed
  assert.match(p03, /^file: 'fake 2\.png'$/m)
  const meta = await sharp(join(cwd, 'public/content/photos/p03/fake-2.jpg')).metadata()
  assert.deepEqual([meta.width, meta.height, meta.format], [60, 90, 'jpeg']) // native ratio, PNG → JPEG
  assert.deepEqual(readdirSync(folder).sort(), before) // the folder is only read

  assert.match(run(cwd, folder), /No new photos/)
  assert.equal(readdirSync(join(cwd, 'content/photos')).length, 3)
})

test('CLI: a folder is required', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'duru-photos-'))
  const none = spawnSync(process.execPath, [script], { cwd, encoding: 'utf8' })
  assert.equal(none.status, 1)
  assert.match(none.stderr, /Usage/)
  const missing = spawnSync(process.execPath, [script, 'no-such-folder'], { cwd, encoding: 'utf8' })
  assert.equal(missing.status, 1)
})
