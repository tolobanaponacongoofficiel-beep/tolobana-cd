// Phase 34 : petits outils pour le style « AXE » (couleur de rubrique, heure, mots-clés du moment)
const PALETTE = ['#2bff00', '#fff200', '#ff7ab8', '#4cc9ff', '#ffa629', '#b794ff', '#ff6b5e']
export function catColor(slug = '') {
  const s = String(slug || '')
  if (/sport|foot/.test(s)) return '#2bff00'
  if (/politi/.test(s)) return '#4cc9ff'
  if (/econom|financ|budget/.test(s)) return '#fff200'
  if (/societ|justice|secur/.test(s)) return '#ffa629'
  if (/cultur|musique|buzz/.test(s)) return '#ff7ab8'
  let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return PALETTE[h % PALETTE.length]
}
export const hhmm = d => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Kinshasa' })
export const dayShort = d => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Kinshasa' }).replace('.', '').toUpperCase()
// Mots-clés les plus fréquents dans les articles récents (barre de puces sous l'en-tête)
export function topTags(list, max = 8) {
  const n = new Map()
  for (const a of list || []) for (const t of a.tags || []) { const k = String(t).trim(); if (k) n.set(k, (n.get(k) || 0) + 1) }
  return [...n.entries()].sort((a, b) => b[1] - a[1]).slice(0, max).map(x => x[0])
}
