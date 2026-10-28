// Spotify "now playing": the reply of /api/spotify/now-playing and what the players show from it.
// Pure functions only, shared by the route, the client hook (components/site/useNowPlaying) and tests.

export type Track = {
  isPlaying: true
  title: string
  artist: string
  album: string
  albumImageUrl: string | null
  songUrl: string
  /** ms into the track */
  progress: number
  /** ms */
  duration: number
}

export type NowPlaying = Track | { isPlaying: false }

export const NOT_PLAYING: NowPlaying = { isPlaying: false }

/** What a player shows: the live track, else About's "listening" album, else nothing. */
export type NowPlayingView = { kind: 'live'; track: Track } | { kind: 'fallback'; text: string } | { kind: 'hidden' }

type SpotifyCurrentlyPlaying = {
  is_playing?: boolean
  currently_playing_type?: string
  progress_ms?: number | null
  item?: {
    name: string
    duration_ms: number
    artists: { name: string }[]
    album: { name: string; images: { url: string }[] }
    external_urls: { spotify: string }
  } | null
}

/** The route's reply for Spotify's currently-playing object: music only (no podcasts or ads), only while playing. */
export function toNowPlaying(song: SpotifyCurrentlyPlaying | null): NowPlaying {
  const item = song?.item
  if (!song?.is_playing || song.currently_playing_type !== 'track' || !item) return NOT_PLAYING
  return {
    isPlaying: true,
    title: item.name,
    artist: item.artists.map((a) => a.name).join(', '),
    album: item.album.name,
    albumImageUrl: item.album.images[0]?.url ?? null,
    songUrl: item.external_urls.spotify,
    progress: song.progress_ms ?? 0,
    duration: item.duration_ms,
  }
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const ms = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)
const https = (v: unknown, host?: string) => {
  try {
    const url = new URL(str(v))
    return url.protocol === 'https:' && (!host || url.hostname === host) ? url.href : null
  } catch {
    return null
  }
}

/** Reads the route's JSON in the browser. Anything unexpected counts as nothing playing. */
export function parseNowPlaying(json: unknown): NowPlaying {
  const j = (json && typeof json === 'object' ? json : {}) as Record<string, unknown>
  const title = str(j.title)
  const songUrl = https(j.songUrl)
  if (j.isPlaying !== true || !title || !songUrl) return NOT_PLAYING
  return {
    isPlaying: true,
    title,
    artist: str(j.artist),
    album: str(j.album),
    // next/image only accepts Spotify's image host (next.config images.remotePatterns)
    albumImageUrl: https(j.albumImageUrl, 'i.scdn.co'),
    songUrl,
    progress: ms(j.progress),
    duration: ms(j.duration),
  }
}

/** `data` is null until the first reply arrives (and when it never does): the fallback shows meanwhile. */
export function nowPlayingView(data: NowPlaying | null, listening: string): NowPlayingView {
  if (data?.isPlaying) return { kind: 'live', track: data }
  const text = listening.trim()
  return text ? { kind: 'fallback', text } : { kind: 'hidden' }
}

/** The track's position `elapsed` ms after it was reported, never past its end. */
export const progressAt = (track: Track, elapsed: number) =>
  track.duration ? Math.min(track.duration, track.progress + Math.max(0, elapsed)) : track.progress

/** 0–1, for progress bars. */
export const fraction = (track: Track) => (track.duration ? Math.min(1, track.progress / track.duration) : 0)

/** "02:38" */
export function formatTime(value: number) {
  const s = Math.floor(ms(value) / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/** Search pages for the same song elsewhere (plain links, no API). */
export function searchLinks(track: Pick<Track, 'title' | 'artist'>) {
  const q = encodeURIComponent([track.title, track.artist].filter(Boolean).join(' '))
  return {
    youtube: `https://www.youtube.com/results?search_query=${q}`,
    bandcamp: `https://bandcamp.com/search?q=${q}`,
  }
}
