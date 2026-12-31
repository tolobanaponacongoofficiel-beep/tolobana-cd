import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase/server'
import { TYPES } from '@/lib/services'
import { fmtKin } from '@/lib/dates'
import './phase49.css'
const IC = {
  emploi: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  appel: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h7" /></>,
  communique: <><path d="M4 11v2a1 1 0 0 0 1 1h2l5 4V6L7 10H5a1 1 0 0 0-1 1z" /><path d="M16 9a4 4 0 0 1 0 6" /></>,
  deces: <><path d="M12 3v18M7 8h10" /></>,
  annonce: <><path d="M20 12 12 20 4 12V4h8z" /><circle cx="8.5" cy="8.5" r="1" /></>,
}
const Svg = ({ k }) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{IC[k] || IC.annonce}</svg>
// Annonces publiées (offres d'emploi en tête), sous le bandeau « Restez informé ».
export default async function AnnoncesBlock() {
  let rows = []
  try {
    const now = new Date().toISOString()
    const { data } = await supabaseServer().from('service_posts').select('id,type,title,org,location,deadline,published_at')
      .eq('status', 'published').or(`expires_at.is.null,expires_at.gt.${now}`).order('published_at', { ascending: false }).limit(24)
    rows = data || []
  } catch {}
  if (!rows.length) return null
  const rank = t => (t === 'emploi' ? 0 : t === 'appel' ? 1 : 2)
  const list = [...rows].sort((a, b) => rank(a.type) - rank(b.type)).slice(0, 4)
  return (<section className="an" aria-labelledby="an-t"><div className="wrap">
    <div className="an-head"><h2 id="an-t">Annonces &amp; offres</h2><Link href="/services" className="an-all">Tout voir <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></div>
    <div className="an-grid">{list.map(p => {
      const meta = [p.org, p.location].filter(Boolean).join(' · ')
      return (<Link key={p.id} href={`/services/${p.type}/${p.id}`} className={`an-card ${p.type}`}>
        <span className="an-ic"><Svg k={p.type} /></span>
        <span className="an-tx"><small className="an-tag">{TYPES[p.type]?.label || 'Annonce'}</small><b>{p.title}</b>
          {meta && <span className="an-meta">{meta}</span>}
          {p.deadline && <span className="an-dl">Date limite · {fmtKin(`${p.deadline}T12:00:00+01:00`, { dateStyle: 'long' })}</span>}</span>
      </Link>)
    })}</div>
  </div></section>)
}
