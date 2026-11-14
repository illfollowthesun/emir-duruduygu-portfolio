// What scripts/add-photos.mjs writes for a new photo, as pure functions (tests/add-photos.test.mjs):
// the address from the file name, camera and date from the kept EXIF fields, and the YAML entry the way
// Keystatic's Photos collection stores it (keystatic.config.ts).

const FOLD = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }

/** "Galata Kulesi_01.JPG" → "galata-kulesi-01"; `taken` holds the addresses already in use. */
export function addressOf(fileName, taken = new Set()) {
  const base =
    fileName
      .replace(/\.[^.]+$/, '')
      .toLocaleLowerCase('tr')
      .replace(/[çğıöşüâîû]|i̇/g, (c) => FOLD[c] ?? c)
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'photo'
  let address = base
  for (let n = 2; taken.has(address); n++) address = `${base}-${n}`
  return address
}

/** "FUJIFILM" + "X100V" + "XF23mm" → "FUJIFILM X100V · XF23mm"; the make is dropped when the model repeats it. */
export function cameraOf({ Make, Model, LensModel } = {}) {
  const make = Make?.trim() ?? ''
  const model = Model?.trim() ?? ''
  const body = model.toLowerCase().startsWith(make.toLowerCase()) ? model : [make, model].filter(Boolean).join(' ')
  return [body, LensModel?.trim()].filter(Boolean).join(' · ')
}

/** EXIF "2024:06:12 14:22:01" → "2024-06-12" (Keystatic's date field); unset or invalid → null. */
export function dateOf(exifDate) {
  const m = /^(\d{4}):(\d{2}):(\d{2})/.exec(exifDate ?? '')
  if (!m || m[1] === '0000') return null
  const [, y, mo, d] = m
  const date = new Date(`${y}-${mo}-${d}T00:00:00Z`)
  return Number.isNaN(date.getTime()) || date.getUTCDate() !== Number(d) ? null : `${y}-${mo}-${d}`
}

const q = (s) => `'${String(s).replace(/'/g, "''")}'`

/** The entry's YAML, fields in schema order; title and place stay [placeholders] for Keystatic. */
export function entryYaml({ image, date, camera, file }) {
  return [
    `title: ${q('[Photo title]')}`,
    `image: ${image}`,
    `place: ${q('[Place]')}`,
    date && `date: ${date}`,
    `camera: ${q(camera || '[Camera — placeholder]')}`,
    `file: ${q(file)}`,
  ]
    .filter(Boolean)
    .join('\n')
    .concat('\n')
}

// ── npm run photos (scripts/photos.mjs): the p01/p02 layout ─────────────────────────────────────────

/** Gallery addresses are p01, p02 … (two digits, more when needed). */
export const SLOT = /^p(\d{2,})$/

/**
 * Where the next photo goes. `entries`: { slug, hasImage, file } for every content/photos entry.
 * Template slots (an entry with no image yet, e.g. p03–p09) are filled first, in order, unless
 * `append`; then the number after the highest pNN. `used` holds slots already given out in this run.
 */
export function nextSlot(entries, { append = false, used = new Set() } = {}) {
  const slots = entries.filter((e) => SLOT.test(e.slug)).sort((a, b) => num(a.slug) - num(b.slug))
  if (!append) {
    const free = slots.find((e) => !e.hasImage && !used.has(e.slug))
    if (free) return { slug: free.slug, template: true }
  }
  const top = Math.max(0, ...slots.map((e) => num(e.slug)), ...[...used].filter((s) => SLOT.test(s)).map(num))
  return { slug: `p${String(top + 1).padStart(2, '0')}`, template: false }
}
const num = (slug) => Number(SLOT.exec(slug)[1])

/** "Galata Kulesi_01.JPG" → "Galata-Kulesi_01" — a URL-safe file name that still reads like the original (p01: IMG_3849). */
export function safeFileName(fileName) {
  const base = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[çğıöşüâîûÇĞİÖŞÜÂÎÛ]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U', Â: 'A', Î: 'I', Û: 'U' })[c])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base || 'photo'
}

/**
 * A draft entry: title and place stay the marked [placeholders] (npm run placeholders lists them,
 * the site shows the same brackets); date and camera only when the EXIF has them — never guessed.
 */
export function draftYaml({ image, date, camera, file }) {
  return [
    `title: ${q('[Photo title]')}`,
    `image: ${image}`,
    `place: ${q('[Place]')}`,
    date && `date: ${date}`,
    camera && `camera: ${q(camera)}`,
    `file: ${q(file)}`,
  ]
    .filter(Boolean)
    .join('\n')
    .concat('\n')
}
