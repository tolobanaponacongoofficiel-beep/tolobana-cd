'use client'
import { useState } from 'react'
import './phase38.css'
const P = {
  wa: 'M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm5.200 14.200c-.2.600-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.2.1.300 0 .5l-.3.400-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.4.100.6-.1l.8-1c.2-.2.400-.2.600-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.400z',
  fb: 'M13.500 21v-8h2.700l.5-3.200h-3.200V7.900c0-.9.400-1.600 1.700-1.600h1.600V3.400C16.100 3.300 15.100 3.200 14 3.200c-2.400 0-4 1.500-4 4.100v2.500H7.300V13H10v8z',
  in: 'M6.500 9H3.400v11.600h3.100zM5 4a1.800 1.800 0 1 0 0 3.600A1.800 1.800 0 0 0 5 4zm5.600 5H7.700v11.600h3.100v-5.700c0-1.600.6-2.700 2-2.700 1.300 0 1.800 1 1.800 2.700v5.700h3.100v-6.500c0-3-1.600-4.400-3.700-4.400-1.600 0-2.500.9-2.900 1.500z',
  x: 'M17.800 3h3.100l-6.700 7.700L22 21h-6.200l-4.800-6.300L5.500 21H2.400l7.200-8.200L2 3h6.300l4.400 5.800zm-1.100 16.200h1.700L7.300 4.700H5.500z',
}
export default function ShareBar({ url, title, label = 'Partager cet article' }) {
  const [msg, setMsg] = useState('')
  const u = encodeURIComponent(url), t = encodeURIComponent(title)
  const nets = [
    { k: 'WhatsApp', c: 'wa', p: 'wa', href: `https://wa.me/?text=${t}%20${u}` },
    { k: 'Facebook', c: 'fb', p: 'fb', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { k: 'LinkedIn', c: 'in', p: 'in', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { k: 'X', c: 'x', p: 'x', href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
  ]
  async function more() {
    try { if (navigator.share) { await navigator.share({ title, url }); return } } catch { return }
    try { await navigator.clipboard.writeText(url); setMsg('Lien copié') } catch { window.prompt('Copiez le lien :', url) }
    setTimeout(() => setMsg(''), 2500)
  }
  return (
    <div className="sb" role="group" aria-label={label}>
      <span className="sb-l">Partager</span>
      {nets.map(n => (
        <a key={n.k} className={`sb-b ${n.c}`} href={n.href} target="_blank" rel="noopener noreferrer" aria-label={`Partager sur ${n.k}`} title={n.k}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={P[n.p]} /></svg></a>))}
      <button type="button" className="sb-b more" onClick={more} aria-label="Partager autrement ou copier le lien" title="Copier le lien">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" /></svg></button>
      <span className="sb-msg" role="status">{msg}</span>
    </div>)
}
