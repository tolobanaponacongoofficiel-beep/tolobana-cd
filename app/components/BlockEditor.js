'use client'
import { useEffect, useRef, useState } from 'react'
import ImageUploader from './ImageUploader'
import ArticleBody from './ArticleBody'
import { youtubeId } from '@/lib/blocks'
import './phase35.css'
import './phase47.css'

const uid = () => Math.random().toString(36).slice(2, 10)
export const newBlock = type => ({ id: uid(), type, text: '', url: '', caption: '' })

// Phase 35 (v2) : éditeur façon WordPress/Gutenberg.
// • Cliquez dans l'espace entre deux blocs → un « + » apparaît → panneau « Ajouter un bloc » (recherche + choix).
// • Dans un paragraphe vide : bouton « + » à droite, ou tapez « / ».
// • Le bloc choisi s'insère exactement à cet endroit ; Entrée coupe le paragraphe et en ouvre un nouveau dessous.
const IC = {
  p: <path d="M5 5h9a4 4 0 0 1 0 8H9v6M9 5v8" />,
  h2: <path d="M5 5v14M13 5v14M5 12h8M17 10l2-1v10M16 19h5" />,
  h3: <path d="M5 5v14M13 5v14M5 12h8M16 9h5l-3 4a3 3 0 1 1-2 4" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.800" /><path d="m21 16-5-5-8 9" /></>,
  youtube: <><rect x="3" y="6" width="18" height="12" rx="3" /><path d="m10 9.500 5 2.500-5 2.500z" /></>,
  quote: <path d="M5 17c0-4 1-7 5-9M13 17c0-4 1-7 5-9M5 17h4v-4M13 17h4v-4" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  link: <path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" />,
  hr: <path d="M4 12h16" />,
  up: <path d="m6 14 6-6 6 6" />, down: <path d="m6 10 6 6 6-6" />,
  dup: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  del: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  plus: <path d="M12 5v14M5 12h14" />, x: <path d="M6 6l12 12M18 6 6 18" />, search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
}
const Ic = ({ k, s = 20 }) => <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IC[k]}</svg>
const KINDS = [['p', 'Paragraphe', 'texte paragraphe'], ['image', 'Image', 'image photo'], ['h2', 'Intertitre', 'titre intertitre'], ['list', 'Liste', 'liste puces'], ['link', 'Lien', 'lien url'], ['quote', 'Citation', 'citation'],
  ['h3', 'Sous-titre', 'sous-titre titre'], ['youtube', 'Vidéo YouTube', 'video youtube'], ['hr', 'Séparateur', 'séparateur ligne']]
const LABEL = Object.fromEntries(KINDS.map(k => [k[0], k[1]]))
const TEXTY = ['p', 'h2', 'h3', 'quote', 'list']
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

function Auto({ value, onChange, inputRef, ...rest }) {
  const el = useRef(null)
  const fit = () => { const t = el.current; if (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px' } }
  useEffect(fit, [value])
  return <textarea {...rest} value={value} onChange={onChange} ref={n => { el.current = n; inputRef?.(n) }} onInput={fit} />
}

// Panneau « Ajouter un bloc » : recherche, 6 choix fréquents, « Tout parcourir ».
function Inserter({ onPick, onClose }) {
  const [q, setQ] = useState(''), [all, setAll] = useState(false), box = useRef(null)
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose() }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) }, [onClose])
  useEffect(() => { box.current?.querySelector('input')?.focus() }, [])
  const s = norm(q.trim())
  const list = s ? KINDS.filter(k => norm(k[1] + ' ' + k[2]).includes(s)) : all ? KINDS : KINDS.slice(0, 6)
  return (<div className="ins-back" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="ins-panel" role="dialog" aria-modal="true" aria-label="Ajouter un bloc" ref={box}>
      <div className="ins-head"><span>Ajouter un bloc</span><button type="button" onClick={onClose} aria-label="Fermer"><Ic k="x" s={22} /></button></div>
      <label className="ins-search"><Ic k="search" s={20} /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher" aria-label="Rechercher un bloc"
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (list[0]) onPick(list[0][0]) } }} /></label>
      <div className="ins-grid">{list.map(k => (<button key={k[0]} type="button" onClick={() => onPick(k[0])}><Ic k={k[0]} s={26} /><span>{k[1]}</span></button>))}
        {!list.length && <p className="ins-none">Aucun bloc ne correspond.</p>}</div>
      {!s && !all && <button type="button" className="ins-all" onClick={() => setAll(true)}>Tout parcourir</button>}
    </div></div>)
}

