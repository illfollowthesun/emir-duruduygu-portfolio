// Display faces for the skin-change curtain when it shows a *different* skin than the page's own.
// preload:false — the files only download when the style menu opens (see SkinCurtain).
import { Archivo, Cormorant_Garamond, JetBrains_Mono, Playfair_Display, Unbounded } from 'next/font/google'
import { pixelify } from './pixelify'

const quiet = Cormorant_Garamond({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--curtain-quiet', preload: false })
// Quiet's UI face is the one Quiet itself uses (pixelify.ts): a second instance made Quiet download it twice
const quietUi = pixelify
const soft = Unbounded({ subsets: ['latin'], weight: '300', variable: '--curtain-soft', preload: false })
const modern = Archivo({ subsets: ['latin'], weight: ['400', '800'], variable: '--curtain-modern', preload: false })

const original = Playfair_Display({ subsets: ['latin'], weight: '400', variable: '--curtain-original', preload: false })
const originalUi = JetBrains_Mono({ subsets: ['latin'], weight: '400', variable: '--curtain-original-ui', preload: false })

export const curtainFonts = [quiet, quietUi, soft, modern, original, originalUi].map((f) => f.variable).join(' ')
