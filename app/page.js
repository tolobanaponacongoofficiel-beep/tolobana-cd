import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase/server'
import Avatar from './components/Avatar'
import TvStrip from './components/TvStrip'
import TodayPoll from './components/TodayPoll'
import { getSettings } from '@/lib/settings'
import AdSlot from './components/AdSlot'
import EnContinu from './components/EnContinu'
import StoriesStrip from './components/StoriesStrip'
import WeatherWidget from './components/WeatherWidget'
import RateWidget from './components/RateWidget'
import './components/phase54.css'
import './components/phase55.css'
import AgendaMini from './components/AgendaMini'
import SportMini from './components/SportMini'
import { saverOn } from '@/lib/saver'
import { hhmm, dayShort, topTags } from '@/lib/axe'
const SEL = 'title,slug,summary,image_url,published_at,is_demo,tags,categories(name,slug),profiles(name,photo_url),authors(name,photo_url)'
const SECTIONS = [
  { title: 'Politique congolaise', slugs: ['politique'] },
  { title: 'Économie et finances', slugs: ['economie', 'finance-et-budget'] },
  { title: 'Société et justice', slugs: ['societe', 'justice', 'securite-et-defense'] },
  { title: 'Actualités des provinces', slugs: ['provinces'] },
  { title: 'Afrique et international', slugs: ['afrique', 'international', 'diplomatie'] },
  { title: 'Sport', slugs: ['sport', 'football'] },
  { title: 'Culture et musique', slugs: ['culture', 'musique'] },
]
const fmt = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Kinshasa' })
const Img = ({ a }) => <div className="media">{a.image_url && !saverOn() ? <img loading="lazy" decoding="async" className="thumb" src={a.image_url} alt={a.title} /> : <div className="ph">Tolobana Info</div>}</div>
const Tag = ({ a }) => <span className="tag">{a.categories?.name}{a.is_demo ? ' · DÉMO' : ''}</span>
const By = ({ a }) => { const w = a.authors || a.profiles; const n = w?.name; return <span className="meta by">{n && <Avatar name={n} url={w.photo_url} size="sm" />}{n ? `Par ${n} · ` : ''}{fmt(a.published_at)}</span> }
const Card = ({ a }) => (
  <Link href={`/article/${a.slug}`} className="card"><Img a={a} /><div className="in"><Tag a={a} /><h3>{a.title}</h3><By a={a} /></div></Link>)
