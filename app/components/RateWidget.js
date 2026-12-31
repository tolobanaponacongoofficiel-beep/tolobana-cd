import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase/server'
import { getSettings } from '@/lib/settings'
import { getRates, fmt } from '@/lib/rates'
import './phase12.css'
import './phase51.css'
const Bill = () => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v.01M18 14.5v.01" /></svg>
const Coins = () => <svg className="rx-art" viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><ellipse cx="74" cy="84" rx="30" ry="11" /><path d="M44 84v12c0 6 13 11 30 11s30-5 30-11V84" /><ellipse cx="46" cy="52" rx="30" ry="11" /><path d="M16 52v12c0 6 13 11 30 11s30-5 30-11V52" /><path d="M46 46v12M41 49c0-2 2-3 5-3s5 1 5 3-2 3-5 3-5 1-5 3 2 3 5 3 5-1 5-3" /></svg>
export default async function RateWidget() {
  const r = await getRates(await getSettings(supabaseServer()))
  if (!r) return null
  const row = (sym, code, v) => <span className="rx-row"><i className="rx-cur" aria-hidden="true">{sym}</i><span className="rx-l"><small>1 {code}</small><b>{fmt(v)} <em>CDF</em></b></span></span>
  return (
    <Link href="/taux" className="rx" aria-label="Taux de change">
      <Coins />
      <span className="rx-h"><span className="rx-ic"><Bill /></span><b>Taux de change</b></span>
      {row('$', 'USD', r.usd)}
      {r.eur && row('€', 'EUR', r.eur)}
      <span className="rx-f"><span>{r.source === 'officiel' ? `Taux officiel${r.date ? ` · ${r.date}` : ''}` : 'Taux indicatif'}</span><span className="rx-go">Toutes les devises →</span></span>
    </Link>)
}
