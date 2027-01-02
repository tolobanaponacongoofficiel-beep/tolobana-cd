'use client'
import { useEffect, useState } from 'react'
const TZ = 'Africa/Kinshasa'
// Heure de Kinshasa, discrète : HH:MM + date courte. Rendu serveur neutre, le navigateur prend le relais.
export default function HeaderClock() {
  const [now, setNow] = useState(null)
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])
  const time = now ? now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: TZ }) : '--:--:--'
  const date = now ? now.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ }).replace(/\./g, '') : ''
  return (<div className="hclk" title="Heure de Kinshasa" aria-label={now ? `Kinshasa, ${date}, ${time}` : undefined}>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
    <span className="hclk-t"><b>{time}</b><small>{date}</small></span></div>)
}
