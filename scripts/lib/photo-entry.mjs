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
