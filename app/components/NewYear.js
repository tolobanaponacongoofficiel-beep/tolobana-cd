// Badge « Bonne année » : affiché du 25 décembre 2026 jusqu'au 11 janvier 2027 à 00h00 (heure de Kinshasa), puis retiré automatiquement.
const FROM = Date.parse('2026-12-25T00:00:00+01:00'), TO = Date.parse('2027-01-11T00:00:00+01:00')
export default function NewYear({ className = '' }) {
  const t = Date.now()
  if (t < FROM || t >= TO) return null
  return (<span className={`ny ${className}`} role="img" aria-label="Bonne année 2027">
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8z" /><path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z" opacity=".8" /><path d="M5 15l.7 1.6L7.300 17.300l-1.600.700L5 19.600l-.7-1.600L2.700 17.300l1.600-.700z" opacity=".6" /></svg>
    <span className="ny-t"><small>Bonne année</small><b>2027</b></span></span>)
}
