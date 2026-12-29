'use client'
import { useEffect, useRef, useState } from 'react'
import './phase9.css'
import './phase38.css'
// Découpe en phrases de ~220 caractères : les longs textes sont coupés par certains navigateurs.
function chunks(text) {
  const parts = text.replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]*\s*/g) || [text]
  const out = []; let cur = ''
  for (const p of parts) { if ((cur + p).length > 220) { if (cur) out.push(cur.trim()); cur = p } else cur += p }
  if (cur.trim()) out.push(cur.trim())
  return out
}
const I = {
  head: <path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2zM20 15a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2z" />,
  pause: <path d="M8 5v14M16 5v14" />, play: <path fill="currentColor" stroke="none" d="M8 5.500v13l11-6.500z" />, stop: <rect x="6" y="6" width="12" height="12" rx="1.500" fill="currentColor" stroke="none" />,
}
const Ic = ({ k }) => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[k]}</svg>
export default function ListenButton({ text }) {
  const [ok, setOk] = useState(false)
  const [state, setState] = useState('idle')
  const [pos, setPos] = useState(0)
  const parts = useRef([]), voice = useRef(null), active = useRef(false)
  const mins = Math.max(1, Math.round(text.split(/\s+/).length / 150))
  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    setOk(true)
    const pick = () => { const vs = speechSynthesis.getVoices(); voice.current = vs.find(v => /^fr[-_]/i.test(v.lang)) || vs.find(v => v.lang?.toLowerCase().startsWith('fr')) || null }
    pick(); speechSynthesis.onvoiceschanged = pick
    return () => { try { speechSynthesis.cancel() } catch {} }
  }, [])
  function speak(i) {
    if (!active.current) return
    if (i >= parts.current.length) { stop(); return }
    setPos(Math.round((i / parts.current.length) * 100))
    const u = new SpeechSynthesisUtterance(parts.current[i])
    u.lang = 'fr-FR'; if (voice.current) u.voice = voice.current
    u.onend = () => speak(i + 1)
    u.onerror = e => { if (e.error !== 'canceled' && e.error !== 'interrupted') stop() }
    speechSynthesis.speak(u)
  }
  function start() { speechSynthesis.cancel(); parts.current = chunks(text); active.current = true; setState('play'); speak(0) }
  function pause() { try { speechSynthesis.pause(); setState('pause') } catch { stop() } }
  function resume() { try { speechSynthesis.resume(); setState('play') } catch { start() } }
  function stop() { active.current = false; try { speechSynthesis.cancel() } catch {} setState('idle'); setPos(0) }
  if (!ok) return null
  return (
    <div className="listen ls" role="group" aria-label="Écouter cet article">
      {state === 'idle' && <button type="button" className="ls-b main" onClick={start}><Ic k="head" />Écouter l’article</button>}
      {state === 'play' && <button type="button" className="ls-b main" onClick={pause}><Ic k="pause" />Pause</button>}
      {state === 'pause' && <button type="button" className="ls-b main" onClick={resume}><Ic k="play" />Reprendre</button>}
      {state !== 'idle' && <button type="button" className="ls-b" onClick={stop} aria-label="Arrêter"><Ic k="stop" /></button>}
      {state !== 'idle' && <span className="lbar" aria-hidden="true"><span style={{ width: `${pos}%` }} /></span>}
      <span className="st" role="status">{state === 'idle' ? `${mins} min` : state === 'play' ? 'Lecture en cours…' : 'En pause'}</span>
    </div>)
}
