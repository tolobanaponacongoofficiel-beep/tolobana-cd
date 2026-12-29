import Link from 'next/link'
import './phase37.css'
const P = {
  wa: <path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm5.200 14.200c-.2.600-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.2.1.300 0 .5l-.3.400-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.4.100.6-.1l.8-1c.2-.2.400-.2.600-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.400z" />,
  send: <path d="M4 12 20 4l-4 16-4-6-8-2zM12 14l8-10" />,
  bell: <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />,
  job: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  out: <path d="M7 17 17 7M9 7h8v8" />,
}
const Ic = ({ k }) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{P[k]}</svg>
// Bandeau compact « Restez informé » : chaîne WhatsApp, envoyer une info, alertes, offres d'emploi (Média Congo).
export default function JoinBlock({ channel, phone, org }) {
  const num = String(phone || '').replace(/\D/g, '')
  const tip = `https://wa.me/${num.length >= 9 ? num : '243818205404'}?text=${encodeURIComponent(`Bonjour ${org}, je vous envoie une information : `)}`
  const ext = { target: '_blank', rel: 'noopener noreferrer' }
  const items = [
    channel && { k: 'wa', c: 'wa', t: 'WhatsApp', s: 'Suivre la chaîne', a: { href: channel, ...ext } },
    { k: 'send', c: 'tip', t: 'Envoyer une info', s: 'Photo ou vidéo', a: { href: tip, ...ext } },
    { k: 'bell', c: 'al', t: 'Alertes info', s: 'Sur ce téléphone', internal: '/alertes' },
    { k: 'job', c: 'job', t: 'Offres d’emploi', s: 'Sur Média Congo', a: { href: 'https://www.mediacongo.net/emplois.html', ...ext }, out: true },
  ].filter(Boolean)
  return (<section className="jn" aria-labelledby="jn-t"><div className="wrap">
    <h2 id="jn-t">Restez informé, participez</h2>
    <div className="jn-grid">{items.map(it => {
      const inner = <><span className={`jn-ic ${it.c}`}><Ic k={it.k} /></span><span className="jn-tx"><b>{it.t}</b><small>{it.s}</small></span>{it.out && <span className="jn-out"><Ic k="out" /></span>}</>
      return it.internal ? <Link key={it.k} href={it.internal} className="jn-it">{inner}</Link> : <a key={it.k} className="jn-it" {...it.a}>{inner}</a>
    })}</div>
  </div></section>)
}
