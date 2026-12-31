import '../components/phase15.css'
import '../components/dashboard.css'
import { redirect } from 'next/navigation'
import { getUserAndRole, atLeast } from '@/lib/supabase/server'
import { signOut } from '../login/actions'
import DashNav from './DashNav'
import Avatar from '../components/Avatar'
import Link from 'next/link'
import { getSettings, missingRequired } from '@/lib/settings'

export const metadata = { title: 'Espace rédaction', robots: { index: false, follow: false } }

// Tout l'espace rédaction est réservé à l'équipe : un lecteur connecté est renvoyé à l'accueil.
export default async function DashboardLayout({ children }) {
  const { sb, user, role } = await getUserAndRole()
  if (!user) redirect('/login')
  if (!atLeast(role, 'journalist')) redirect('/')
  const { data: me } = await sb.from('profiles').select('name,photo_url').eq('id', user.id).single()
  const missing = atLeast(role, 'admin') ? missingRequired(await getSettings(sb)) : []
  const items = [
    { g: 'Principal', href: '/dashboard', label: 'Vue d’ensemble' },
    { g: 'Contenu', href: '/dashboard/nouvel-article', label: 'Écrire un article' },
    { g: 'Contenu', href: '/dashboard/mediatheque', label: 'Médiathèque' },
    { g: 'Contenu', href: '/dashboard/articles', label: atLeast(role, 'editor') ? 'Tous les articles' : 'Mes articles' },
    ...(atLeast(role, 'admin') ? [{ g: 'Équipe', href: '/dashboard/auteurs', label: 'Rédacteurs' }, { g: 'Contenu', href: '/dashboard/rubriques', label: 'Rubriques' }] : []),
    ...(atLeast(role, 'editor') ? [{ g: 'Audience', href: '/dashboard/moderation', label: 'Commentaires' }] : []),
    ...(atLeast(role, 'editor') ? [{ g: 'Audience', href: '/dashboard/statistiques', label: 'Statistiques' }] : []),
    ...(atLeast(role, 'editor') ? [{ g: 'Contenu', href: '/dashboard/videos', label: 'Tolobana TV' }] : []),
    ...(atLeast(role, 'admin') ? [{ g: 'Audience', href: '/dashboard/newsletter', label: 'Newsletter' }] : []),
    ...(atLeast(role, 'admin') ? [{ g: 'Business', href: '/dashboard/partenaires', label: 'Partenaires' }] : []),
    ...(atLeast(role, 'admin') ? [{ g: 'Équipe', href: '/dashboard/equipe', label: 'Équipe et rôles' }] : []),
    ...(atLeast(role, 'admin') ? [{ g: 'Équipe', href: '/dashboard/journal', label: 'Journal d’activité' }] : []),
    ...(atLeast(role, 'editor') ? [{ g: 'Contenu', href: '/dashboard/a-la-une', label: 'À la une' }, { g: 'Contenu', href: '/dashboard/direct', label: 'Direct' }, { g: 'Contenu', href: '/dashboard/direct-foot', label: 'Direct Foot' }, { g: 'Contenu', href: '/dashboard/diagnostic-sport', label: 'Diagnostic sport' }, { g: 'Audience', href: '/dashboard/alertes', label: 'Alertes push' }, { g: 'Contenu', href: '/dashboard/stories', label: 'Stories' }, { g: 'Business', href: '/dashboard/services', label: 'Services' }, { g: 'Contenu', href: '/dashboard/sport', label: 'Sport' }, { g: 'Contenu', href: '/dashboard/agenda', label: 'Agenda' }] : []),
    ...(atLeast(role, 'admin') ? [{ g: 'Business', href: '/dashboard/publicites', label: 'Publicités' }, { g: 'Business', href: '/dashboard/revenus', label: 'Revenus' }] : []),
    ...(atLeast(role, 'admin') ? [{ g: 'Audience', href: '/dashboard/messages', label: 'Messages reçus' }, { g: 'Réglages', href: '/dashboard/reglages', label: 'Pages et réglages' }, { g: 'Réglages', href: '/dashboard/apparence', label: 'Apparence' }] : []),
    { g: 'Réglages', href: '/dashboard/profil', label: 'Mon profil' },
  ]
  const ORDER = ['Principal', 'Contenu', 'Audience', 'Business', 'Équipe', 'Réglages']
  items.sort((a, b) => ORDER.indexOf(a.g) - ORDER.indexOf(b.g))
  items.splice(items.findIndex(i => i.href === '/dashboard/nouvel-article') + 0, 0, { g: 'Contenu', href: '/dashboard/diffusion', label: 'Diffusion' })
  return (
    <main className="wrap dash">
      <aside className="dash-side">
        <div className="who"><Avatar name={me?.name} url={me?.photo_url} /><span className="who-text"><span className="who-name">{me?.name || 'Mon espace'}</span><span className="who-role">{role}</span></span></div>
        <DashNav items={items} />
        <form action={signOut}><button className="btn ghost sm out">Déconnexion</button></form>
      </aside>
      <section className="dash-main">
        {missing.length > 0 && <p className="notice bad" role="alert">Mentions légales incomplètes : renseignez {missing.join(', ')} dans <Link href="/dashboard/reglages"><u>Pages et réglages</u></Link>. Le site affiche « non communiqué » en attendant.</p>}
        {children}</section>
    </main>)
}
