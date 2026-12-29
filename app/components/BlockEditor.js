'use client'
import { useEffect, useRef, useState } from 'react'
import ImageUploader from './ImageUploader'
import ArticleBody from './ArticleBody'
import { youtubeId } from '@/lib/blocks'
import './phase35.css'

const uid = () => Math.random().toString(36).slice(2, 10)
export const newBlock = type => ({ id: uid(), type, text: '', url: '', caption: '' })

// Phase 35 : éditeur « à la WordPress » — on insère un bloc là où on est (bouton + entre les blocs, barre fixe,
// Entrée = nouveau paragraphe juste dessous), avec déplacement, duplication, changement de type.
const IC = {
  p: <path d="M5 5h9a4 4 0 0 1 0 8H9v6M9 5v8" />,
  h2: <path d="M4 5v14M12 5v14M4 12h8M16 10l2-1v10M15 19h5" />,
  h3: <path d="M4 5v14M12 5v14M4 12h8M15 9h5l-3 4a3 3 0 1 1-2 4" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m21 16-5-5-8 9" /></>,
  youtube: <><rect x="3" y="6" width="18" height="12" rx="3" /><path d="m10 9.500 5 2.500-5 2.500z" /></>,
  quote: <path d="M5 17c0-4 1-7 5-9M13 17c0-4 1-7 5-9M5 17h4v-4M13 17h4v-4" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  link: <path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" />,
  hr: <path d="M4 12h16" />,
  up: <path d="m6 14 6-6 6 6" />, down: <path d="m6 10 6 6 6-6" />,
  dup: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  del: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  plus: <path d="M12 5v14M5 12h14" />,
}
const Ic = ({ k, s = 18 }) => <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IC[k]}</svg>
const KINDS = [['p', 'Paragraphe'], ['h2', 'Intertitre'], ['h3', 'Sous-titre'], ['image', 'Image'], ['quote', 'Citation'], ['list', 'Liste'], ['link', 'Lien'], ['youtube', 'Vidéo YouTube'], ['hr', 'Séparateur']]
const LABEL = Object.fromEntries(KINDS)
const TEXTY = ['p', 'h2', 'h3', 'quote', 'list']

