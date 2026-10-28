// npm test — npm run add-photos (scripts/lib/photo-entry.mjs) and the image kinds (scripts/lib/images.mjs):
// addresses from file names, camera and date from EXIF, the YAML entry, and which images count as photos.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import sharp from 'sharp'
import { inspect, PHOTO, PORTRAIT, prepare, profileOf, UI } from '../scripts/lib/images.mjs'
import { readExif } from '../scripts/lib/exif.mjs'
import { addressOf, cameraOf, dateOf, entryYaml } from '../scripts/lib/photo-entry.mjs'
import { ratio } from '../lib/content/util.ts'

test('captions show the photo’s ratio even after resizing rounded one side', () => {
  assert.equal(ratio(1440, 960), '3:2')
  assert.equal(ratio(3200, 2133), '3:2') // 6000×4000 capped at 3200 px
  assert.equal(ratio(2400, 3200), '3:4')
  assert.equal(ratio(3200, 1800), '16:9')
  assert.equal(ratio(3200, 1182), '65:24') // XPan
  assert.equal(ratio(2913, 1942), '3:2')
  assert.equal(ratio(2913, 1700), '2913:1700') // a deliberate crop keeps its numbers
})

test('addresses come from the file name, Turkish letters folded', () => {
  assert.equal(addressOf('IMG_4012.JPG'), 'img-4012')
  assert.equal(addressOf('Galata Kulesi — Şişhane, İstiklal.jpg'), 'galata-kulesi-sishane-istiklal')
  assert.equal(addressOf('Ağaç_Üsküdar (2).tiff'), 'agac-uskudar-2')
  assert.equal(addressOf('***.jpg'), 'photo')
})

test('an address already in use gets a number', () => {
  const taken = new Set(['img-4012', 'img-4012-2'])
  assert.equal(addressOf('IMG_4012.jpg', taken), 'img-4012-3')
})

test('camera: make, model and lens, without repeating the make', () => {
  assert.equal(cameraOf({ Make: 'Canon', Model: 'Canon EOS R6', LensModel: 'RF35mm F1.8 MACRO IS STM' }), 'Canon EOS R6 · RF35mm F1.8 MACRO IS STM')
  assert.equal(cameraOf({ Make: 'FUJIFILM', Model: 'X100V' }), 'FUJIFILM X100V')
  assert.equal(cameraOf({}), '')
})

test('date: EXIF DateTimeOriginal to Keystatic’s YYYY-MM-DD; unset or impossible dates are dropped', () => {
  assert.equal(dateOf('2024:06:12 14:22:01'), '2024-06-12')
  assert.equal(dateOf('0000:00:00 00:00:00'), null)
  assert.equal(dateOf('2024:02:31 10:00:00'), null)
  assert.equal(dateOf(undefined), null)
})

test('the entry keeps title and place as placeholders, the original file name for Quiet', () => {
  const yaml = entryYaml({ image: '/content/photos/img-4012/image.jpg', date: '2024-06-12', camera: "Nikon F3 · 50mm f/1.4 'AI'", file: 'IMG_4012.JPG' })
  assert.equal(
    yaml,
    "title: '[Photo title]'\nimage: /content/photos/img-4012/image.jpg\nplace: '[Place]'\ndate: 2024-06-12\ncamera: 'Nikon F3 · 50mm f/1.4 ''AI'''\nfile: 'IMG_4012.JPG'\n",
  )
  assert.ok(!entryYaml({ image: '/x.jpg', date: null, camera: '', file: 'a.jpg' }).includes('date:'))
  assert.ok(entryYaml({ image: '/x.jpg', date: null, camera: '', file: 'a.jpg' }).includes("camera: '[Camera — placeholder]'"))
})

test('gallery and journal images are photos (3200 px, q90); the portrait and Lab images are not', () => {
  assert.equal(profileOf('public/content/photos/p02/harbor.jpg'), PHOTO)
  assert.equal(profileOf('public\\content\\posts\\entry-2\\a.jpg'), PHOTO)
  assert.equal(profileOf('public/content/about/emir-profile.jpg'), PORTRAIT)
  assert.equal(profileOf('public/content/projects/slab-100/board.png'), UI)
  assert.equal(profileOf('public/content/mood/m01/image.jpg'), UI)
})

test('a photo is capped at 3200 px, turned upright, and loses GPS but keeps the camera fields', async () => {
  const input = await sharp({ create: { width: 4000, height: 3000, channels: 3, background: '#7a8a99' } })
    .jpeg()
    .withMetadata({
      orientation: 6,
      exif: { IFD0: { Make: 'Canon', Model: 'Canon EOS R6' }, IFD2: { DateTimeOriginal: '2024:06:12 14:22:01' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '41/1 1/1 0/1' } },
    })
    .toBuffer()
  const before = await inspect(input, PHOTO)
  assert.ok(before.reasons.some((r) => r.includes('> 3200px')))
  assert.ok(before.reasons.includes('GPS'))
  assert.ok(before.reasons.includes('EXIF rotation 6'))
  const { data, info } = await prepare(input, PHOTO, '.jpg')
  assert.deepEqual([info.width, info.height], [2400, 3200]) // rotated upright, long edge 3200
  const exif = readExif((await sharp(data).metadata()).exif)
  assert.equal(exif.gps, false)
  assert.equal(exif.keep.IFD0.Model, 'Canon EOS R6')
  assert.equal(exif.keep.IFD2.DateTimeOriginal, '2024:06:12 14:22:01')
  assert.deepEqual((await inspect(data, PHOTO)).reasons, [])
})
