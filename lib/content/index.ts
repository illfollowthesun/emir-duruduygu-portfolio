// The one data interface for the site. Pick the source with CONTENT_SOURCE=files|mock|directus:
//   files    content/ in this repo, edited with Keystatic at /keystatic (the default)
//   mock     lib/content/mock — the original placeholder set, kept for tests
//   directus a Directus instance (SCHEMA.md), optional for later
// Pages and components import from here only — never from an adapter.
import 'server-only'
import { readFile } from 'node:fs/promises'
import { cache } from 'react'
import { directusAdapter } from './directus'
import { filesAdapter } from './files'
import { SITE_EMAIL, SITE_LINKS } from './links'
import { mockAdapter } from './mock'
import type { About, ContentAdapter, EmptySections, LabNote, Mix, Mood, Photo, Post, Project, Settings, Skin } from './types'
import { isTemplate, mixcloudFeed } from './util'

export type * from './types'

export type ContentSource = 'files' | 'mock' | 'directus'

const ADAPTERS: Record<ContentSource, ContentAdapter> = { files: filesAdapter, mock: mockAdapter, directus: directusAdapter }

export function contentSource(): ContentSource {
  const source = process.env.CONTENT_SOURCE
  return source === 'mock' || source === 'directus' ? source : 'files'
}

const adapter = (): ContentAdapter => ADAPTERS[contentSource()]

/** CONTENT_EMPTY=posts renders the journal's empty state (review only; MOCK_EMPTY is the old name). */
const emptied = (what: string) => (process.env.CONTENT_EMPTY ?? process.env.MOCK_EMPTY ?? '').split(',').includes(what)

/** A failing CMS must not take the site down: log it and render empty states instead. */
async function safely<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run()
  } catch (error) {
    console.error(`[content] ${contentSource()} ${label} failed:`, error instanceof Error ? error.message : error)
    return fallback
  }
}

/**
 * settings: empty_sections — whether template journal/moodboard entries are shown (see EmptySections).
 * EMPTY_SECTIONS=hide|soon overrides it for a review build (like CONTENT_EMPTY; never set it in production).
 */
export const getEmptySections = cache(async (): Promise<EmptySections> => {
  const review = process.env.EMPTY_SECTIONS
  if (review === 'hide' || review === 'soon' || review === 'placeholder') return review
  return (await getSettings()).emptySections
})

export const getPhotos = cache((): Promise<Photo[]> => safely('photos', () => adapter().photos(), []))
export const getMood = cache(async (): Promise<Mood[]> => {
  const mood = await safely('mood', () => adapter().mood(), [])
  return (await getEmptySections()) === 'placeholder' ? mood : mood.filter((m) => m.image)
})
export const getPosts = cache(async (): Promise<Post[]> => {
  if (emptied('posts')) return []
  const posts = await safely('posts', () => adapter().posts(), [])
  return (await getEmptySections()) === 'placeholder' ? posts : posts.filter((p) => !isTemplate(p.title))
})

/**
 * DJ mixes; About shows the section only when there is one. MIXES_FIXTURE=<json file> replaces
 * them with a test fixture (tests/fixtures/mixes.fake.json) for local review — never in production.
 */
export const getMixes = cache(async (): Promise<Mix[]> => {
  const fixture = process.env.MIXES_FIXTURE
  if (fixture && process.env.VERCEL_ENV !== 'production') {
    return safely('mixes fixture', async () => {
      const rows = JSON.parse(await readFile(fixture, 'utf8')) as Omit<Mix, 'feed'>[]
      return rows.flatMap((m) => {
        const feed = mixcloudFeed(m.url)
        return feed ? [{ ...m, feed }] : []
      })
    }, [])
  }
  const a = adapter()
  return a.mixes ? safely('mixes', () => a.mixes!(), []) : []
})
export const getProjects = cache(async (): Promise<Project[]> => {
  const [projects, empty] = await Promise.all([safely('projects', () => adapter().projects(), []), getEmptySections()])
  return projects.map((p) => ({ ...p, empty }))
})

/** What About shows when the CMS has nothing yet (or can't be reached). */
const ABOUT_FALLBACK: About = {
  portrait: null,
  summary: '',
  body: [],
  currently: '',
  location: 'Istanbul, TR',
  study: '',
  milestones: [],
  shooting: '',
  listening: '',
}

export const getAbout = cache((): Promise<About> => safely('about', () => adapter().about(), ABOUT_FALLBACK))

export const getSettings = cache(
  (): Promise<Settings> =>
    safely('settings', () => adapter().settings(), {
      homePhoto: {},
      email: SITE_EMAIL,
      links: SITE_LINKS,
      emptySections: 'placeholder',
    }),
)

export interface Sequenced<T> {
  item: T
  index: number
  prev: T
  next: T
  total: number
}

function sequence<T>(list: T[], index: number): Sequenced<T> | null {
  if (index < 0) return null
  const n = list.length
  return { item: list[index], index, prev: list[(index - 1 + n) % n], next: list[(index + 1) % n], total: n }
}

export async function getPhoto(id: string) {
  const photos = await getPhotos()
  return sequence(photos, photos.findIndex((p) => p.id === id))
}

export async function getPost(slug: string) {
  const posts = await getPosts()
  return sequence(posts, posts.findIndex((p) => p.slug === slug))
}

export async function getProject(slug: string) {
  const projects = await getProjects()
  return sequence(projects, projects.findIndex((p) => p.slug === slug))
}

/**
 * Latest design-log entries across projects (Modernist Lab → "01 Lab notes"): each project's newest
 * `perProject` entries, so one busy project can't fill the table; newest first when the dates are real.
 */
export async function getLabNotes(limit = 5, perProject = 2): Promise<LabNote[]> {
  const projects = await getProjects()
  const notes = projects.flatMap((p) => p.log.slice(0, perProject).map((l) => ({ ...l, project: p.name, slug: p.slug })))
  // placeholder dates can't be sorted: keep project order
  if (notes.every((n) => /^\d{4}[.-]\d{2}[.-]\d{2}$/.test(n.date))) notes.sort((a, b) => b.date.localeCompare(a.date))
  return notes.slice(0, limit)
}

/** The admin-picked home photo for a skin; falls back to the first photo that has a file. */
export async function getHomePhoto(skin: Skin): Promise<Photo | null> {
  const [settings, photos] = await Promise.all([getSettings(), getPhotos()])
  const id = settings.homePhoto[skin] ?? null
  return photos.find((p) => p.id === id) ?? photos.find((p) => p.image) ?? photos[0] ?? null
}
