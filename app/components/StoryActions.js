'use client'
import { useState } from 'react'
import './phase11.css'
import './phase44.css'
import { renderStoryImage } from '@/lib/storyimage'
const IcShare = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
const IcWa = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.5A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.3 15l-.3-.2-3 .85.9-2.9-.2-.3a8.1 8.1 0 0 1 6.9-12.45Zm-3 3.7c-.2 0-.5.1-.7.35-.25.3-.95.9-.95 2.2s.95 2.55 1.1 2.7c.15.2 1.9 3 4.7 4.1 2.3.9 2.8.7 3.3.65.5-.05 1.6-.65 1.8-1.3.2-.65.2-1.2.15-1.3-.05-.1-.25-.2-.5-.3l-1.65-.8c-.2-.1-.4-.15-.55.1-.2.25-.65.8-.8.95-.15.15-.3.2-.55.05-.25-.1-1-.37-1.95-1.2-.7-.65-1.2-1.45-1.35-1.7-.15-.25 0-.4.1-.5l.4-.45c.1-.15.15-.25.25-.4.05-.15.05-.3 0-.4l-.75-1.85c-.2-.45-.4-.4-.55-.4Z" /></svg>
export default function StoryActions({ story, url, org }) {
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  async function shareImage() {
    setBusy(true); setMsg('')
    try {
      const blob = await renderStoryImage(story, { org, url, summary: story.summary })
      const file = new File([blob], `story-${story.id}.png`, { type: 'image/png' })
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${story.title}\n${url}` }) }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `story-${story.id}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
    } catch (e) { if (e?.name !== 'AbortError') setMsg('Image impossible à créer ici : faites une capture d’écran de la carte.') }
    finally { setBusy(false) }
  }
  return (
    <div className="story-actions">
      <button type="button" className="sa" onClick={shareImage} disabled={busy}><IcShare />{busy ? 'Création…' : 'Partager l’image'}</button>
      <a className="sa wa" href={`https://wa.me/?text=${encodeURIComponent(`${story.title}\n${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Partager sur WhatsApp" title="WhatsApp"><IcWa /></a>
      {msg && <p className="err" role="alert">{msg}</p>}
    </div>)
}
