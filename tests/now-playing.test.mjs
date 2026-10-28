// npm test — Spotify "now playing" (lib/now-playing.ts): the route's reply, what the players read from
// it, and the fallback to About's "listening" when nothing plays.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  formatTime,
  fraction,
  NOT_PLAYING,
  nowPlayingView,
  parseNowPlaying,
  progressAt,
  searchLinks,
  toNowPlaying,
} from '../lib/now-playing.ts'

const reply = {
  isPlaying: true,
  title: 'Song',
  artist: 'Artist A, Artist B',
  album: 'Album',
  albumImageUrl: 'https://i.scdn.co/image/ab67616d0000b273',
  songUrl: 'https://open.spotify.com/track/1',
  progress: 60_000,
  duration: 240_000,
}

const spotify = {
  is_playing: true,
  currently_playing_type: 'track',
  progress_ms: 60_000,
  item: {
    name: 'Song',
    duration_ms: 240_000,
    artists: [{ name: 'Artist A' }, { name: 'Artist B' }],
    album: { name: 'Album', images: [{ url: 'https://i.scdn.co/image/ab67616d0000b273' }] },
    external_urls: { spotify: 'https://open.spotify.com/track/1' },
  },
}

test('not playing falls back to the "listening" album', () => {
  assert.deepEqual(nowPlayingView(NOT_PLAYING, 'Some Album — Someone'), { kind: 'fallback', text: 'Some Album — Someone' })
})

test('before the first reply (or when it never comes) the fallback shows', () => {
  assert.deepEqual(nowPlayingView(null, 'Some Album'), { kind: 'fallback', text: 'Some Album' })
})

test('not playing and no "listening" album hides the player', () => {
  assert.deepEqual(nowPlayingView(NOT_PLAYING, ''), { kind: 'hidden' })
  assert.deepEqual(nowPlayingView(null, '   '), { kind: 'hidden' })
})

test('a playing track wins over the album', () => {
  const view = nowPlayingView(parseNowPlaying(reply), 'Some Album')
  assert.equal(view.kind, 'live')
  assert.equal(view.track.title, 'Song')
})

test('error replies and malformed JSON read as nothing playing (no error text reaches the page)', () => {
  assert.deepEqual(parseNowPlaying({ isPlaying: false, error: 'Spotify credentials not configured' }), NOT_PLAYING)
  assert.deepEqual(parseNowPlaying(null), NOT_PLAYING)
  assert.deepEqual(parseNowPlaying('nope'), NOT_PLAYING)
  assert.deepEqual(parseNowPlaying({ ...reply, title: '' }), NOT_PLAYING)
  assert.deepEqual(parseNowPlaying({ ...reply, songUrl: 'javascript:alert(1)' }), NOT_PLAYING)
})

test('a cover from any host but i.scdn.co is dropped (next/image would refuse it)', () => {
  assert.equal(parseNowPlaying({ ...reply, albumImageUrl: 'https://example.com/a.jpg' }).albumImageUrl, null)
  assert.equal(parseNowPlaying(reply).albumImageUrl, reply.albumImageUrl)
})

test('the route maps Spotify tracks only, and only while playing', () => {
  assert.deepEqual(toNowPlaying(spotify), reply)
  assert.deepEqual(toNowPlaying({ ...spotify, is_playing: false }), NOT_PLAYING)
  assert.deepEqual(toNowPlaying({ ...spotify, currently_playing_type: 'episode' }), NOT_PLAYING)
  assert.deepEqual(toNowPlaying({ ...spotify, item: null }), NOT_PLAYING)
  assert.deepEqual(toNowPlaying(null), NOT_PLAYING)
})

test('progress advances locally and stops at the end of the track', () => {
  const track = parseNowPlaying(reply)
  assert.equal(progressAt(track, 5_000), 65_000)
  assert.equal(progressAt(track, -1_000), 60_000)
  assert.equal(progressAt(track, 999_000), 240_000)
  assert.equal(fraction(track), 0.25)
  assert.equal(fraction({ ...track, duration: 0 }), 0)
})

test('times read mm:ss', () => {
  assert.equal(formatTime(158_000), '02:38')
  assert.equal(formatTime(0), '00:00')
  assert.equal(formatTime(NaN), '00:00')
})

test('YouTube and Bandcamp links search for title + artist', () => {
  const links = searchLinks({ title: 'Song & Dance', artist: 'Artist' })
  assert.equal(links.youtube, 'https://www.youtube.com/results?search_query=Song%20%26%20Dance%20Artist')
  assert.equal(links.bandcamp, 'https://bandcamp.com/search?q=Song%20%26%20Dance%20Artist')
})
