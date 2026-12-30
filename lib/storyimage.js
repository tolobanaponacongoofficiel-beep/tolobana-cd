import { qrMatrix } from './qr'
// Image de partage d'une story : photo en haut, bandeau bleu avec titre, résumé, logo et QR code (1080 × 1350).
const W = 1080, H = 1350, PAD = 70
const FONT = '"Schibsted Grotesk", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src })
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath() }
// Découpe en lignes en gardant, pour chaque mot, l'indication « à surligner ».
function wrapWords(ctx, words, maxW) {
  const lines = []; let cur = []; let w = 0; const sp = ctx.measureText(' ').width
  for (const it of words) { const ww = ctx.measureText(it.t).width; if (cur.length && w + sp + ww > maxW) { lines.push(cur); cur = [it]; w = ww } else { w += (cur.length ? sp : 0) + ww; cur.push(it) } }
  if (cur.length) lines.push(cur); return lines
}
function titleWords(title) {
  const words = String(title).trim().split(/\s+/)
  const from = Math.max(2, Math.ceil(words.length * 0.58))
  return words.map((t, i) => ({ t, hl: words.length > 3 && i >= from }))
}
function plainLines(ctx, text, maxW, maxLines) {
  const words = String(text).replace(/\s+/g, ' ').trim().split(' '), lines = []; let cur = ''
  for (let i = 0; i < words.length; i++) {
    const t = cur ? `${cur} ${words[i]}` : words[i]
    if (ctx.measureText(t).width > maxW && cur) { if (lines.length === maxLines - 1) { let l = cur; while (ctx.measureText(l + '…').width > maxW) l = l.slice(0, -1); return [...lines, l.replace(/[ ,;:.]+$/, '') + '…'] } lines.push(cur); cur = words[i] } else cur = t
  }
  if (cur) lines.push(cur); return lines.slice(0, maxLines)
}
export async function renderStoryImage(s, { org = 'Tolobana Info', url = '', summary = '' } = {}) {
  try { await document.fonts.ready } catch {}
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d'); ctx.textBaseline = 'alphabetic'
  const BLUE = '#0a2a63', BLUE2 = '#0f4c9c', YEL = '#ffd400'
  ctx.fillStyle = BLUE; ctx.fillRect(0, 0, W, H)
  const PH = 700
  try {
    const img = await loadImg(s.image_url)
    const k = Math.max(W / img.width, PH / img.height), w = img.width * k, h = img.height * k
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, PH + 20); ctx.clip()
    ctx.drawImage(img, (W - w) / 2, Math.min(0, (PH - h) * 0.22), w, h); ctx.restore()
  } catch { /* photo indisponible : fond bleu */ }
  const g = ctx.createLinearGradient(0, 400, 0, PH + 20)
  g.addColorStop(0, 'rgba(10,42,99,0)'); g.addColorStop(0.6, 'rgba(10,42,99,.8)'); g.addColorStop(1, BLUE); ctx.fillStyle = g; ctx.fillRect(0, 400, W, PH - 380)
  const gt = ctx.createLinearGradient(0, 0, 0, 220); gt.addColorStop(0, 'rgba(0,0,0,.45)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gt; ctx.fillRect(0, 0, W, 220)
  // Rubrique (haut gauche)
  if (s.kicker) { ctx.fillStyle = '#fff'; ctx.font = `800 40px ${FONT}`; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 8; ctx.fillText(String(s.kicker).toUpperCase().slice(0, 28), PAD, 96); ctx.shadowBlur = 0 }
  // Logo (haut droite) sur pastille jaune
  try {
    const lg = await loadImg('/logo.png'); const lh = 78, lw = lg.width * lh / lg.height, bw = lw + 30, bh = lh + 18
    ctx.fillStyle = YEL; rr(ctx, W - PAD - bw, 44, bw, bh, 16); ctx.fill(); ctx.drawImage(lg, W - PAD - bw + 15, 53, lw, lh)
  } catch {}
  // Titre
  let size = 50, lines
  const words = titleWords(s.title)
  for (; size >= 38; size -= 3) { ctx.font = `800 ${size}px ${FONT}`; lines = wrapWords(ctx, words, W - PAD * 2); if (lines.length <= 4) break }
  let y = 700 + size
  const sp = ctx.measureText(' ').width
  for (const ln of lines) { let x = PAD; for (const it of ln) { ctx.fillStyle = it.hl ? YEL : '#fff'; ctx.fillText(it.t, x, y); x += ctx.measureText(it.t).width + sp } y += size * 1.22 }
  y -= size * 1.22
  ctx.fillStyle = YEL; ctx.fillRect(PAD, y + 24, 120, 7); y += 24 + 7
  // Chiffres clés (facultatif)
  const stats = [[s.stat1_value, s.stat1_label], [s.stat2_value, s.stat2_label]].filter(x => x[0])
  const FOOT = H - 268
  let statH = stats.length ? 110 : 0
  // Résumé
  const sum = String(summary || '').trim()
  if (sum) {
    ctx.font = `400 31px ${FONT}`; const room = FOOT - statH - (y + 40); const n = Math.max(0, Math.min(6, Math.floor(room / 45)))
    if (n >= 2) { const ls = plainLines(ctx, sum, W - PAD * 2, n); ctx.fillStyle = '#dbe6f7'; let yy = y + 56; for (const l of ls) { ctx.fillText(l, PAD, yy); yy += 45 } y = yy - 45 + 10 }
  }
  if (stats.length) stats.forEach(([v, l], i) => { const x = PAD + i * 420, yy = Math.min(FOOT - 20, y + 80); ctx.fillStyle = YEL; ctx.font = `800 56px ${FONT}`; ctx.fillText(String(v).slice(0, 12), x, yy); ctx.fillStyle = '#cfdeee'; ctx.font = `500 26px ${FONT}`; ctx.fillText(String(l || '').slice(0, 30), x, yy + 34) })
  // Pied : nom du média + adresse, QR code
  const host = String(url).replace(/^https?:\/\//, '').split('/')[0]
  ctx.fillStyle = '#fff'; ctx.font = `800 46px ${FONT}`; ctx.fillText(org, PAD, H - 96)
  ctx.fillStyle = YEL; ctx.font = `500 30px ${FONT}`; ctx.fillText(host ? `Lire sur ${host}` : 'L’information au cœur de l’actualité', PAD, H - 50)
  const m = url ? qrMatrix(url) : null
  if (m) {
    const box = 200, q = 10, cell = Math.floor((box - 2 * q) / m.length), side = cell * m.length, bx = W - PAD - box, by = H - 60 - box
    ctx.fillStyle = '#fff'; rr(ctx, bx, by, box, box, 18); ctx.fill(); ctx.fillStyle = '#071b42'
    const ox = bx + (box - side) / 2, oy = by + (box - side) / 2
    for (let r = 0; r < m.length; r++) for (let cc = 0; cc < m.length; cc++) if (m[r][cc]) ctx.fillRect(ox + cc * cell, oy + r * cell, cell, cell)
  }
  return new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('blob'))), 'image/png'))
}
