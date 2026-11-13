// New gallery photos from a folder, in one command:
//   1. drop the photos (JPEG, PNG, TIFF, WebP, AVIF) into inbox/photos/
//   2. npm run add-photos
// Each one becomes an entry the way Keystatic's Photos collection stores it, so it can be edited there:
//   public/content/photos/<address>/image.<ext>   prepared as a photo (≤ 3200 px, quality 90, upright,
//                                                 camera EXIF only, no GPS — scripts/lib/images.mjs)
//   content/photos/<address>.yaml                 title and place as [placeholders] to fill in Keystatic;
//                                                 camera (make, model, lens) and date from the EXIF;
//                                                 file = the original name, for Quiet's captions
// The address comes from the file name ("Galata Kulesi.jpg" → galata-kulesi). JPEG, WebP and AVIF keep
// their format and are only re-encoded when they need it (too big, rotated, EXIF beyond the camera
// fields); PNG and TIFF become JPEG. The originals move to inbox/photos/added/ (git-ignored).
// iPhone HEIC files aren't read: export them as JPEG (or set the camera to "Most Compatible").
//
//   npm run add-photos                      add everything in inbox/photos/
//   npm run add-photos -- --dry-run         show what would be written; change nothing
//   npm run add-photos -- --commit          then commit the new files (explicit paths, one commit)
//   npm run add-photos -- --inbox <folder>  read another folder
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import sharp from 'sharp'
import { inspect, PHOTO, prepare } from './lib/images.mjs'
import { addressOf, cameraOf, dateOf, entryYaml } from './lib/photo-entry.mjs'

sharp.cache(false)

const args = process.argv.slice(2)
const dry = args.includes('--dry-run')
const commit = args.includes('--commit')
const inbox = args.includes('--inbox') ? args[args.indexOf('--inbox') + 1] : 'inbox/photos'
if (!inbox || inbox.startsWith('--')) {
  console.error('--inbox needs a folder path.')
  process.exit(1)
}
const ENTRIES = 'content/photos'
const IMAGES = 'public/content/photos'
const KEEP_FORMAT = new Set(['.jpg', '.jpeg', '.webp', '.avif'])
const TO_JPEG = new Set(['.png', '.tif', '.tiff'])

const ext = (name) => extname(name).toLowerCase()
const kb = (n) => `${Math.round(n / 1024)} KB`

if (!existsSync(inbox)) {
  if (dry) {
    console.log(`No photos in ${inbox}/. Dry run: nothing written.`)
    process.exit(0)
  }
  mkdirSync(inbox, { recursive: true })
  console.log(`Created ${inbox}/ — drop photos there and run again.`)
  process.exit(0)
}

const names = readdirSync(inbox, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort()
const photos = names.filter((n) => KEEP_FORMAT.has(ext(n)) || TO_JPEG.has(ext(n)))
for (const n of names.filter((n) => !photos.includes(n) && !n.startsWith('.'))) {
  console.log(`skipped     ${n} — ${ext(n) === '.heic' ? 'HEIC: export it as JPEG first' : 'not a photo format this reads'}`)
}
if (!photos.length) {
  console.log(`No photos in ${inbox}/.`)
  process.exit(0)
}

// addresses in use: entries and image folders (a Keystatic entry can exist before its image)
const list = (dir) => existsSync(dir) ? readdirSync(dir) : []
const taken = new Set([...list(ENTRIES).map((f) => f.replace(/\.ya?ml$/, '')), ...list(IMAGES)])
const written = []
const added = []

for (const name of photos) {
  const src = join(inbox, name)
  const input = readFileSync(src)
  const address = addressOf(name, taken)
  taken.add(address)
  const from = ext(name)
  const format = TO_JPEG.has(from) || from === '.jpeg' ? '.jpg' : from
  const { exif, reasons, w, h } = await inspect(input, PHOTO)
  // a clean photo of the right size and format is copied as it is: never recompressed for nothing
  const encode = reasons.length > 0 || TO_JPEG.has(from)
  const { data, info } = encode ? await prepare(input, PHOTO, format) : { data: input, info: { width: w, height: h } }
  const fields = { ...exif.keep.IFD0, ...exif.keep.IFD2 }
  const image = `/content/photos/${address}/image${format}`
  const yaml = entryYaml({ image, date: dateOf(fields.DateTimeOriginal), camera: cameraOf(fields), file: name })
  const why = encode ? reasons.concat(TO_JPEG.has(from) ? [`${from.slice(1).toUpperCase()} → JPEG`] : []).join(', ') : 'kept as is'
  console.log(`${dry ? 'would add' : 'added    '}   ${address}  ← ${name} · ${info.width}×${info.height} q${PHOTO.quality} · ${kb(input.length)} → ${kb(data.length)} (${why})`)
  if (dry) {
    console.log(yaml.replace(/^/gm, '              ').trimEnd())
    continue
  }
  mkdirSync(join(IMAGES, address), { recursive: true })
  mkdirSync(ENTRIES, { recursive: true })
  writeFileSync(join(IMAGES, address, `image${format}`), data)
  writeFileSync(join(ENTRIES, `${address}.yaml`), yaml)
  mkdirSync(join(inbox, 'added'), { recursive: true })
  const done = existsSync(join(inbox, 'added', name)) ? `${Date.now()}-${name}` : name
  renameSync(src, join(inbox, 'added', done))
  written.push(`${IMAGES}/${address}/image${format}`, `${ENTRIES}/${address}.yaml`)
  added.push(address)
}

if (dry) {
  console.log(`\nDry run: ${photos.length} photo(s), nothing written.`)
} else {
  console.log(`\n${added.length} photo(s) added; originals in ${inbox}/added/.`)
  console.log('Next: titles and places in Keystatic (/keystatic → Photos) or the YAML files, then npm run check:content.')
  if (commit) {
    const message = `content(photos): add ${added.length} photo${added.length > 1 ? 's' : ''} (${added.join(', ')})`
    execFileSync('git', ['add', '--', ...written], { stdio: 'inherit' })
    execFileSync('git', ['commit', '-m', message, '--', ...written], { stdio: 'inherit' })
  } else {
    console.log(`Not committed (--commit does it in one go). New files:\n  ${written.join('\n  ')}`)
  }
}
