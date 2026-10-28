'use client'

// Spotify "now playing" for the players in every skin: polls /api/spotify/now-playing every 30 s while
// the tab is visible (none while it is hidden) and advances the track's progress locally, once a
// second, between polls.
import { useEffect, useState } from 'react'
import { parseNowPlaying, progressAt, type NowPlaying } from '@/lib/now-playing'

const ENDPOINT = '/api/spotify/now-playing'
const POLL_MS = 30_000

/** null until the first reply arrives; the players show their fallback meanwhile. */
export function useNowPlaying(): NowPlaying | null {
  // `at`: when the reply's progress was true
  const [polled, setPolled] = useState<{ data: NowPlaying; at: number } | null>(null)
  const [now, setNow] = useState(0)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let request: AbortController | undefined

    const poll = async () => {
      clearTimeout(timer)
      request?.abort()
      const current = (request = new AbortController())
      try {
        const res = await fetch(ENDPOINT, { signal: current.signal })
        // a reply from the CDN cache is `Age` seconds old
        const age = Number(res.headers.get('age')) || 0
        const data = parseNowPlaying(res.ok ? await res.json() : null)
        setPolled({ data, at: Date.now() - age * 1000 })
      } catch {
        if (current.signal.aborted) return
        // offline: keep what is shown and try again on the next poll
      }
      timer = setTimeout(poll, POLL_MS)
    }

    const onVisibility = () => {
      if (!document.hidden) return void poll()
      clearTimeout(timer)
      request?.abort()
    }

    if (!document.hidden) poll()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      clearTimeout(timer)
      request?.abort()
    }
  }, [])

  const playing = polled?.data.isPlaying === true
  useEffect(() => {
    if (!playing) return
    let tick: ReturnType<typeof setInterval> | undefined
    const start = () => {
      clearInterval(tick)
      if (document.hidden) return
      setNow(Date.now())
      tick = setInterval(() => setNow(Date.now()), 1000)
    }
    start()
    document.addEventListener('visibilitychange', start)
    return () => {
      document.removeEventListener('visibilitychange', start)
      clearInterval(tick)
    }
  }, [playing])

  const data = polled?.data ?? null
  if (!polled || !data?.isPlaying) return data
  return { ...data, progress: progressAt(data, now - polled.at) }
}
