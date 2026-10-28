'use client'

// Soft Club About, "now" → Listening: the track playing on Spotify (cover, title — artist, opens the
// song), else About's "listening" album; without one the row is left out.
import AlbumArt from '@/components/site/AlbumArt'
import { useNowPlaying } from '@/components/site/useNowPlaying'
import { nowPlayingView } from '@/lib/now-playing'
import s from './SAbout.module.css'

export default function SoftListening({ listening }: { listening: string }) {
  const view = nowPlayingView(useNowPlaying(), listening)
  if (view.kind === 'hidden') return null

  if (view.kind === 'fallback') {
    return (
      <li>
        <div className={`${s.row} ${s.nowRow}`}>
          <span className={s.k}>Listening</span>
          <span className={s.v}>{view.text}</span>
          <span className={`${s.arrow} ${s.deskOnly}`} aria-hidden="true" />
        </div>
      </li>
    )
  }

  const t = view.track
  return (
    <li>
      <a href={t.songUrl} target="_blank" rel="noopener noreferrer" className={`${s.row} ${s.nowRow}`}>
        <span className={s.k}>Listening</span>
        <span className={`${s.v} ${s.live}`}>
          {t.albumImageUrl && <AlbumArt src={t.albumImageUrl} size={32} className={s.cover} />}
          <span>
            {t.title} <span className={s.by}>— {t.artist}</span>
          </span>
        </span>
        <span className={`${s.arrow} ${s.deskOnly}`} aria-hidden="true">
          ↗
        </span>
      </a>
    </li>
  )
}
