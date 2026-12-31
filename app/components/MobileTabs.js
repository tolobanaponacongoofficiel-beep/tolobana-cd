'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
const P = {
  home: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h5v-6h4v6h5V10" /></>,
  bank: <><path d="M3 9l9-5 9 5" /><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18" /></>,
  chart: <><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 6-7" /></>,
  paper: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
}
const icon = s => /politi/.test(s) ? 'bank' : /econom|financ/.test(s) ? 'chart' : 'paper'
const Ic = ({ k }) => <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[k]}</svg>
// Barre d'onglets en bas du téléphone (La Une · 2 rubriques · Menu) + tiroir « Menu » avec tout le site.
export default function MobileTabs({ cats = [], live, staff, user }) {
  const p = usePathname() || '/', [open, setOpen] = useState(false), [closing, setClosing] = useState(false)
  const close = () => { setClosing(true); setTimeout(() => { setOpen(false); setClosing(false) }, 240) }
  useEffect(() => { setOpen(false); setClosing(false) }, [p])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])
  const tabs = cats.slice(0, 2)
  const svc = [['/en-continu', 'En continu'], ['/direct-foot', 'Direct Foot'], ['/tv', 'Tolobana TV'], ['/stories', 'Stories'], ['/verification', 'Vérification'], ['/meteo', 'Météo'], ['/taux', 'Taux de change'], ['/agenda', 'Agenda'], ['/favoris', 'Mes favoris'], ['/alertes', 'Alertes info'], ['/annoncer', 'Annoncer chez nous'], ['/contact', 'Contact']]
  return (<>
    <nav className="mtabs" aria-label="Navigation">
      <Link href="/" className={p === '/' ? 'on' : undefined}><Ic k="home" /><span>LA UNE</span></Link>
      {tabs.map(c => <Link key={c.slug} href={`/?rubrique=${c.slug}`}><Ic k={icon(c.slug)} /><span>{c.name.toUpperCase()}</span></Link>)}
      <button type="button" className={open ? 'on' : undefined} onClick={() => (open ? close() : setOpen(true))} aria-expanded={open} aria-controls="mtabs-sheet"><Ic k="menu" /><span>Menu</span></button>
    </nav>
    {open && <div id="mtabs-sheet" className={`msheet${closing ? ' closing' : ''}`} role="dialog" aria-modal="true" aria-label="Menu">
      <div className="msheet-h"><b>Menu</b><button type="button" onClick={close} aria-label="Fermer"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M5 5l14 14M19 5L5 19" /></svg></button></div>
      {live && <Link href={`/direct/${live}`} className="msheet-live">● EN DIRECT</Link>}
      <h3>Rubriques</h3><div className="msheet-g">{cats.map(c => <Link key={c.slug} href={`/?rubrique=${c.slug}`}>{c.name}</Link>)}</div>
      <h3>Services</h3><div className="msheet-g">{svc.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</div>
      <div className="msheet-g">{staff ? <Link href="/dashboard" className="y">Mon espace</Link> : !user ? <Link href="/redaction">Espace rédaction</Link> : null}</div>
    </div>}
  </>)
}
