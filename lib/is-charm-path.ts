// /charm is live while the rest of the site is under construction.
// Site-wide chrome (splash, Spotify, social buttons) stays off these pages.
export function isCharmPath(pathname: string | null | undefined) {
  return pathname === "/charm" || Boolean(pathname?.startsWith("/charm/"))
}
