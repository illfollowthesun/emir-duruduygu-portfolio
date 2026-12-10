import type { NewsletterLabels } from "@/components/newsletter-signup"

export type CharmLang = "en" | "de"

export interface CharmCopy {
  lang: CharmLang
  path: string
  switchLabel: string
  switchHref: string
  switchLang: CharmLang
  metaTitle: string
  metaDescription: string
  ogDescription: string
  heroAlt: string
  by: string
  titleA: string
  titleB: string
  intro: string
  tryApp: string
  getUpdates: string
  usesTitle: string
  uses: { id: string; title: string; body: string; alt: string }[]
  yoursTitle: string
  yoursBody: string
  coreAlt: string
  collectionAlt: string
  newsTitle: string
  follow: string
  newsBody: string
  consent: string
  newsLabels?: NewsletterLabels
  footerApp: string
}

export const COPY: Record<CharmLang, CharmCopy> = {
  en: {
    lang: "en",
    path: "/charm",
    switchLabel: "Deutsch",
    switchHref: "/charm/de",
    switchLang: "de",
    metaTitle: "CHARM — One e-ink core. The shell is yours.",
    metaDescription:
      "CHARM is an e-ink badge for your bag or keys. Ring it from your phone, turn it into a lost-and-found card, or wear your own picture.",
    ogDescription: "An e-ink badge for your bag or keys. Find it, lost it, show it.",
    heroAlt: "CHARM exploded view: the e-ink core between a yellow translucent front frame and back shell",
    by: "CHARM · by Emir Duruduygu",
    titleA: "One e-ink core.",
    titleB: "The shell is yours.",
    intro:
      "An e-ink badge for your bag or keys. Ring it from your phone, turn it into a lost-and-found card, or wear your own picture.",
    tryApp: "Try the app",
    getUpdates: "Get updates",
    usesTitle: "What CHARM does",
    uses: [
      {
        id: "find",
        title: "Find it",
        body: "Can't see your bag? Tap Ring in the app and CHARM beeps until you pick it up.",
        alt: "A white CHARM badge clipped to the belt loop of light jeans",
      },
      {
        id: "lost",
        title: "Lost it",
        body: "Switch the screen to a LOST card with a QR code, so whoever finds it knows how to reach you.",
        alt: "A yellow CHARM showing LOST and a QR code with the line 'If found please scan'",
      },
      {
        id: "show",
        title: "Show it",
        body: "Send a picture from your phone. E-ink keeps it on screen even with no power.",
        alt: "A yellow CHARM showing a pixel-art cat, with a wrist strap and stickers",
      },
    ],
    yoursTitle: "Make it yours",
    yoursBody:
      "Every CHARM has the same e-ink core inside. Swap the shell, add stickers and clips, and hang it wherever you like.",
    coreAlt: "The bare CHARM core, front with a colour e-ink screen and back with a button and USB-C port",
    collectionAlt: "Several CHARM badges in different shells and colours, with stickers, clips and a craft knife",
    newsTitle: "Get CHARM updates",
    follow: "Follow the project:",
    newsBody: "Be the first to hear when CHARM is ready. A few emails, only about CHARM.",
    consent: "I agree that Emir Duruduygu may email me about CHARM. I can unsubscribe anytime.",
    footerApp: "The app runs in Chrome on Android and computers. On iPhone, open it in the Bluefy browser.",
  },
  de: {
    lang: "de",
    path: "/charm/de",
    switchLabel: "English",
    switchHref: "/charm",
    switchLang: "en",
    metaTitle: "CHARM — Ein E-Ink-Kern. Die Hülle gehört dir.",
    metaDescription:
      "CHARM ist ein E-Ink-Anhänger für Tasche oder Schlüssel. Lass ihn vom Handy aus klingeln, mach ihn zur Fundkarte oder trag dein eigenes Bild.",
    ogDescription: "Ein E-Ink-Anhänger für Tasche oder Schlüssel. Finden, verloren, zeigen.",
    heroAlt: "CHARM in Explosionsansicht: der E-Ink-Kern zwischen gelbem, durchscheinendem Rahmen und Rückschale",
    by: "CHARM · von Emir Duruduygu",
    titleA: "Ein E-Ink-Kern.",
    titleB: "Die Hülle gehört dir.",
    intro:
      "Ein E-Ink-Anhänger für Tasche oder Schlüssel. Lass ihn vom Handy aus klingeln, mach ihn zur Fundkarte oder trag dein eigenes Bild.",
    tryApp: "App ausprobieren",
    getUpdates: "Updates bekommen",
    usesTitle: "Was CHARM kann",
    uses: [
      {
        id: "find",
        title: "Finden",
        body: "Tasche nicht in Sicht? Tipp in der App auf Klingeln, und CHARM piept, bis du ihn in der Hand hast.",
        alt: "Ein weißer CHARM-Anhänger an der Gürtelschlaufe einer hellen Jeans",
      },
      {
        id: "lost",
        title: "Verloren",
        body: "Schalte den Bildschirm auf eine LOST-Karte mit QR-Code, damit der Finder weiß, wie er dich erreicht.",
        alt: "Ein gelber CHARM mit der Anzeige LOST und einem QR-Code mit dem Satz 'If found please scan'",
      },
      {
        id: "show",
        title: "Zeigen",
        body: "Schick ein Bild vom Handy. E-Ink zeigt es weiter an, sogar ganz ohne Strom.",
        alt: "Ein gelber CHARM mit einer Pixel-Art-Katze, Handschlaufe und Stickern",
      },
    ],
    yoursTitle: "Mach ihn zu deinem",
    yoursBody:
      "In jedem CHARM steckt derselbe E-Ink-Kern. Tausch die Hülle, kleb Sticker drauf, steck Clips dran und häng ihn auf, wo du willst.",
    coreAlt: "Der nackte CHARM-Kern: vorne ein farbiges E-Ink-Display, hinten Taste und USB-C-Anschluss",
    collectionAlt: "Mehrere CHARM-Anhänger in verschiedenen Hüllen und Farben, mit Stickern, Clips und einem Bastelmesser",
    newsTitle: "CHARM-Updates bekommen",
    follow: "Folge dem Projekt:",
    newsBody: "Erfahre als Erste:r, wenn CHARM fertig ist. Nur wenige E-Mails, nur über CHARM.",
    consent:
      "Ich bin einverstanden, dass Emir Duruduygu mir E-Mails zu CHARM schickt. Ich kann mich jederzeit abmelden.",
    newsLabels: {
      placeholder: "Deine E-Mail-Adresse",
      subscribe: "Anmelden",
      subscribing: "Wird angemeldet…",
      subscribed: "Angemeldet!",
      privacy: "Deine Daten bleiben privat. Abmelden geht jederzeit.",
      success: "Danke! Du hörst von uns, sobald es Neuigkeiten gibt.",
      already: "Diese E-Mail-Adresse ist schon angemeldet.",
      error: "Das hat nicht geklappt. Bitte versuch es gleich nochmal.",
    },
    footerApp: "Die App läuft in Chrome auf Android und am Computer. Auf dem iPhone öffnest du sie im Bluefy-Browser.",
  },
}

export const IMAGES: Record<string, { src: string; width: number; height: number }> = {
  find: { src: "/charm/find-it.webp", width: 1397, height: 1750 },
  lost: { src: "/charm/lost-it.webp", width: 800, height: 1000 },
  show: { src: "/charm/show-it.webp", width: 1400, height: 1750 },
}
