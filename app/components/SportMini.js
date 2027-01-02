import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase/server'
import { getDay, today } from '@/lib/sport'
import './phase13.css'
import './phase54.css'
const hhmm = iso => { try { return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Africa/Kinshasa' }) } catch { return '' } }
const Ball = () => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="m12 8 3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3v5M20.500 10 15.500 10.500M17.500 19l-3.300-4.500M6.500 19l3.300-4.500M3.500 10l5 .5" /></svg>
export default async function SportMini() {
  const list0 = await getDay(supabaseServer(), today())
  if (!list0.length) return null
  const list = [...list0.filter(m => m.status === 'live'), ...list0.filter(m => m.status !== 'live')].slice(0, 5)
  return (
    <Link href="/sport" className="spx" aria-label="Scores du jour">
      <span className="spx-h"><span className="spx-ic"><Ball /></span><b>Sport · aujourd’hui</b><span className="spx-go">Tout voir →</span></span>
      {list.map(m => {
        const score = m.hs != null && m.as != null && m.status !== 'scheduled'
        return (<span key={m.id} className={`spx-row${m.status === 'live' ? ' live' : ''}`}>
          <span className="spx-lg" title={m.competition}>{m.clogo ? <img src={m.clogo} alt="" loading="lazy" decoding="async" /> : <Ball />}</span>
          <span className="spx-tm">
            <span className="spx-t">{m.hc ? <img src={m.hc} alt="" loading="lazy" decoding="async" /> : <span className="spx-ph" />}<em>{m.home}</em></span>
            <span className="spx-t">{m.ac ? <img src={m.ac} alt="" loading="lazy" decoding="async" /> : <span className="spx-ph" />}<em>{m.away}</em></span>
          </span>
          <span className="spx-r">
            {score ? <><b className="spx-sc">{m.hs}<i>-</i>{m.as}</b><small>{m.status === 'live' ? 'EN DIRECT' : 'Terminé'}</small></>
              : m.status === 'live' ? <b className="spx-lv">DIRECT</b>
              : m.status === 'postponed' ? <small>Reporté</small>
              : <><b className="spx-hr">{hhmm(m.kickoff)}</b><small>Coup d’envoi</small></>}
          </span>
        </span>)
      })}
    </Link>)
}
