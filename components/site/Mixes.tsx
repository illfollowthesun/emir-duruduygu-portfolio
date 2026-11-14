// DJ mixes (content/mixes), on About in every skin. Renders nothing while there are none, so the
// section stays hidden until the first real mix is added. Each skin passes a class for its spacing;
// colours and type come from the skin's own tokens.
import type { Mix } from '@/lib/content'
import MixPlayer from './MixPlayer'
import s from './Mixes.module.css'

const when = (iso: string | null) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : null)

export default function Mixes({ mixes, className }: { mixes: Mix[]; className?: string }) {
  if (!mixes.length) return null
  return (
    <section className={`${s.mixes} ${className ?? ''}`} aria-labelledby="mixes-title">
      <h2 id="mixes-title" className={s.head}>
        DJ mixes <span className={s.count}>{String(mixes.length).padStart(2, '0')}</span>
      </h2>
      <ul className={s.list}>
        {mixes.map((m) => (
          <li key={m.slug} className={s.mix}>
            <div className={s.top}>
              <h3 className={s.title}>{m.title}</h3>
              {m.date && <time dateTime={m.date} className={s.date}>{when(m.date)}</time>}
            </div>
            {m.note && <p className={s.note}>{m.note}</p>}
            <div className={s.player}>
              <MixPlayer feed={m.feed} title={m.title} />
              <a href={m.url} target="_blank" rel="noopener noreferrer" className={s.out}>
                Mixcloud ↗
              </a>
            </div>
            {m.tracklist.length > 0 && (
              <details className={s.tracks}>
                <summary>Tracklist · {m.tracklist.length}</summary>
                <ol>
                  {m.tracklist.map((t, i) => (
                    <li key={i}>
                      <span className={s.time}>{t.time}</span>
                      <span>
                        {t.artist}
                        {t.artist && t.title ? ' — ' : ''}
                        {t.title}
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
