import Link from 'next/link'
import { KINDS } from '@/lib/tv'
import './phase36.css'
// Carte vidéo compacte (Phase 36) : miniature 16/9, petit bouton lecture, badge direct, titre sur 2 lignes.
const short = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Kinshasa' })
export default function VideoCard({ v }) {
  if (!v) return null
  const thumb = v.youtube_id ? `https://i.ytimg.com/vi/${v.youtube_id}/mqdefault.jpg` : null
  return (
    <Link href={`/tv/${v.slug}`} className="vc">
      <span className="vc-media">
        {thumb ? <img src={thumb} alt="" loading="lazy" /> : <span className="vc-ph" />}
        {v.is_live && <span className="vc-live"><i aria-hidden="true" />EN DIRECT</span>}
        <span className="vc-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M8 5.500v13l11-6.500z" /></svg></span>
      </span>
      <span className="vc-body">
        <span className="vc-meta">{KINDS[v.kind] || 'Vidéo'}{v.published_at ? ` · ${short(v.published_at)}` : ''}</span>
        <span className="vc-title">{v.title}</span>
      </span>
    </Link>)
}
