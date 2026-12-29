import './components/loading.css'
// Écran de chargement (Phase 40) : voile gris + logo Tolobana qui pulse, pendant que la page ou l'article se charge.
export default function Loading() {
  return (
    <div className="ld" role="status" aria-live="polite" aria-label="Chargement en cours">
      <div className="ld-box"><img src="/logo.png" alt="Tolobana Info" /><span className="ld-bar" aria-hidden="true"><i /></span></div>
    </div>)
}
