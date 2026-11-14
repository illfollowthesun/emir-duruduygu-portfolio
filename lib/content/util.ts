// Small helpers shared by the content adapters.

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** 1440×960 → "3:2"; 3200×2133 (a 3:2 photo resized, the height rounded) → "3:2" too. */
export function ratio(w: number, h: number): string {
  if (!w || !h) return '1:1'
  const [W, H] = [Math.round(w), Math.round(h)]
  const k = gcd(W, H) || 1
  if (W / k <= 64 && H / k <= 64) return `${W / k}:${H / k}`
  // Resizing keeps the long edge and rounds the short one: the simplest long:short ratio that rounds to
  // this short edge. Sizes that don't come from a simple ratio keep their exact numbers.
  const [long, short] = W >= H ? [W, H] : [H, W]
  for (let q = 1; q <= 100; q++) {
    const p = Math.round((q * long) / short)
    if (p <= 200 && Math.abs((long * q) / p - short) <= 0.5) return W >= H ? `${p}:${q}` : `${q}:${p}`
  }
  return `${W / k}:${H / k}`
}

/** "02:14" or "1:02:14" → seconds; null for placeholders like "[mm:ss]" */
export function toSeconds(time: string): number | null {
  if (!/^\d{1,2}(:\d{2}){1,2}$/.test(time.trim())) return null
  return time
    .trim()
    .split(':')
    .reduce((acc, part) => acc * 60 + Number(part), 0)
}

/** "2026-03-14" (Directus) → "14.03.2026"; anything else passes through */
export function displayDate(value: string | null | undefined): string {
  if (!value) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  return m ? `${m[3]}.${m[2]}.${m[1]}` : value
}

/** "2026-03-14" → "2026.03.14" (design-log style) */
export function logDate(value: string | null | undefined): string {
  if (!value) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  return m ? `${m[1]}.${m[2]}.${m[3]}` : value
}

/** "2026-03-14…" or "14.03.2026" → "2026-03-14"; placeholders → null */
export function isoDate(value: string | null | undefined): string | null {
  if (!value) return null
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`
  const dmy = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
  return dmy ? `${dmy[3]}-${dmy[2]}-${dmy[1]}` : null
}

/**
 * A Mixcloud mix page → the widget's feed path ("/<user>/<mix>/"); anything else → null.
 * https://www.mixcloud.com/user/mix/ (also m. and no www, with or without the last slash).
 */
export function mixcloudFeed(url: string | null | undefined): string | null {
  let u: URL
  try {
    u = new URL(url ?? '')
  } catch {
    return null
  }
  if (u.protocol !== 'https:' || !/^(www\.|m\.)?mixcloud\.com$/.test(u.hostname)) return null
  const parts = u.pathname.split('/').filter(Boolean)
  if (parts.length !== 2 || parts.some((p) => !/^[\w.%-]+$/.test(p))) return null
  return `/${parts[0]}/${parts[1]}/`
}

/** The widget URL for a feed: light theme, no cover art (the page around it is the frame). */
export const mixcloudWidget = (feed: string) =>
  `https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&light=1&feed=${encodeURIComponent(feed)}`

/** Template copy: a whole [bracketed] value. */
export const isTemplate = (text: string | null | undefined) => /^\s*\[[^]*\]\s*$/.test(text ?? '')

/**
 * A placeholder's label under settings: empty_sections — the designed [placeholder] copy, nothing
 * (hide: the frame stays, unlabelled, so layouts don't shift), or a "coming soon" note.
 */
export function phText(mode: 'placeholder' | 'hide' | 'soon' | undefined, text: string, soon = 'Photo coming soon') {
  return !mode || mode === 'placeholder' ? text : mode === 'soon' ? soon : ''
}
