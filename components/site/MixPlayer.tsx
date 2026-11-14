'use client'

// One mix's player: a button until it's pressed, then Mixcloud's widget. Nothing is loaded from
// Mixcloud (scripts, cookies) before the visitor asks for it.
import { useState } from 'react'
import { mixcloudWidget } from '@/lib/content/util'
import s from './Mixes.module.css'

export default function MixPlayer({ feed, title }: { feed: string; title: string }) {
  const [on, setOn] = useState(false)
  if (on) {
    return (
      <iframe
        className={s.frame}
        title={`${title} — Mixcloud player`}
        src={`${mixcloudWidget(feed)}&autoplay=1`}
        width="100%"
        height="120"
        allow="autoplay; encrypted-media"
        loading="lazy"
      />
    )
  }
  return (
    <button type="button" className={s.play} onClick={() => setOn(true)}>
      <span aria-hidden="true">▶</span> Play here <span className={s.via}>(loads Mixcloud)</span>
    </button>
  )
}
