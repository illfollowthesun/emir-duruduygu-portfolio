// How an image in the repo is prepared for the site — shared by scripts/optimize-images.mjs and
// scripts/add-photos.mjs. Upright, capped on the long edge, colour profile kept; EXIF keeps only the
// camera fields (./exif.mjs), with Orientation 1.
import sharp from 'sharp'
import { exifProblems, readExif } from './exif.mjs'

/** Photographs (gallery, home, journal): quality matters more than a few KB — film grain must survive. */
export const PHOTO = { name: 'photo', max: 3200, quality: 90 }
/** Everything else (Lab, moodboard, project images). */
export const UI = { name: 'ui', max: 2560, quality: 82 }
/** The About portrait, shown at most ~600 px wide. */
export const PORTRAIT = { name: 'portrait', max: 1200, quality: 82 }

/** PNG photos above this are flagged: a photo belongs in JPEG/WebP (next/image serves AVIF/WebP anyway). */
export const PNG_PHOTO_WARN = 300 * 1024

export function profileOf(file) {
  const p = file.replace(/\\/g, '/')
  if (/(^|\/)content\/(photos|posts)\//.test(p)) return PHOTO
  if (/(^|\/)content\/about\//.test(p)) return PORTRAIT
  return UI
}

/** `format`: a file extension (.jpg, .png, .webp, .avif). */
function encode(img, format, { quality }) {
  switch (format) {
    case '.png':
      return img.png({ compressionLevel: 9 }) // lossless; quality doesn't apply
    case '.webp':
      return img.webp({ quality })
    case '.avif':
      return img.avif({ quality })
    default:
      // photos: plain libjpeg without chroma subsampling. mozjpeg's trellis quantisation smooths film
      // grain (a lossless grainy scan at q90: mozjpeg kept 72 % of the grain, libjpeg 99 %, for 4 % more bytes)
      return quality >= 90
        ? img.jpeg({ quality, chromaSubsampling: '4:4:4' })
        : img.jpeg({ quality, mozjpeg: true })
  }
}

/** What the file is and why it would need rewriting under `profile` (no reasons: leave it alone). */
export async function inspect(input, profile) {
  const meta = await sharp(input).metadata()
  const exif = readExif(meta.exif)
  const [w, h] = (meta.orientation ?? 1) >= 5 ? [meta.height, meta.width] : [meta.width, meta.height]
  const reasons = [Math.max(w, h) > profile.max && `${w}×${h} > ${profile.max}px`, ...exifProblems(exif)].filter(Boolean)
  return { meta, exif, w, h, reasons }
}

/** The prepared image as a buffer, encoded as `format`. */
export async function prepare(input, profile, format) {
  const { exif } = await inspect(input, profile)
  let img = sharp(input)
    .rotate() // upright from the EXIF orientation, so the output's Orientation is 1
    .resize({ width: profile.max, height: profile.max, fit: 'inside', withoutEnlargement: true })
    .keepIccProfile()
  if (format === '.jpg' || format === '.jpeg') img = img.flatten({ background: '#ffffff' }) // JPEG has no alpha
  // only the allowed fields are written; without any, the file carries no EXIF at all
  const keep = Object.keys(exif.keep.IFD0).length + Object.keys(exif.keep.IFD2).length
  if (keep) img = img.withExif({ IFD0: { ...exif.keep.IFD0, Orientation: '1' }, IFD2: exif.keep.IFD2 })
  return encode(img, format, profile).toBuffer({ resolveWithObject: true })
}
