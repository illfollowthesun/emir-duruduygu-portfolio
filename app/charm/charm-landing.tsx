import type { Metadata } from "next"
import Image from "next/image"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { NewsletterSignup } from "@/components/newsletter-signup"
import { IMAGES, type CharmCopy } from "./copy"

const APP_URL = "https://charm-web-sigma.vercel.app"
const CONTACT_EMAIL = "emir@duruduygu.com"
// CHARM-359: Resend signups failed on the preview (invalid API key), so the form stays off for the stand.
// Set to true once a test signup shows up as a contact in Resend.
const NEWSLETTER_ON = false
const UPDATES_MAILTO = (lang: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(lang === "de" ? "CHARM Updates" : "CHARM updates")}&body=${encodeURIComponent(lang === "de" ? "Bitte halte mich über CHARM auf dem Laufenden." : "Please keep me posted about CHARM.")}`

export function charmMetadata(c: CharmCopy): Metadata {
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: { canonical: c.path, languages: { en: "/charm", de: "/charm/de", "x-default": "/charm" } },
    openGraph: {
      title: c.metaTitle,
      description: c.ogDescription,
      url: c.path,
      locale: c.lang === "de" ? "de_DE" : "en_GB",
      images: [{ url: "/charm/hero.webp", width: 1397, height: 1750, alt: c.heroAlt }],
    },
  }
}

export function CharmLanding({ c }: { c: CharmCopy }) {
  return (
    <div id="charm-page" lang={c.lang} className="bg-[#fafaf8] text-[#1a1a1a]">
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-12 sm:pt-20 md:grid-cols-2 md:gap-16">
        <div>
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1a1a1a]/60">{c.by}</p>
            <a
              href={c.switchHref}
              hrefLang={c.switchLang}
              lang={c.switchLang}
              className="inline-flex min-h-11 items-center rounded-full border border-[#1a1a1a]/20 px-4 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors hover:border-[#1a1a1a]"
            >
              {c.switchLabel}
            </a>
          </div>
          <h1 className="mt-6 font-serif text-5xl leading-[1.02] tracking-tight sm:text-7xl">
            {c.titleA}
            <br />
            <span className="text-[#3d5a4a]">{c.titleB}</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-[#1a1a1a]/70">
            {c.intro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3 font-medium text-[#fafaf8] transition-colors hover:bg-[#3d5a4a]"
            >
              {c.tryApp}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={UPDATES_MAILTO(c.lang)}
              className="inline-flex items-center gap-2 rounded-full border border-[#1a1a1a]/20 px-6 py-3 font-medium transition-colors hover:border-[#1a1a1a]"
            >
              {c.getUpdates}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <Image
          src="/charm/hero.webp"
          alt={c.heroAlt}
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
          {c.usesTitle}
        </h2>
        <div className="grid gap-10 md:grid-cols-3">
          {c.uses.map((u) => (
            <article key={u.id}>
              <Image
                src={IMAGES[u.id].src}
                alt={u.alt}
                width={IMAGES[u.id].width}
                height={IMAGES[u.id].height}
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
              {c.yoursTitle}
            </h2>
            <p className="mt-4 max-w-md text-lg text-[#1a1a1a]/70">
              {c.yoursBody}
            </p>
            <Image
              src="/charm/core.webp"
              alt={c.coreAlt}
              width={1397}
              height={1750}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="mt-8 h-auto w-full rounded-3xl"
            />
          </div>
          <Image
            src="/charm/make-it-yours.webp"
            alt={c.collectionAlt}
            width={1040}
            height={1645}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="h-auto w-full rounded-3xl md:order-1"
          />
        </div>
      </section>

      {/* Newsletter */}
      <section id="updates" className="mx-auto max-w-xl scroll-mt-8 px-6 py-16">
        {NEWSLETTER_ON ? (
          <NewsletterSignup
            variant="card"
            source={c.lang === "en" ? "charm" : "charm-" + c.lang}
            title={c.newsTitle}
            description={c.newsBody}
            consentLabel={c.consent}
            labels={c.newsLabels}
          />
        ) : (
          <p className="text-center font-serif text-2xl sm:text-3xl">
            {c.follow}{" "}
            <a href={UPDATES_MAILTO(c.lang)} className="underline decoration-[#3d5a4a] underline-offset-4 hover:text-[#3d5a4a]">
              {CONTACT_EMAIL}
            </a>
          </p>
        )}
      </section>

      <footer className="mx-auto max-w-6xl px-6 pb-28 pt-4 text-sm text-[#1a1a1a]/50">
        <p>
          {c.footerApp}
        </p>
        <p className="mt-2">© {new Date().getFullYear()} Emir Duruduygu</p>
      </footer>
    </div>
  )
}
