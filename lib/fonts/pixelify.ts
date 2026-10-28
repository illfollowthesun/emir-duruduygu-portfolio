// Pixelify Sans 400, shared by Quiet's labels (quiet.ts) and the skin-change curtain (curtain.ts).
// One instance, so the family is declared — and downloaded — once: two next/font instances of the same
// family made Quiet fetch it twice. Not preloaded (neither instance was).
import { Pixelify_Sans } from 'next/font/google'

export const pixelify = Pixelify_Sans({ subsets: ['latin'], weight: '400', variable: '--font-pixel', display: 'swap', preload: false })
