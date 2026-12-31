'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
// Bandeau « URGENT » rouge en bas de l'écran : dernière alerte, fermable (mémorisé pour la session).
export default function UrgentBar({ item, when }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    try { if (item && sessionStorage.getItem('tl-urgent') !== item.slug) setShow(true) } catch { setShow(!!item) }
  }, [item])
  if (!item || !show) return null
  const close = () => { try { sessionStorage.setItem('tl-urgent', item.slug) } catch {} setShow(false) }
  return (<div className="urg" role="alert">
    <div className="urg-top"><span className="urg-l"><b className="urg-tag"><i aria-hidden="true" />URGENT</b>{when && <time>{when}</time>}</span>
      <button type="button" onClick={close} aria-label="Fermer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M5 5l14 14M19 5L5 19" /></svg></button></div>
    <Link href={`/article/${item.slug}`} className="urg-body">
      {item.image_url && <img loading="lazy" decoding="async" src={item.image_url} alt="" />}
      <span className="urg-tx"><strong>{item.title}</strong><span className="urg-go">Lire l’info <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span></span></Link></div>)
}
