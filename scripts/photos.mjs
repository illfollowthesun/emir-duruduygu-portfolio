// Gallery photos from any folder, in one command, in the p01/p02 layout:
//   npm run photos -- <folder>               add every photo in <folder> (not its subfolders)
//   npm run photos -- <folder> --dry-run     show what would be written; change nothing
//   npm run photos -- <folder> --append      always use new numbers; leave the template slots alone
//
// Each photo becomes one gallery entry:
//   public/content/photos/pNN/<name>.<ext>  prepared as a photo (≤ 3200 px, quality 90, upright, camera
//                                           EXIF only, no GPS — scripts/lib/images.mjs). JPEG, WebP and
//                                           AVIF keep their format (re-encoded only when needed); PNG and
//                                           TIFF become JPEG. The site serves resized WebP from it through
//                                           next/image — no AVIF: it smooths film grain (next.config.mjs).
//   content/photos/pNN.yaml                 draft: title and place are the marked [placeholders];
//                                           date and camera from the EXIF, left out when it has none;
//                                           file = the original name (Quiet's captions)
// pNN: the first template slot without an image (p03 … p09) in order, then the next free number.
// The folder is only read — nothing in it is moved or changed. A photo whose original name is already
// in an entry's file: field is skipped, so running it twice on the same folder adds nothing.
// iPhone HEIC files aren't read: export them as JPEG (or set the camera to "Most Compatible").
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import sharp from 'sharp'
import { inspect, PHOTO, prepare } from './lib/images.mjs'
import { cameraOf, dateOf, draftYaml, nextSlot, safeFileName } from './lib/photo-entry.mjs'

sharp.cache(false)

const args = process.argv.slice(2)
const dry = args.includes('--dry-run')
const append = args.includes('--append')
const folder = args.find((a) => !a.startsWith('--'))
const unknown = args.filter((a) => a.startsWith('--') && !['--dry-run', '--append'].includes(a))
if (!folder || unknown.length) {
  console.error(unknown.length ? `Unknown option: ${unknown.join(' ')}` : 'Usage: npm run photos -- <folder> [--dry-run] [--append]')
  process.exit(1)
}
if (!existsSync(folder) || !statSync(folder).isDirectory()) {
  console.error(`Not a folder: ${folder}`)
  process.exit(1)
}

const ENTRIES = 'content/photos'
const IMAGES = 'public/content/photos'
const KEEP_FORMAT = new Set(['.jpg', '.jpeg', '.webp', '.avif'])
const TO_JPEG = new Set(['.png', '.tif', '.tiff'])
const ext = (name) => extname(name).toLowerCase()
const kb = (n) => `${Math.round(n / 1024)} KB`

// the entries already there: which slots have an image, which originals were imported
const field = (text, key) => new RegExp(`^${key}:\\s*'?(.*?)'?\\s*$`, 'm').exec(text)?.[1]?.replace(/''/g, "'") ?? null
const existing = (existsSync(ENTRIES) ? readdirSync(ENTRIES) : [])
  .filter((f) => /\.ya?ml$/.test(f))
  .map((f) => {
    const text = readFileSync(join(ENTRIES, f), 'utf8')
    return { slug: f.replace(/\.ya?ml$/, ''), hasImage: Boolean(field(text, 'image')), file: field(text, 'file') }
  })
const imported = new Map(existing.filter((e) => e.hasImage && e.file).map((e) => [e.file, e.slug]))

const names = readdirSync(folder, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }))
const photos = names.filter((n) => KEEP_FORMAT.has(ext(n)) || TO_JPEG.has(ext(n)))
for (const n of names.filter((n) => !photos.includes(n) && !n.startsWith('.'))) {
  console.log(`skipped      ${n} — ${ext(n) === '.heic' ? 'HEIC: export it as JPEG first' : 'not a photo format this reads'}`)
}

const used = new Set()
const written = []
let filled = 0
for (const name of photos) {
  if (imported.has(name)) {
    console.log(`skipped      ${name} — already in ${imported.get(name)}`)
    continue
  }
  const input = readFileSync(join(folder, name))
  let checked
  try {
    checked = await inspect(input, PHOTO)
  } catch (error) {
    console.log(`skipped      ${name} — can't be read as an image (${error instanceof Error ? error.message : error})`)
    continue
  }
  const { slug, template } = nextSlot(existing, { append, used })
  used.add(slug)
  const from = ext(name)
  const format = TO_JPEG.has(from) || from === '.jpeg' ? '.jpg' : from
  const { exif, reasons, w, h } = checked
  // a clean photo of the right size and format is copied as it is: never recompressed for nothing
  const encode = reasons.length > 0 || TO_JPEG.has(from)
  const { data, info } = encode ? await prepare(input, PHOTO, format) : { data: input, info: { width: w, height: h } }
  const fields = { ...exif.keep.IFD0, ...exif.keep.IFD2 }
  const file = `${safeFileName(name)}${format}`
  const image = `/content/photos/${slug}/${file}`
  const date = dateOf(fields.DateTimeOriginal)
  const camera = cameraOf(fields)
  const yaml = draftYaml({ image, date, camera, file: name })
  const why = encode ? reasons.concat(TO_JPEG.has(from) ? [`${from.slice(1).toUpperCase()} → JPEG`] : []).join(', ') : 'kept as is'
  const exifNote = [date ? `date ${date}` : 'no date in EXIF', camera ? `camera ${camera}` : 'no camera in EXIF'].join(', ')
  console.log(
    `${dry ? 'would add' : 'added    '}    ${slug}${template ? ' (template slot)' : ''}  ← ${name} · ${info.width}×${info.height} · ${kb(input.length)} → ${kb(data.length)} (${why}) · ${exifNote}`,
  )
  if (template) filled++
  if (dry) {
    console.log(yaml.replace(/^/gm, '               ').trimEnd())
    continue
  }
  mkdirSync(join(IMAGES, slug), { recursive: true })
  mkdirSync(ENTRIES, { recursive: true })
  writeFileSync(join(IMAGES, slug, file), data)
  writeFileSync(join(ENTRIES, `${slug}.yaml`), yaml)
  written.push(`${IMAGES}/${slug}/${file}`, `${ENTRIES}/${slug}.yaml`)
}

const count = dry ? used.size : written.length / 2
if (!count) {
  console.log(`\nNo new photos in ${folder}.`)
} else if (dry) {
  console.log(`\nDry run: ${count} photo(s)${filled ? `, ${filled} into template slots` : ''}; nothing written.`)
} else {
  console.log(`\n${count} photo(s) added${filled ? ` (${filled} into template slots)` : ''}; ${folder} was not changed.`)
  console.log('Next: title and place (and date/camera where the EXIF had none) in Keystatic (/keystatic → Photos)')
  console.log('or the YAML files; npm run placeholders lists what is still marked; then npm run check:content.')
  console.log(`Commit only these paths:\n  git commit -m "content(photos): …" -- ${written.join(' ')}`)
  console.log('(new files need git add -- <same paths> first)')
}
