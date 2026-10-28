import { NextResponse } from 'next/server'
import { NOT_PLAYING, toNowPlaying, type NowPlaying } from '@/lib/now-playing'

const client_id = process.env.SPOTIFY_CLIENT_ID
const client_secret = process.env.SPOTIFY_CLIENT_SECRET
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN

const basic = Buffer.from(`${client_id}:${client_secret}`).toString('base64')
const NOW_PLAYING_ENDPOINT = 'https://api.spotify.com/v1/me/player/currently-playing'
const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token'

// Asked on every request, never prerendered at build time
export const dynamic = 'force-dynamic'

// The CDN keeps a reply for 30 s and serves it stale for 60 s more while it refreshes, so Spotify is
// asked about twice a minute however many visitors there are. The players poll every 30 s.
const reply = (body: NowPlaying) =>
  NextResponse.json(body, { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } })

async function getAccessToken() {
  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refresh_token || '',
    }),
  })

  return response.json()
}

async function getNowPlaying() {
  const { access_token } = await getAccessToken()

  return fetch(NOW_PLAYING_ENDPOINT, {
    headers: {
      Authorization: `Bearer ${access_token}`,
    },
  })
}

export async function GET() {
  // Not configured: quietly nothing playing (the players fall back to About's "listening")
  if (!client_id || !client_secret || !refresh_token) return reply(NOT_PLAYING)

  try {
    const response = await getNowPlaying()

    // 204 = nothing playing; errors (expired token, rate limit) read the same to visitors
    if (response.status === 204) return reply(NOT_PLAYING)
    if (!response.ok) {
      console.error('Spotify API error: status', response.status)
      return reply(NOT_PLAYING)
    }

    return reply(toNowPlaying(await response.json()))
  } catch (error) {
    console.error('Spotify API error:', error)
    return reply(NOT_PLAYING)
  }
}
