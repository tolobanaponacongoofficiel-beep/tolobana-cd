// Générateur de QR code (mode octets, correction M, versions 1 à 10). Sans dépendance, fonctionne dans le navigateur.
const EC = { // version: [codewords totaux, octets de correction par bloc, [[nb blocs, octets de données par bloc], ...]]
  1: [26, 10, [[1, 16]]], 2: [44, 16, [[1, 28]]], 3: [70, 26, [[1, 44]]], 4: [100, 18, [[2, 32]]], 5: [134, 24, [[2, 43]]],
  6: [172, 16, [[4, 27]]], 7: [196, 18, [[4, 31]]], 8: [242, 22, [[2, 38], [2, 39]]], 9: [292, 22, [[3, 36], [2, 37]]], 10: [346, 26, [[4, 43], [1, 44]]],
}
const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] }
const EXP = new Array(512), LOG = new Array(256)
{ let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255] }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0)
function rsGen(n) { let g = [1]; for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]) } g = ng } return g }
function rsEc(data, n) { const g = rsGen(n), r = new Array(n).fill(0); for (const d of data) { const f = d ^ r[0]; r.shift(); r.push(0); for (let i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f) } return r }
const utf8 = s => Array.from(new TextEncoder().encode(s))
function bch(v, poly, bits) { let d = v << bits; const hb = n => 31 - Math.clz32(n); while (hb(d) >= hb(poly)) d ^= poly << (hb(d) - hb(poly)); return (v << bits) | d }
export function qrMatrix(text) {
  const bytes = utf8(text)
  let ver = 0
  for (let v = 1; v <= 10; v++) { const cap = EC[v][2].reduce((a, [n, k]) => a + n * k, 0); if (bytes.length + 2 + (v < 10 ? 0 : 1) <= cap) { ver = v; break } }
  if (!ver) return null
  const [, eccLen, groups] = EC[ver]
  const dataCap = groups.reduce((a, [n, k]) => a + n * k, 0)
  const bits = []
  const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1) }
  put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => put(b, 8))
  put(0, Math.min(4, dataCap * 8 - bits.length)); while (bits.length % 8) bits.push(0)
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2))
  for (let p = 0; cw.length < dataCap; p++) cw.push(p % 2 ? 0x11 : 0xec)
  const blocks = []; let o = 0
  for (const [n, k] of groups) for (let i = 0; i < n; i++) { const d = cw.slice(o, o + k); o += k; blocks.push({ d, e: rsEc(d, eccLen) }) }
  const out = []; const maxD = Math.max(...blocks.map(b => b.d.length))
  for (let i = 0; i < maxD; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i])
  for (let i = 0; i < eccLen; i++) for (const b of blocks) out.push(b.e[i])
  const N = 17 + 4 * ver
  const make = () => Array.from({ length: N }, () => new Array(N).fill(null))
  const base = make()
  const setf = (r, c, v) => { if (r >= 0 && c >= 0 && r < N && c < N) base[r][c] = v }
  const finder = (r, c) => { for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) { const on = i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)); setf(r + i, c + j, on) } }
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0)
  for (let i = 8; i < N - 8; i++) { setf(6, i, i % 2 === 0); setf(i, 6, i % 2 === 0) }
  const ap = ALIGN[ver]
  for (const r of ap) for (const c of ap) { if ((r === 6 && c === 6) || (r === 6 && c === ap[ap.length - 1]) || (r === ap[ap.length - 1] && c === 6)) continue; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) setf(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1) }
  setf(N - 8, 8, true)
  const reserved = base.map(r => r.map(v => v !== null))
  for (let i = 0; i < 9; i++) { reserved[8][i] = true; reserved[i][8] = true } for (let i = 0; i < 8; i++) { reserved[8][N - 1 - i] = true; reserved[N - 1 - i][8] = true }
  if (ver >= 7) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { reserved[i][N - 11 + j] = true; reserved[N - 11 + j][i] = true }
  const stream = []; out.forEach(b => { for (let i = 7; i >= 0; i--) stream.push((b >> i) & 1) })
  const masks = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0, (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0]
  function build(m) {
    const g = base.map(r => r.slice()); let k = 0
    let up = true
    for (let c = N - 1; c > 0; c -= 2) {
      if (c === 6) c--
      for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (let d = 0; d < 2; d++) { const cc = c - d; if (reserved[r][cc]) continue; let bit = k < stream.length ? stream[k] : 0; k++; if (masks[m](r, cc)) bit ^= 1; g[r][cc] = !!bit } }
      up = !up
    }
    const fmt = bch(((0 << 3) | m), 0x537, 10) ^ 0x5412 // niveau M = 00
    const fb = i => ((fmt >> i) & 1) === 1
    for (let i = 0; i < 6; i++) g[i][8] = fb(i); g[7][8] = fb(6); g[8][8] = fb(7); g[8][7] = fb(8); for (let i = 9; i < 15; i++) g[8][14 - i] = fb(i)
    for (let i = 0; i < 8; i++) g[8][N - 1 - i] = fb(i); for (let i = 8; i < 15; i++) g[N - 15 + i][8] = fb(i)
    g[N - 8][8] = true
    if (ver >= 7) { const vi = bch(ver, 0x1f25, 12); for (let i = 0; i < 18; i++) { const b = ((vi >> i) & 1) === 1, a = Math.floor(i / 3), c = N - 11 + (i % 3); g[a][c] = b; g[c][a] = b } }
    return g
  }
  function penalty(g) {
    let p = 0
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) { let run = 1; for (let j = 1; j < N; j++) { const a = pass ? g[j][i] : g[i][j], b = pass ? g[j - 1][i] : g[i][j - 1]; if (a === b) { run++; if (run === 5) p += 3; else if (run > 5) p++ } else run = 1 } }
    for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) if (g[r][c] === g[r + 1][c] && g[r][c] === g[r][c + 1] && g[r][c] === g[r + 1][c + 1]) p += 3
    const pat = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], rpat = pat.slice().reverse()
    const hit = (get) => { for (let i = 0; i < N; i++) for (let j = 0; j <= N - 11; j++) { let a = true, b = true; for (let k = 0; k < 11; k++) { const v = get(i, j + k) ? 1 : 0; if (v !== pat[k]) a = false; if (v !== rpat[k]) b = false } if (a || b) p += 40 } }
    hit((i, j) => g[i][j]); hit((i, j) => g[j][i])
    let dark = 0; g.forEach(r => r.forEach(v => { if (v) dark++ })); p += Math.floor(Math.abs((dark * 100) / (N * N) - 50) / 5) * 10
    return p
  }
  let best = null, bp = Infinity
  for (let m = 0; m < 8; m++) { const g = build(m), p = penalty(g); if (p < bp) { bp = p; best = g } }
  return best
}
