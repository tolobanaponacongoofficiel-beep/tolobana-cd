import Link from 'next/link'
import { getUserAndRole, atLeast } from '@/lib/supabase/server'
import { review } from './actions'

const STATUS = { draft: 'Brouillon', submitted: 'À valider', published: 'Publié', rejected: 'Rejeté' }
const OK = { brouillon: 'Brouillon enregistré.', soumis: 'Article envoyé pour validation.', publie: 'Article publié.' }
const ERR = { incomplet: 'Article non enregistré : il manque le titre, la rubrique ou le contenu.', enregistrement: 'Article non enregistré : la base de données a refusé l’envoi. Réessayez.' }

export default async function Overview({ searchParams }) {
  const { sb, user, role } = await getUserAndRole()
  const editor = atLeast(role, 'editor')
  const [{ data: mine }, { data: queue }] = await Promise.all([
    sb.from('articles').select('id,title,slug,status,created_at').eq('author_id', user.id).order('created_at', { ascending: false }).limit(30),
    editor ? sb.from('articles').select('id,title,profiles(name),authors(name)').eq('status', 'submitted').order('created_at') : { data: [] },
  ])
  const { data: me } = await sb.from('profiles').select('name').eq('id', user.id).single()
  const first = String(me?.name || '').trim().split(/\s+/)[0]
  const hour = Number(new Date().toLocaleString('fr-FR', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Africa/Kinshasa' }))
  const hello = hour < 5 || hour >= 18 ? 'Bonsoir' : 'Bonjour'
  const count = s => (mine || []).filter(a => a.status === s).length
  return (<>
    <div className="welcome"><div><h1>{hello}{first ? `, ${first}` : ''}</h1><p>{editor && queue?.length ? `${queue.length} article(s) attendent votre validation.` : 'Voici l’activité de vos articles.'}</p></div><Link href="/dashboard/nouvel-article" className="btn">Écrire un article</Link></div>
    <div className="quick">
      <Link href="/dashboard/nouvel-article"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>Nouvel article</Link>
      <Link href="/dashboard/mediatheque"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>Médiathèque</Link>
      {editor && <Link href="/dashboard/diffusion"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14" /></svg>Diffusion</Link>}
      {editor && <Link href="/dashboard/statistiques"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 6-7" /></svg>Statistiques</Link>}
    </div>
    {OK[searchParams?.ok] && <p className="notice ok" role="status">{OK[searchParams.ok]}</p>}
    {ERR[searchParams?.err] && <p className="notice bad" role="alert">{ERR[searchParams.err]}</p>}

    <div className="stats">
      <div><b>{count('published')}</b><span>publiés</span></div>
      <div><b>{count('submitted')}</b><span>en attente de validation</span></div>
      <div><b>{count('draft')}</b><span>brouillons</span></div>
      {editor && <div className="hl"><b>{queue?.length || 0}</b><span>à valider par la rédaction</span></div>}
    </div>

    {editor && <section className="panel"><h2>À valider</h2>
      {!queue?.length && <p className="meta">Aucun article en attente.</p>}
      {(queue || []).map(a => (
        <form key={a.id} action={review} className="qrow"><input type="hidden" name="id" value={a.id} />
          <div><b>{a.title}</b><span className="meta">Par {a.authors?.name || a.profiles?.name}</span></div>
          <div className="acts">
            <button className="btn sm" name="decision" value="publish">Publier</button>
            <button className="btn red sm" name="decision" value="publish_breaking">Dernière minute</button>
            <button className="btn ghost sm" name="decision" value="reject">Rejeter</button></div>
        </form>))}
    </section>}

    <section className="panel"><div className="mine-head"><h2>Mes articles</h2>{mine?.length > 0 && <Link href="/dashboard/articles" className="mine-all">Tout voir <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>}</div>
      {!mine?.length && <p className="meta">Vous n’avez pas encore écrit d’article.</p>}
      {(mine || []).map(a => (
        <div key={a.id} className="qrow mine-row"><div className="mine-t">{a.status === 'published' ? <Link href={`/article/${a.slug}`}><b>{a.title}</b></Link> : <b>{a.title}</b>}</div>
          <span className={`chip ${a.status}`}>{STATUS[a.status] || a.status}</span>
          {(editor || a.status !== 'published') && <Link href={`/dashboard/articles/${a.id}`} className="mine-edit" aria-label={`Modifier : ${a.title}`} title="Modifier"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg><span>Modifier</span></Link>}</div>))}
    </section>
  </>)
}
