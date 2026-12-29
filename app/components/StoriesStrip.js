import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase/server'
import { isMediaUrl } from '@/lib/blocks'
import './phase11.css'
import './phase38.css'
// Bandeau « Stories » de l'accueil (Phase 38) : vignettes verticales compactes, image cadrée sur le haut (visages), défilement au doigt.
const LABEL_KEYS = ['category', 'category_name', 'rubrique', 'kicker', 'tag', 'label']
export default async function StoriesStrip() {
  const { data } = await supabaseServer().from('stories').select('*').eq('is_published', true).order('created_at', { ascending: false }).limit(12)
  const list = (data || []).filter(s => isMediaUrl(s.image_url))
  if (!list.length) return null
  return (
    <section className="stories-strip st" aria-label="Stories">
      <div className="sec-head"><h2 className="sec">Stories <span className="badge">{list.length}</span></h2><Link href="/stories">Toutes les stories</Link></div>
      <div className="st-row" tabIndex={0} role="list">
        {list.map(s => {
          const key = LABEL_KEYS.find(k => typeof s[k] === 'string' && s[k].trim())
          const fy = Number.isFinite(Number(s.focal_y)) && s.focal_y !== null && s.focal_y !== '' ? Math.min(100, Math.max(0, Number(s.focal_y))) : 22
          return (<div key={s.id} role="listitem" className="st-item">
            <Link href={s.article_slug ? `/article/${s.article_slug}` : '/stories'} className="st-card" aria-label={s.title}>
              <img src={s.image_url} alt="" loading="lazy" style={{ objectPosition: `50% ${fy}%` }} />
              <span className="st-fade" aria-hidden="true" />
              <span className="st-tx">{key && <em>{s[key]}</em>}<b>{s.title}</b></span>
            </Link></div>)
        })}
      </div>
    </section>)
}