export default function BlockEditor({ blocks, setBlocks }) {
  const [sel, setSel] = useState(0)
  const [ins, setIns] = useState(null)        // { at, replaceId }
  const [gap, setGap] = useState(null)        // espace actif entre deux blocs
  const [preview, setPreview] = useState(false)
  const refs = useRef({}), root = useRef(null), focusId = useRef(null)

  const patch = (id, p) => setBlocks(bs => bs.map(b => (b.id === id ? { ...b, ...p } : b)))
  useEffect(() => {
    const id = focusId.current
    if (!id || !root.current) return
    const box = root.current.querySelector(`[data-bid="${id}"]`)
    if (!box) return
    focusId.current = null
    box.scrollIntoView({ block: 'center', behavior: 'smooth' })
    const f = box.querySelector('.gb-body textarea,.gb-body input:not([type=file]),.gb-body button')
    if (f) f.focus({ preventScroll: true })
  }, [blocks])

  const insertAt = (at, type, init = {}) => {
    const nb = { ...newBlock(type), ...init }
    setBlocks(bs => { const c = [...bs]; c.splice(Math.max(0, Math.min(at, c.length)), 0, nb); return c })
    focusId.current = nb.id; setSel(at); setGap(null); setPreview(false)
  }
  const pick = type => {
    const t = ins; setIns(null)
    if (!t) return
    const cur = t.replaceId && blocks.find(b => b.id === t.replaceId)
    if (cur && cur.type === 'p' && !cur.text) { patch(cur.id, { type }); focusId.current = cur.id; setGap(null) }   // le paragraphe vide est transformé
    else insertAt(t.at, type)
  }
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= blocks.length) return
    const id = blocks[i].id
    setBlocks(bs => { const c = [...bs];[c[i], c[j]] = [c[j], c[i]]; return c })
    focusId.current = id; setSel(j)
  }
  const dup = i => { const b = blocks[i]; insertAt(i + 1, b.type, { text: b.text, url: b.url, caption: b.caption }) }
  const remove = (i, focusPrev) => {
    if (focusPrev && blocks[i - 1]) focusId.current = blocks[i - 1].id
    setBlocks(bs => bs.filter((_, k) => k !== i)); setSel(Math.max(0, i - 1))
  }

  const wrap = (id, kind) => {
    const ta = refs.current[id]
    if (!ta) return
    const { selectionStart: s, selectionEnd: e, value } = ta
    const chosen = value.slice(s, e)
    let ins
    if (kind === 'link') {
      const u = window.prompt('Adresse du lien (commence par https://)', 'https://')
      if (!u || !/^https?:\/\/\S+$/.test(u.trim())) return
      ins = `[${chosen || 'texte du lien'}](${u.trim()})`
    } else if (kind === 'bold') ins = `**${chosen || 'texte en gras'}**`
    else ins = `*${chosen || 'texte en italique'}*`
    patch(id, { text: value.slice(0, s) + ins + value.slice(e) })
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(s, s + ins.length) })
  }
  const keys = (b, i) => e => {
    if (e.nativeEvent?.isComposing) return
    const mod = e.ctrlKey || e.metaKey, kk = e.key.toLowerCase()
    if (b.type === 'p' && mod && ['b', 'i', 'k'].includes(kk)) { e.preventDefault(); wrap(b.id, kk === 'b' ? 'bold' : kk === 'i' ? 'italic' : 'link'); return }
    if (e.key === 'Enter' && !e.shiftKey && (b.type === 'p' || b.type === 'h2' || b.type === 'h3')) {
      e.preventDefault()
      const t = e.target, s = t.selectionStart ?? b.text.length, en = t.selectionEnd ?? s
      patch(b.id, { text: b.text.slice(0, s).trimEnd() })
      insertAt(i + 1, 'p', { text: b.text.slice(en).trimStart() })
    } else if (e.key === 'Backspace' && !b.text && blocks.length > 1 && TEXTY.includes(b.type)) { e.preventDefault(); remove(i, true) }
  }
  const typeText = (b, v) => { if (b.type === 'p' && !b.text && v === '/') { setIns({ at: blocks.findIndex(x => x.id === b.id) + 1, replaceId: b.id }); return } patch(b.id, { text: v }) }

  const body = (b, i) => {
    const k = keys(b, i), set = p => patch(b.id, p)
    switch (b.type) {
      case 'p': return (<div className="gb-row">
        {(!b.text || i === sel) && <button type="button" className="gb-plus" onMouseDown={e => e.preventDefault()} onClick={() => setIns({ at: i + 1, replaceId: b.id })} aria-label="Ajouter un bloc" title="Ajouter un bloc"><Ic k="plus" s={20} /></button>}
        <Auto inputRef={el => { refs.current[b.id] = el }} rows={1} value={b.text} onChange={e => typeText(b, e.target.value)} onKeyDown={k} placeholder="Saisir « / » pour choisir un bloc" /></div>)
      case 'h2': return <input className="gb-h2" value={b.text} onChange={e => set({ text: e.target.value })} onKeyDown={k} placeholder="Intertitre" maxLength={300} />
      case 'h3': return <input className="gb-h3" value={b.text} onChange={e => set({ text: e.target.value })} onKeyDown={k} placeholder="Sous-titre" maxLength={300} />
      case 'image': return (<>
        <ImageUploader value={b.url} onChange={url => set({ url })} label="Choisir une image (médiathèque ou téléversement)" />
        <input className="gb-cap" value={b.caption} onChange={e => set({ caption: e.target.value })} placeholder="Ajouter une légende (et le crédit photo)" maxLength={300} /></>)
      case 'youtube': {
        const id = youtubeId(b.url)
        return (<>
          <input value={b.url} onChange={e => set({ url: e.target.value })} placeholder="Collez le lien YouTube (https://www.youtube.com/watch?v=…)" inputMode="url" />
          {b.url && !id && <p className="err">Ce lien n'est pas un lien YouTube reconnu.</p>}
          {id && <div className="yt-prev"><img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" /><span>Vidéo reconnue</span></div>}
          <input className="gb-cap" value={b.caption} onChange={e => set({ caption: e.target.value })} placeholder="Légende (facultatif)" maxLength={300} /></>)
      }
      case 'quote': return (<div className="gb-quote">
        <Auto rows={2} value={b.text} onChange={e => set({ text: e.target.value })} placeholder="Texte de la citation" />
        <input value={b.caption} onChange={e => set({ caption: e.target.value })} placeholder="Qui parle ? (nom, fonction)" maxLength={200} /></div>)
      case 'list': return <Auto rows={3} value={b.text} onChange={e => set({ text: e.target.value })} placeholder={'Un élément par ligne\nDeuxième élément'} />
      case 'link': return (<>
        <input value={b.text} onChange={e => set({ text: e.target.value })} placeholder="Texte du lien (ex. Lire le communiqué)" maxLength={150} />
        <input value={b.url} onChange={e => set({ url: e.target.value })} placeholder="https://…" inputMode="url" /></>)
      case 'hr': return <hr className="gb-hr" />
      default: return null
    }
  }

  const Gap = ({ at }) => (<div className={`gap${gap === at ? ' on' : ''}`} onClick={() => setGap(g => (g === at ? null : at))}>
    <span className="gap-line" />
    <button type="button" className="gap-plus" onClick={e => { e.stopPropagation(); setIns({ at }) }} aria-label="Insérer un bloc ici"><Ic k="plus" s={20} /></button></div>)

  const cur = Math.min(sel, Math.max(blocks.length - 1, 0))
  return (
    <div className="editor ed2" ref={root}>
      <div className="ed-bar">
        <button type="button" className="ed-add" onClick={() => setIns({ at: blocks.length ? cur + 1 : 0 })}><Ic k="plus" s={18} />Ajouter un bloc</button>
        <span className="ed-hint">{blocks.length ? `sous le bloc ${cur + 1} · ${LABEL[blocks[cur]?.type] || ''}` : ''}</span>
        <button type="button" className={preview ? 'btn sm' : 'btn ghost sm'} onClick={() => setPreview(p => !p)}>{preview ? "Revenir à l'édition" : 'Aperçu'}</button>
      </div>
      {preview ? (
        <div className="ed-preview article-preview"><ArticleBody blocks={blocks} />
          {!blocks.length && <p className="meta">Rien à afficher pour le moment.</p>}</div>
      ) : (<>
        {!blocks.length && <p className="ed-empty">Aucun bloc. Touchez « Ajouter un bloc » pour commencer.</p>}
        <Gap at={0} />
        {blocks.map((b, i) => (<div key={b.id}>
          <div data-bid={b.id} className={`gb gb-${b.type}${i === sel ? ' on' : ''}`} onFocusCapture={() => { setSel(i); setGap(null) }} onClick={() => setSel(i)}>
            {i === sel && <div className="gb-tb">
              <span className="gb-type"><Ic k={b.type} s={16} />{TEXTY.includes(b.type)
                ? <select value={b.type} onChange={e => patch(b.id, { type: e.target.value })} aria-label="Changer le type de bloc">{TEXTY.map(t => <option key={t} value={t}>{LABEL[t]}</option>)}</select> : LABEL[b.type]}</span>
              {b.type === 'p' && <span className="gb-fmt">
                <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => wrap(b.id, 'bold')} aria-label="Gras"><b>G</b></button>
                <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => wrap(b.id, 'italic')} aria-label="Italique"><i>I</i></button>
                <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => wrap(b.id, 'link')} aria-label="Ajouter un lien"><Ic k="link" s={16} /></button></span>}
              <span className="gb-tools">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Monter ce bloc"><Ic k="up" s={18} /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === blocks.length - 1} aria-label="Descendre ce bloc"><Ic k="down" s={18} /></button>
                <button type="button" onClick={() => dup(i)} aria-label="Dupliquer ce bloc"><Ic k="dup" s={18} /></button>
                <button type="button" className="del" onClick={() => remove(i)} aria-label="Supprimer ce bloc"><Ic k="del" s={18} /></button></span></div>}
            <div className="gb-body">{body(b, i)}</div>
          </div>
          <Gap at={i + 1} /></div>))}
      </>)}
      {ins && <Inserter onPick={pick} onClose={() => setIns(null)} />}
    </div>)
}
