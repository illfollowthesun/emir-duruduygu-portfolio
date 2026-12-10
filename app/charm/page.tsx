import type { Metadata } from "next"
import Image from "next/image"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { NewsletterSignup } from "@/components/newsletter-signup"

const APP_URL = "https://charm-web-sigma.vercel.app"

export const metadata: Metadata = {
  title: "CHARM — One e-ink core. The shell is yours.",
  description:
    "CHARM is an e-ink badge for your bag or keys. Ring it from your phone, turn it into a lost-and-found card, or wear your own picture.",
  alternates: { canonical: "/charm" },
  openGraph: {
    title: "CHARM — One e-ink core. The shell is yours.",
    description: "An e-ink badge for your bag or keys. Find it, lost it, show it.",
    url: "/charm",
    images: [{ url: "/charm/hero.webp", width: 1397, height: 1750, alt: "CHARM exploded view: e-ink core between two shell halves" }],
  },
}

const uses = [
  {
    id: "find",
    title: "Find it",
    body: "Can't see your bag? Tap Ring in the app and CHARM beeps until you pick it up.",
    image: { src: "/charm/find-it.webp", alt: "A white CHARM badge clipped to the belt loop of light jeans", width: 1397, height: 1750 },
  },
  {
    id: "lost",
    title: "Lost it",
    body: "Switch the screen to a LOST card with a QR code, so whoever finds it knows how to reach you.",
    image: { src: "/charm/lost-it.webp", alt: "A yellow CHARM showing LOST and a QR code with the line 'If found please scan'", width: 800, height: 1000 },
  },
  {
    id: "show",
    title: "Show it",
    body: "Send a picture from your phone. E-ink keeps it on screen even with no power.",
    image: { src: "/charm/show-it.webp", alt: "A yellow CHARM showing a pixel-art cat, with a wrist strap and stickers", width: 1400, height: 1750 },
  },
]

export default function CharmPage() {
  return (
    <div id="charm-page" className="bg-[#fafaf8] text-[#1a1a1a]">
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-12 sm:pt-20 md:grid-cols-2 md:gap-16">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1a1a1a]/60">CHARM · by Emir Duruduygu</p>
          <h1 className="mt-6 font-serif text-5xl leading-[1.02] tracking-tight sm:text-7xl">
            One e-ink core.
            <br />
            <span className="text-[#3d5a4a]">The shell is yours.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-[#1a1a1a]/70">
            An e-ink badge for your bag or keys. Ring it from your phone, turn it into a lost-and-found card, or wear
            your own picture.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3 font-medium text-[#fafaf8] transition-colors hover:bg-[#3d5a4a]"
            >
              Try the app
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#updates"
              className="inline-flex items-center gap-2 rounded-full border border-[#1a1a1a]/20 px-6 py-3 font-medium transition-colors hover:border-[#1a1a1a]"
            >
              Get updates
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <Image
          src="/charm/hero.webp"
          alt="CHARM exploded view: the e-ink core between a yellow translucent front frame and back shell"
          width={1397}
          height={1750}
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="h-auto w-full rounded-3xl"
        />
      </section>

      {/* Find it / Lost it / Show it */}
      <section aria-labelledby="uses-title" className="mx-auto max-w-6xl px-6 py-16">
        <h2 id="uses-title" className="sr-only">
          What CHARM does
        </h2>
        <div className="grid gap-10 md:grid-cols-3">
          {uses.map((u) => (
            <article key={u.id}>
              <Image
                src={u.image.src}
                alt={u.image.alt}
                width={u.image.width}
                height={u.image.height}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-[4/5] w-full rounded-2xl object-cover"
              />
              <h3 className="mt-5 font-serif text-3xl">{u.title}</h3>
              <p className="mt-2 text-[#1a1a1a]/70">{u.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Make it yours */}
      <section aria-labelledby="yours-title" className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="md:order-2">
            <h2 id="yours-title" className="font-serif text-4xl tracking-tight sm:text-5xl">
              Make it yours
            </h2>
            <p className="mt-4 max-w-md text-lg text-[#1a1a1a]/70">
              Every CHARM has the same e-ink core inside. Swap the shell, add stickers and clips, and hang it wherever
              you like.
            </p>
            <Image
              src="/charm/core.webp"
              alt="The bare CHARM core, front with a colour e-ink screen and back with a button and USB-C port"
              width={1397}
              height={1750}
              sizes="(min-width: 768px) 25vw, 60vw"
              className="mt-8 h-auto w-2/3 max-w-xs rounded-2xl"
            />
          </div>
          <Image
            src="/charm/make-it-yours.webp"
            alt="Several CHARM badges in different shells and colours, with stickers, clips and a craft knife"
            width={1397}
            height={1750}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="h-auto w-full rounded-3xl md:order-1"
          />
        </div>
      </section>

      {/* Newsletter */}
      <section id="updates" className="mx-auto max-w-xl scroll-mt-8 px-6 py-16">
        <NewsletterSignup
          variant="card"
          source="charm"
          title="Get CHARM updates"
          description="Be the first to hear when CHARM is ready. A few emails, only about CHARM."
          consentLabel="I agree that Emir Duruduygu may email me about CHARM. I can unsubscribe anytime."
        />
      </section>

      <footer className="mx-auto max-w-6xl px-6 pb-28 pt-4 text-sm text-[#1a1a1a]/50">
        <p>
          The app runs in Chrome on Android and computers. On iPhone, open it in the Bluefy browser.
        </p>
        <p className="mt-2">© {new Date().getFullYear()} Emir Duruduygu</p>
      </footer>
    </div>
  )
}
