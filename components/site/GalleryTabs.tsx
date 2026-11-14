'use client'

// Photographs / Moodboard tabs shared by every skin's gallery. Both panels are server-rendered;
// this only switches which one is shown. "#moodboard" deep-links to the moodboard (the old
// /moodboard route redirects there). With no references (settings: empty_sections, lib/routes/gallery)
// the moodboard tab is left out (`mood={false}`) or its panel says it's coming (`soon`).
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import s from './GalleryTabs.module.css'

export type GalleryTab = 'photos' | 'mood'

const Ctx = createContext<{ tab: GalleryTab; select: (t: GalleryTab) => void; mood: boolean; soon: boolean } | null>(null)

const useTabs = () => {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('GalleryTabs components must be inside <GalleryTabs>')
  return ctx
}

export default function GalleryTabs({ children, mood = true, soon = false }: { children: ReactNode; mood?: boolean; soon?: boolean }) {
  const [tab, setTab] = useState<GalleryTab>('photos')

  useEffect(() => {
    const sync = () => setTab(mood && window.location.hash === '#moodboard' ? 'mood' : 'photos')
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [mood])

  const select = useCallback((next: GalleryTab) => {
    setTab(next)
    const url = next === 'mood' ? '#moodboard' : window.location.pathname + window.location.search
    window.history.replaceState(window.history.state, '', url)
  }, [])

  return <Ctx.Provider value={{ tab, select, mood, soon }}>{children}</Ctx.Provider>
}

export function TabButton({ tab, className, children }: { tab: GalleryTab; className?: string; children: ReactNode }) {
  const { tab: current, select, mood } = useTabs()
  if (tab === 'mood' && !mood) return null
  return (
    <button
      type="button"
      role="tab"
      id={`tab-${tab}`}
      aria-selected={current === tab}
      aria-controls={`panel-${tab}`}
      className={className}
      onClick={() => select(tab)}
    >
      {children}
    </button>
  )
}

export function TabPanel({ tab, className, children }: { tab: GalleryTab; className?: string; children: ReactNode }) {
  const { tab: current, mood, soon } = useTabs()
  if (tab === 'mood' && !mood) return null
  return (
    <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} hidden={current !== tab} className={className}>
      {tab === 'mood' && soon ? <p className={s.soon}>Moodboard coming soon.</p> : children}
    </div>
  )
}

/** Renders its children only while the given tab is active (labels, counters, window titles). */
export function WhenTab({ tab, children }: { tab: GalleryTab; children: ReactNode }) {
  const { tab: current } = useTabs()
  return current === tab ? <>{children}</> : null
}
