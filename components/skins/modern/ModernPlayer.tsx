'use client'

// The masthead's Now Playing cell (README "Modernist Home" 2): the live Spotify track with its cover,
// elapsed time and progress, linking to the song; when nothing plays, About's "listening" album as
// "Last on repeat"; without one, nothing.
import AlbumArt from '@/components/site/AlbumArt'
import { useNowPlaying } from '@/components/site/useNowPlaying'
import { formatTime, fraction, nowPlayingView } from '@/lib/now-playing'
import s from './OHome.module.css'

const Head = ({ label }: { label: string }) => (
  <div className={s.playerHead}>
    <span>{label}</span>
    <span className={s.spotify}>
      <span className={s.square} aria-hidden="true" />
      SPOTIFY
    </span>
  </div>
)

export default function ModernPlayer({ listening }: { listening: string }) {
  const view = nowPlayingView(useNowPlaying(), listening)
  if (view.kind === 'hidden') return null

  if (view.kind === 'fallback') {
    return (
      <div className={s.player}>
        <Head label="LAST ON REPEAT" />
        <div className={s.playerBody}>
          <span className={`${s.square} ${s.mobOnly}`} aria-hidden="true" />
          <div className={s.track}>
            <div className={s.trackTitle}>{view.text}</div>
            <div className={`${s.trackArtist} ${s.mobOnly}`}>Last on repeat</div>
          </div>
        </div>
      </div>
    )
  }

  const t = view.track
  return (
    <a
      href={t.songUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${s.player} ${s.playerLink}`}
      aria-label={`Now playing: ${t.title} by ${t.artist}. Open in Spotify`}
    >
      <Head label="NOW PLAYING" />
      <div className={s.playerBody}>
        {t.albumImageUrl ? (
          <AlbumArt src={t.albumImageUrl} size={48} className={s.cover} />
        ) : (
          <span className={`${s.square} ${s.mobOnly}`} aria-hidden="true" />
        )}
        <div className={s.track}>
          <div className={s.trackTitle}>{t.title}</div>
          <div className={s.trackArtist}>{t.artist}</div>
        </div>
        <div className={s.trackTime}>{formatTime(t.progress)}</div>
      </div>
      <div className={s.progress} aria-hidden="true">
        <span className={s.progressBar} style={{ transform: `scaleX(${fraction(t)})` }} />
      </div>
    </a>
  )
}
