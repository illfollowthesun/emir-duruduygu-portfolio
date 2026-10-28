// Prepares images in the repo for the site (scripts/lib/images.mjs): upright, colour profile kept, and
// capped by kind — photographs (content/photos, content/posts) at 3200 px and quality 90 so film grain
// survives; UI images (Lab, moodboard) at 2560 px, quality 82; the About portrait at 1200 px. EXIF keeps
// only the camera fields — Make, Model, LensModel, FocalLength, FNumber, ExposureTime, ISO,
// DateTimeOriginal — with Orientation 1; GPS, serial numbers, the MakerNote, the thumbnail and
// everything else are dropped (scripts/lib/exif.mjs). Files keep their name and format, so content/
// references stay valid. A file is only rewritten when it needs it — over its size cap, or EXIF beyond
// those fields or a rotation — so nothing is recompressed twice. PNG photos over 300 KB get a warning.
//
// The site never reads EXIF: captions come from the photo's fields in content/ (camera, date, place).
//
//   npm run images                       public/content (what Keystatic writes to)
//   npm run images -- path/a.jpg dir/    only these files or folders
//   npm run images -- --check            change nothing; exit 1 if a file needs work (for CI)
//   npm run images -- --force            rewrite every file (recompresses)
//
// Images uploaded through Keystatic in production go straight to GitHub: pull, run this, commit.
// New photos from a folder: npm run add-photos (scripts/add-photos.mjs) does this step itself.
import { readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import sharp from 'sharp'
import { inspect, PHOTO, PNG_PHOTO_WARN, prepare, profileOf } from './lib/images.mjs'

const FORMATS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif'])

// each file is read into memory first: on Windows a file sharp still holds open can't be replaced
sharp.cache(false)

const args = process.argv.slice(2)
const check = args.includes('--check')
const force = args.includes('--force')
const targets = args.filter((a) => !a.startsWith('--'))

function* files(path) {
  if (statSync(path).isDirectory()) {
    for (const e of readdirSync(path)) yield* files(join(path, e))
  } else if (FORMATS.has(extname(path).toLowerCase())) yield path
}

const kb = (n) => `${Math.round(n / 1024)} KB`
let todo = 0
let total = 0
let saved = 0
const warnings = []

for (const target of targets.length ? targets : ['public/content']) {
  for (const file of files(target)) {
    const input = readFileSync(file)
    const before = input.length
    total += before
    const name = relative('.', file).replace(/\\/g, '/')
    const profile = profileOf(name)
    const ext = extname(file).toLowerCase()
    if (ext === '.png' && profile === PHOTO && before > PNG_PHOTO_WARN) {
      warnings.push(`warning     ${name} — PNG photo, ${kb(before)}: save it as JPEG or WebP (quality 90) and update its content entry`)
    }
    const { reasons: found } = await inspect(input, profile)
    const reasons = [...found, force && 'forced'].filter(Boolean)
    if (!reasons.length) continue
    todo++
    if (check) {
      console.log(`needs work  ${name} — ${reasons.join(', ')}`)
      continue
    }
    const { data, info } = await prepare(input, profile, ext)
    const tmp = `${file}.tmp${ext}`
    writeFileSync(tmp, data)
    renameSync(tmp, file)
    saved += before - data.length
    total += data.length - before
    console.log(`done        ${name} — ${reasons.join(', ')} → ${info.width}×${info.height} q${profile.quality}, ${kb(before)} → ${kb(data.length)}`)
  }
}

if (warnings.length) console.log(`\n${warnings.join('\n')}`)
console.log(`\n${todo ? `${todo} file(s) ${check ? 'need work' : 'rewritten'}` : 'Nothing to do'}. Images in the repo: ${(total / 1024 / 1024).toFixed(1)} MB${saved > 0 ? ` (${kb(saved)} saved)` : ''}.`)
if (total > 300 * 1024 * 1024) console.log('Over 300 MB of images in the repo: plan the move to Cloudflare R2 (GO_LIVE.md, "Images").')
if (check && todo) process.exit(1)
