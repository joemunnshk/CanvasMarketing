import { useState } from 'react'

/** A card picture, or "Picture coming soon" when there isn't one yet (or it fails to load). */
export function CardArt({ src, alt, large }: { src: string; alt: string; large?: boolean }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <div className={large ? 'no-art large' : 'no-art'}>Picture coming soon</div>
  return <img src={src} alt={alt} loading={large ? undefined : 'lazy'} decoding="async" onError={() => setFailed(true)} />
}
