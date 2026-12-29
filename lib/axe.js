// Phase 34 : petits outils pour le style « AXE » (couleur de rubrique, heure, mots-clés du moment)
const PALETTE = ['#1f9d55', '#b7791f', '#c2467f', '#1d6fd1', '#d9722b', '#6b5bd6', '#c0392b']
export function catColor(slug = '') {
  const s = String(slug || '')
  if (/sport|foot/.test(s)) return '#1f9d55'
  if (/politi/.test(s)) return '#1d6fd1'
  if (/econom|financ|budget/.test(s)) return '#b7791f'
  if (/societ|justice|secur/.test(s)) return '#d9722b'
  if (/cultur|musique|buzz/.test(s)) return '#c2467f'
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
