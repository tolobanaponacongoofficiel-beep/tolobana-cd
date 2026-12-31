'use client'
import { useState } from 'react'
import { renderStoryImage } from '@/lib/storyimage'

const tag = s => '#' + String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '')
const short = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t)

export function captions(a, org, site) {
  const tags = ['#RDC', '#Kinshasa', a.kicker && tag(a.kicker), '#TolobanaInfo'].filter(Boolean).join(' ')
  const sum = a.summary ? `\n\n${short(a.summary, 220)}` : ''
  return {
    facebook: `${a.title}${sum}\n\nLire la suite : ${a.url}\n\n${tags}`,
    whatsapp: `*${a.title}*${sum}\n\n${a.url}\n_${org} · ${site}_`,
    x: `${short(a.title, 200)}\n${a.url}\n${tags.split(' ').slice(0, 3).join(' ')}`,
  }
}

function Copy({ text, label = 'Copier' }) {
  const [ok, setOk] = useState(false)
  return <button type="button" className="df-b" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1600) } catch {} }}>{ok ? 'Copié' : label}</button>
}

function Card({ a, org, site }) {
  const c = captions(a, org, site)
  const [net, setNet] = useState('facebook')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const enc = encodeURIComponent
  const links = { facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(a.url)}`, whatsapp: `https://wa.me/?text=${enc(c.whatsapp)}`, x: `https://twitter.com/intent/tweet?text=${enc(c.x)}` }
  async function image() {
    setBusy(true); setErr('')
    try {
      const blob = await renderStoryImage({ id: a.id, title: a.title, image_url: a.image_url, kicker: a.kicker }, { org, url: a.url, summary: a.summary })
      const f = new File([blob], `diffusion-${a.id}.png`, { type: 'image/png' })
      const l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000)
    } catch { setErr('Image impossible à créer (photo non accessible).') } finally { setBusy(false) }
  }
  return (<article className="df-card">
    <div className="df-top">{a.image_url ? <img src={a.image_url} alt="" loading="lazy" decoding="async" /> : <span className="df-noimg" />}
      <div><b>{a.title}</b><small>{a.kicker || 'Article'}</small></div></div>
    <div className="df-tabs" role="tablist">{[['facebook', 'Facebook'], ['whatsapp', 'WhatsApp'], ['x', 'X']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={net === k} className={net === k ? 'on' : ''} onClick={() => setNet(k)}>{l}</button>)}</div>
    <textarea className="df-txt" readOnly value={c[net]} rows={6} onFocus={e => e.target.select()} />
    <div className="df-act">
      <Copy text={c[net]} label="Copier la légende" />
      <a className="df-b pri" href={links[net]} target="_blank" rel="noopener noreferrer">Partager</a>
      <button type="button" className="df-b" onClick={image} disabled={busy || !a.image_url}>{busy ? 'Création…' : 'Image 4:5'}</button>
    </div>
    {err && <p className="err" role="alert">{err}</p>}
  </article>)
}

export default function Diffusion({ items, org, site }) {
  const top = items.slice(0, 5)
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Kinshasa' })
  const digest = `*${org} · Les ${top.length} infos du jour*\n${date}\n\n` + top.map((a, i) => `${i + 1}. ${a.title}\n${a.url}`).join('\n\n') + `\n\n_${site}_`
  return (<>
    {top.length > 0 && <section className="panel df-digest"><h2>Les infos du jour</h2>
      <p className="meta">Récapitulatif à envoyer sur WhatsApp ou à coller dans la newsletter.</p>
      <textarea className="df-txt" readOnly value={digest} rows={Math.min(14, 4 + top.length * 3)} onFocus={e => e.target.select()} />
      <div className="df-act"><Copy text={digest} label="Copier le récapitulatif" /><a className="df-b pri" href={`https://wa.me/?text=${encodeURIComponent(digest)}`} target="_blank" rel="noopener noreferrer">Envoyer sur WhatsApp</a></div></section>}
    <div className="df-grid">{items.map(a => <Card key={a.id} a={a} org={org} site={site} />)}</div>
    {!items.length && <p className="meta">Aucun article publié pour le moment.</p>}
  </>)
}