function idsFor(cats, slugs) {
  const byId = Object.fromEntries(cats.map(c => [c.id, c]))
  return cats.filter(c => slugs.includes(c.slug) || slugs.includes(byId[c.parent_id]?.slug)).map(c => c.id)
}
export async function generateMetadata({ searchParams }) {
  const rub = searchParams?.rubrique
  if (!rub) return { alternates: { canonical: '/' } }
  const { data: c } = await supabaseServer().from('categories').select('name').eq('slug', String(rub)).single()
  return c ? { title: c.name, description: `Toute l'actualité ${c.name} sur Tolobana Info.`, alternates: { canonical: `/?rubrique=${rub}` } } : {}
}
export default async function Home({ searchParams }) {
  const sb = supabaseServer()
  const now = new Date().toISOString()
  const pub = () => sb.from('articles').select(SEL).eq('status', 'published').lte('published_at', now).order('published_at', { ascending: false })
  const { data: cats } = await sb.from('categories').select('id,name,slug,parent_id')
  const rub = searchParams?.rubrique

  if (rub) {
    const cat = cats.find(c => c.slug === rub)
    const ids = idsFor(cats, [rub])
    const kids = cats.filter(c => c.parent_id === cat?.id)
    const { data } = ids.length ? await pub().in('category_id', ids).limit(40) : { data: [] }
    return (<main className="wrap">
      <div className="sec-head"><h1 className="sec">{cat?.name || 'Rubrique'}</h1></div>
      {kids.length > 0 && <div className="chips">{kids.map(k => <Link key={k.id} href={`/?rubrique=${k.slug}`}>{k.name}</Link>)}</div>}
      <div className="grid" style={{ paddingTop: 8 }}>{(data || []).map(a => <Card key={a.slug} a={a} />)}</div>
      {!data?.length && <p className="empty">Aucun article dans cette rubrique pour le moment.</p>}
    </main>)
  }

  const [{ data: latest }, { data: most }] = await Promise.all([
    pub().limit(14),
    sb.from('articles').select('title,slug,views').eq('status', 'published').lte('published_at', now).order('views', { ascending: false }).limit(5),
  ])
  const hide = new Set(String((await getSettings(sb)).home_hide || '').split(','))
  let [hero, ...rest] = latest || []
  // « À la une » choisie à la main (réglage de la rédaction) : remplace le dernier article.
  try {
    const cfg = JSON.parse((await getSettings(sb)).featured || 'null')
    if (cfg?.id) {
      const { data: f } = await pub().eq('id', cfg.id).maybeSingle()
      if (f) { hero = { ...f, title: cfg.title?.trim() || f.title, summary: cfg.summary?.trim() || f.summary }; rest = (latest || []).filter(a => a.slug !== f.slug) }
    }
  } catch {}
  const side = rest.slice(0, 3), recent = rest.slice(3, 7), flow = rest.slice(0, 6), tags = topTags(latest, 8)
  const used = new Set([hero, ...side].filter(Boolean).map(a => a.slug))
  const sections = (await Promise.all(SECTIONS.map(async s => {
    const ids = idsFor(cats, s.slugs)
    if (!ids.length) return null
    const { data } = await pub().in('category_id', ids).limit(8)
    const items = (data || []).filter(a => !used.has(a.slug)).slice(0, 4)
    return items.length ? { ...s, items } : null
  }))).filter(Boolean)
  return (
    <main className="wrap">
      {!hero && <p className="empty">Aucun article publié pour le moment.</p>}
      {tags.length > 0 && <div className="axchips" aria-label="Mots-clés du moment">{tags.map(t => <Link key={t} href={`/tag/${encodeURIComponent(t)}`}>{t}</Link>)}</div>}
      {hero && <section className="hero">
        <Link href={`/article/${hero.slug}`} className="hero-main"><Img a={hero} />
          <div className="hero-text"><Tag a={hero} /><h1><span className="hl">{hero.title}</span></h1><p>{hero.summary}</p><span className="meta by"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{fmt(hero.published_at)}</span></div></Link>
        <aside className="axb" aria-label="En continu">
          <Link href="/en-continu" className="axb-h"><h2><i className="axb-live" aria-hidden="true" />En continu</h2><span className="axb-go" aria-label="Tout voir"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span></Link>
          <ol>{flow.map(a => (<li key={a.slug}><time className="axb-t" dateTime={a.published_at}>{hhmm(a.published_at)}</time>
            <div><span className="axb-m">{a.categories?.name && <b>{a.categories.name}</b>}<span>{dayShort(a.published_at)}</span></span>
              <Link href={`/article/${a.slug}`}><h3>{a.title}</h3></Link></div></li>))}</ol>
        </aside>
      </section>}
      <StoriesStrip />
      <TvStrip />
      <div className="cols">
        <div>
          <EnContinu limit={12} />
          {recent.length > 0 && <><div className="sec-head"><h2 className="sec">Dernières publications</h2></div>
            <div className="grid4">{recent.map(a => <Card key={a.slug} a={a} />)}</div></>}
          {sections.map(s => (<section key={s.title}>
            <div className="sec-head"><h2 className="sec">{s.title}</h2><Link href={`/?rubrique=${s.slugs[0]}`}>Voir toute la rubrique</Link></div>
            <div className="grid4">{s.items.map(a => <Card key={a.slug} a={a} />)}</div></section>))}
        </div>
        <aside><AdSlot placement="sidebar" />{!hide.has('weather') && <WeatherWidget />}{!hide.has('rates') && <RateWidget />}{!hide.has('sport') && <SportMini />}{!hide.has('agenda') && <AgendaMini />}{!hide.has('poll') && <TodayPoll />}{!hide.has('most') && most?.length > 0 && <div className="most"><h2>Les plus lus</h2>
          <ol className="mo">{most.map(a => { const mx = Math.max(...most.map(x => x.views || 0), 1); return <li key={a.slug}><Link href={`/article/${a.slug}`}><span className="mo-t">{a.title}</span><span className="mo-m"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>{a.views} lecture{a.views > 1 ? 's' : ''}<i style={{ width: `${Math.max(8, Math.round(((a.views || 0) / mx) * 100))}%` }} /></span></Link></li> })}</ol></div>}</aside>
      </div>
    </main>)
}