function Auto({ value, onChange, inputRef, ...rest }) {
  const el = useRef(null)
  const fit = () => { const t = el.current; if (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px' } }
  useEffect(fit, [value])
  return <textarea {...rest} value={value} onChange={onChange} ref={n => { el.current = n; inputRef?.(n) }} onInput={fit} />
}

export default function BlockEditor({ blocks, setBlocks }) {
  const [sel, setSel] = useState(0)
  const [openAt, setOpenAt] = useState(null)
  const [preview, setPreview] = useState(false)
  const refs = useRef({}), root = useRef(null), focusId = useRef(null)

  const patch = (id, p) => setBlocks(bs => bs.map(b => (b.id === id ? { ...b, ...p } : b)))
  // Après chaque changement : met le curseur dans le bloc qu'on vient de créer et le montre à l'écran.
  useEffect(() => {
    const id = focusId.current
    if (!id || !root.current) return
    const box = root.current.querySelector(`[data-bid="${id}"]`)
    if (!box) return
    focusId.current = null
    box.scrollIntoView({ block: 'center', behavior: 'smooth' })
    const f = box.querySelector('textarea,input:not([type=file]),button.ed-pick')
    if (f) f.focus({ preventScroll: true })
  }, [blocks])

  const insertAt = (at, type, init = {}) => {
    const nb = { ...newBlock(type), ...init }
    setBlocks(bs => { const c = [...bs]; c.splice(Math.max(0, Math.min(at, c.length)), 0, nb); return c })
    focusId.current = nb.id; setSel(at); setOpenAt(null); setPreview(false)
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
  const convert = (id, type) => patch(id, { type })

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

  // Entrée : coupe le paragraphe au curseur et ouvre un nouveau paragraphe dessous (Maj+Entrée = retour à la ligne).
  const keys = (b, i) => e => {
    if (e.nativeEvent?.isComposing) return
    const mod = e.ctrlKey || e.metaKey
    if (b.type === 'p' && mod && ['b', 'i', 'k'].includes(e.key.toLowerCase())) { e.preventDefault(); wrap(b.id, e.key.toLowerCase() === 'b' ? 'bold' : e.key.toLowerCase() === 'i' ? 'italic' : 'link'); return }
    if (e.key === 'Enter' && !e.shiftKey && (b.type === 'p' || b.type === 'h2' || b.type === 'h3')) {
      e.preventDefault()
      const t = e.target, s = t.selectionStart ?? b.text.length, en = t.selectionEnd ?? s
      patch(b.id, { text: b.text.slice(0, s).trimEnd() })
      insertAt(i + 1, 'p', { text: b.text.slice(en).trimStart() })
    } else if (e.key === 'Backspace' && !b.text && blocks.length > 1 && TEXTY.includes(b.type)) { e.preventDefault(); remove(i, true) }
  }

  const body = (b, i) => {
    const k = keys(b, i), set = p => patch(b.id, p)
    switch (b.type) {
      case 'p': return (<>
        <div className="fmt">
          <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => wrap(b.id, 'bold')} aria-label="Gras (Ctrl+B)"><b>G</b></button>
          <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => wrap(b.id, 'italic')} aria-label="Italique (Ctrl+I)"><i>I</i></button>
          <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => wrap(b.id, 'link')} aria-label="Ajouter un lien (Ctrl+K)">Lien</button>
        </div>
        <Auto inputRef={el => { refs.current[b.id] = el }} rows={3} value={b.text} onChange={e => set({ text: e.target.value })} onKeyDown={k} placeholder="Écrivez votre paragraphe… (Entrée : nouveau paragraphe)" /></>)
      case 'h2': return <input className="ed-h2" value={b.text} onChange={e => set({ text: e.target.value })} onKeyDown={k} placeholder="Intertitre" maxLength={300} />
      case 'h3': return <input className="ed-h3" value={b.text} onChange={e => set({ text: e.target.value })} onKeyDown={k} placeholder="Sous-titre" maxLength={300} />
      case 'image': return (<>
        <ImageUploader value={b.url} onChange={url => set({ url })} label="Choisir une image (médiathèque ou téléversement)" />
        <input value={b.caption} onChange={e => set({ caption: e.target.value })} placeholder="Légende et crédit photo" maxLength={300} /></>)
      case 'youtube': {
        const id = youtubeId(b.url)
        return (<>
          <input value={b.url} onChange={e => set({ url: e.target.value })} placeholder="Collez le lien YouTube (https://www.youtube.com/watch?v=…)" inputMode="url" />
          {b.url && !id && <p className="err">Ce lien n'est pas un lien YouTube reconnu.</p>}
          {id && <div className="yt-prev"><img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" /><span>Vidéo reconnue</span></div>}
          <input value={b.caption} onChange={e => set({ caption: e.target.value })} placeholder="Légende (facultatif)" maxLength={300} /></>)
      }
      case 'quote': return (<>
        <Auto rows={2} value={b.text} onChange={e => set({ text: e.target.value })} placeholder="Texte de la citation" />
        <input value={b.caption} onChange={e => set({ caption: e.target.value })} placeholder="Qui parle ? (nom, fonction)" maxLength={200} /></>)
      case 'list': return <Auto rows={3} value={b.text} onChange={e => set({ text: e.target.value })} placeholder={'Un élément par ligne\nDeuxième élément'} />
      case 'link': return (<>
        <input value={b.text} onChange={e => set({ text: e.target.value })} placeholder="Texte du lien (ex. Lire le communiqué)" maxLength={150} />
        <input value={b.url} onChange={e => set({ url: e.target.value })} placeholder="https://…" inputMode="url" /></>)
      case 'hr': return <p className="meta">Une ligne de séparation sera affichée ici.</p>
      default: return null
    }
  }

  const Kinds = ({ at }) => (<div className="ed-kinds">{KINDS.map(([t, l]) => (
    <button key={t} type="button" className="kind" onClick={() => insertAt(at, t)}><Ic k={t} s={17} />{l}</button>))}</div>)
  const Plus = ({ at }) => (<div className={`ed-ins${openAt === at ? ' open' : ''}`}>
    <button type="button" className="ed-plus" onClick={() => setOpenAt(o => (o === at ? null : at))} aria-expanded={openAt === at} aria-label="Insérer un bloc ici"><Ic k="plus" s={16} /></button>
    {openAt === at && <div className="ed-pop"><Kinds at={at} /></div>}</div>)

  const at = blocks.length ? Math.min(sel, blocks.length - 1) + 1 : 0
  return (
    <div className="editor ed2" ref={root}>
      <div className="ed-bar" role="toolbar" aria-label="Ajouter un bloc">
        <span className="ed-hint">{blocks.length ? <>Ajouter <b>sous le bloc {Math.min(sel, blocks.length - 1) + 1}</b> ({LABEL[blocks[Math.min(sel, blocks.length - 1)]?.type]}) :</> : 'Ajouter un premier bloc :'}</span>
        <Kinds at={at} />
        <button type="button" className={preview ? 'btn sm' : 'btn ghost sm'} onClick={() => setPreview(p => !p)}>{preview ? "Revenir à l'édition" : 'Aperçu'}</button>
      </div>
      {preview ? (
        <div className="ed-preview article-preview"><ArticleBody blocks={blocks} />
          {!blocks.length && <p className="meta">Rien à afficher pour le moment.</p>}</div>
      ) : (<>
        {!blocks.length && <p className="ed-empty">Aucun bloc. Choisissez un type de bloc ci-dessus pour commencer.</p>}
        <Plus at={0} />
        {blocks.map((b, i) => (<div key={b.id}>
          <div data-bid={b.id} className={`blk${i === sel ? ' on' : ''}`} onFocusCapture={() => setSel(i)} onClick={() => setSel(i)}>
            <div className="blk-head">
              <span className="blk-type"><Ic k={b.type} s={15} />{TEXTY.includes(b.type)
                ? <select value={b.type} onChange={e => convert(b.id, e.target.value)} aria-label="Changer le type de bloc">{TEXTY.map(t => <option key={t} value={t}>{LABEL[t]}</option>)}</select>
                : LABEL[b.type]}</span>
              <span className="blk-tools">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Monter ce bloc"><Ic k="up" /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === blocks.length - 1} aria-label="Descendre ce bloc"><Ic k="down" /></button>
                <button type="button" onClick={() => dup(i)} aria-label="Dupliquer ce bloc"><Ic k="dup" /></button>
                <button type="button" className="del" onClick={() => remove(i)} aria-label="Supprimer ce bloc"><Ic k="del" /></button>
              </span>
            </div>
            <div className="blk-body">{body(b, i)}</div>
          </div>
          <Plus at={i + 1} /></div>))}
      </>)}
    </div>)
}
