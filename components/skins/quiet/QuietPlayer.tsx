'use client'

// softsignal.fm — the Quiet home player (README "Quiet home player"): the live Spotify track on the LCD
// (title — artist, elapsed / length, segment progress), "Open in Spotify" plus search links for the same
// song on YouTube and Bandcamp. When nothing plays, the LCD shows About's "listening" album as
// "Last on repeat" with no buttons; without one, the window is left out.
import { useNowPlaying } from '@/components/site/useNowPlaying'
import { formatTime, fraction, nowPlayingView, searchLinks } from '@/lib/now-playing'
import Window from './Window'
import s from './QHome.module.css'

const Segments = ({ total, lit, className }: { total: number; lit: number; className: string }) => (
  <span className={className} aria-hidden="true">
    {Array.from({ length: total }, (_, i) => (
      <span key={i} className={i < lit ? s.segOn : s.segOff} />
    ))}
  </span>
)

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function QuietPlayer({ listening }: { listening: string }) {
  const view = nowPlayingView(useNowPlaying(), listening)
  if (view.kind === 'hidden') return null
  const t = view.kind === 'live' ? view.track : null
  const line = view.kind === 'live' ? `${view.track.title} — ${view.track.artist}` : view.text
  const done = t ? fraction(t) : 0
  const links = t && searchLinks(t)
  return (
    <Window
      icon={<span className={s.accStar}>★</span>}
      title="softsignal.fm"
      meta={<span className={s.deskOnly}>on repeat</span>}
      className={s.player}
      bodyClassName={s.playerBody}
    >
      <div className={s.lcd}>
        <div className={`${s.lcdStatus} ${s.deskOnly}`}>
          <span>{t ? 'NOW PLAYING' : 'LAST ON REPEAT'}</span>
          {t && <span>SPOTIFY</span>}
        </div>
        <div className={s.lcdTrack}>{line}</div>
        <div className={s.lcdRow}>
          <span className={s.lcdTime}>
            <span aria-hidden="true">88:88</span>
            {t && <span className={s.lcdTimeOn}>{formatTime(t.progress)}</span>}
          </span>
          {t && <span className={s.lcdTotal}>/ {formatTime(t.duration)}</span>}
        </div>
        <Segments total={18} lit={Math.round(done * 18)} className={`${s.segs} ${s.deskOnly}`} />
        <Segments total={12} lit={Math.round(done * 12)} className={`${s.segs} ${s.mobOnly}`} />
      </div>
      {t && links && (
        <div className={s.controls}>
          <a href={t.songUrl} {...external} className={`${s.ctl} ${s.open}`}>
            Open in Spotify <span aria-hidden="true">↗</span>
          </a>
          <span className={s.alsoOn}>
            <a href={links.youtube} {...external} className={s.accLink}>
              YouTube
            </a>
            <span aria-hidden="true">·</span>
            <a href={links.bandcamp} {...external} className={s.accLink}>
              Bandcamp
            </a>
          </span>
        </div>
      )}
    </Window>
  )
}
