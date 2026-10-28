// A track's album cover from Spotify (i.scdn.co, allowed in next.config images.remotePatterns): small,
// lazy and square as Spotify serves it. Decorative: the title and artist always sit next to it.
import Image from 'next/image'

export default function AlbumArt({ src, size, className }: { src: string; size: number; className?: string }) {
  return <Image src={src} alt="" width={size} height={size} sizes={`${size}px`} loading="lazy" className={className} />
}
