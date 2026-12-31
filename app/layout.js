import './globals.css'
import Link from 'next/link'
import { getUserAndRole, atLeast } from '@/lib/supabase/server'
import { signOut } from './login/actions'
import Ticker from './components/Ticker'
import Partners from './components/Partners'
import HeaderSearch from './components/HeaderSearch'
import MainNav from './components/MainNav'
import { parseMenuLinks } from '@/lib/wp'
import Script from 'next/script'
import JoinBlock from './components/JoinBlock'
import AnnoncesBlock from './components/AnnoncesBlock'
import HeaderClock from './components/HeaderClock'
import NewYear from './components/NewYear'
import PwaRegister from './components/PwaRegister'
import InstallPrompt from './components/InstallPrompt'
import { SITE_URL } from '@/lib/site'
import './components/phase8.css'
import './components/phase9.css'
import './components/phase10.css'
import './components/phase11.css'
import './components/phase12.css'
import './components/phase16.css'
import './components/credit.css'
import './components/phase25.css'
import './components/phase27.css'
import './components/phase28.css'
import './components/phase29.css'
import './components/phase34.css'
import './components/phase45.css'
import './components/phase48.css'
import './components/phase50.css'
import './components/phase51.css'
import RatesBar from './components/RatesBar'
import { Schibsted_Grotesk } from 'next/font/google'
import MobileTabs from './components/MobileTabs'
import UrgentBar from './components/UrgentBar'
import { hhmm } from '@/lib/axe'
import PrefsButtons from './components/PrefsButtons'
import AdSlot from './components/AdSlot'
import { saverOn } from '@/lib/saver'
import { getSettings, socialLinks, channelUrl } from '@/lib/settings'
import { supabaseAnon } from '@/lib/supabase/anon'

const GA = /^G-[A-Z0-9]{4,}$/.test(process.env.NEXT_PUBLIC_GA_ID || '') ? process.env.NEXT_PUBLIC_GA_ID : null
export async function generateMetadata() {
  let name = 'Tolobana Info'
  try { name = (await getSettings(supabaseAnon())).org_name || name } catch {}
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: name, template: `%s | ${name}` },
    description: "L'information au cœur de l'actualité.",
    applicationName: name,
    openGraph: { siteName: name, locale: 'fr_CD', type: 'website' },
    twitter: { card: 'summary_large_image' },
    alternates: { types: { 'application/rss+xml': '/rss.xml' } },
    verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
  }
}
export const viewport = { themeColor: '#0f4c9c' }
const THEME_SCRIPT = "(function(){try{var t=localStorage.getItem('tolobana-theme');if(!t)t='light';document.documentElement.setAttribute('data-theme',t)}catch(e){}})()"
const ax = Schibsted_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800', '900'], variable: '--f-ax', display: 'swap' })

export default async function RootLayout({ children }) {
  const { sb, user, role } = await getUserAndRole()
  const set = await getSettings(sb)
  const org = set.org_name || 'Tolobana Info'
  const socials = socialLinks(set), channel = channelUrl(set)
  const ORG = { '@context': 'https://schema.org', '@type': 'NewsMediaOrganization', name: org, url: SITE_URL, logo: `${SITE_URL}/logo.png`,
    ...(socials.length || channel ? { sameAs: [...socials.map(x => x.url), ...(channel ? [channel] : [])] } : {}),
    ...(set.email ? { email: set.email } : {}), ...(set.phone ? { telephone: set.phone } : {}) }
  const { data: lives } = await sb.from('lives').select('title,slug').eq('is_published', true).eq('status', 'live').order('created_at', { ascending: false }).limit(1)
  const live = lives?.[0]
  const { data: newest } = await sb.from('articles').select('published_at').eq('status', 'published').lte('published_at', new Date().toISOString()).order('published_at', { ascending: false }).limit(1)
  const latestAt = newest?.[0]?.published_at || null
  const staff = !!user && atLeast(role, 'journalist')
  const { data: cats } = await sb.from('categories').select('name,slug').eq('show_in_menu', true).is('parent_id', null).order('position')
  const { data: breaking } = await sb.from('articles').select('title,slug,image_url,published_at').eq('status', 'published').eq('is_breaking', true)
    .lte('published_at', new Date().toISOString()).order('published_at', { ascending: false }).limit(8)
  // Bandeau défilant du pied de page : messages propres au site (réglage « footer_marquee », phrases séparées par |).
  const mq = (String(set.footer_marquee || '').split('|').map(x => x.trim()).filter(Boolean).length ? String(set.footer_marquee).split('|').map(x => x.trim()).filter(Boolean)
    : [set.tagline || 'L’information au cœur de l’actualité', `${org} · Officiel`, 'Envoyez-nous vos informations sur WhatsApp', 'Rejoignez notre chaîne WhatsApp', 'Activez les alertes info sur votre téléphone', 'Offres d’emploi en RDC sur Média Congo']).slice(0, 12)
  const urgent = (breaking || []).find(b => Date.now() - new Date(b.published_at).getTime() < 48 * 3600 * 1000) || null
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Kinshasa' })
  const list = (cats || []).filter(c => !['videos', 'tolobana-tv'].includes(c.slug))
  const MAIN_COUNT = Math.min(8, Math.max(1, Number(set.menu_count) || 3))
  const extra = parseMenuLinks(set.menu_links)
  const link = c => <Link key={c.slug} href={`/?rubrique=${c.slug}`}>{c.name}</Link>
  return (
    <html lang="fr" className={ax.variable} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head><body>
      <a href="#contenu" className="skip">Aller au contenu</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG) }} />
      {GA && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA}');`}</Script></>}
      <RatesBar settings={set} />
      <header className="axh">
        <div className="wrap axh-in">
          <div className="axh-l"><HeaderSearch /><NewYear className="ny-m" /></div>
          <div className="axh-bw"><NewYear className="ny-d" /><Link href="/" className="brand axh-logo" aria-label={org}><img src="/logo.png" alt={org} /></Link></div>
          <div className="axh-nav">
            <MainNav
              primary={[{ href: '/', label: 'La Une' }, { href: '/en-continu', label: 'En continu' }, { href: '/direct-foot', label: 'Direct Foot' }, { href: '/sport', label: 'Sport' }, ...list.slice(0, MAIN_COUNT).map(c => ({ href: `/?rubrique=${c.slug}`, label: c.name })), ...extra]}
              moreLabel="Plus"
              groups={[{ title: 'Rubriques', items: list.slice(MAIN_COUNT).map(c => ({ href: `/?rubrique=${c.slug}`, label: c.name })) }, { title: 'Services', items: [{ href: '/tv', label: 'Tolobana TV' }, { href: '/stories', label: 'Stories' }, { href: '/dossiers', label: 'Dossiers' }, { href: '/verification', label: 'Vérification' }, { href: '/meteo', label: 'Météo' }, { href: '/taux', label: 'Taux de change' }, { href: '/agenda', label: 'Agenda' }, { href: '/favoris', label: 'Mes favoris' }, { href: '/alertes', label: 'Alertes info' }, { href: '/annoncer', label: 'Annoncer chez nous' }, { href: '/contact', label: 'Contact' }] }]} />
          </div>
          <div className="axh-r"><HeaderClock /><PrefsButtons only="theme" /></div>
        </div>
        <div className="axh-bar" aria-hidden="true" />
      </header>
      {live && <div className="live-banner"><div className="wrap"><Link href={`/direct/${live.slug}`}><span className="live-dot" aria-hidden="true" />EN DIRECT · <span className="t">{live.title}</span></Link></div></div>}
      <Ticker items={breaking} />
      <div className="wrap"><AdSlot placement="banner" /></div>
      <div id="contenu" tabIndex={-1} style={{ outline: 'none' }}>{children}</div>
      <JoinBlock channel={channel} phone={set.phone} org={org} />
      <AnnoncesBlock />
      <Partners />
      <footer className="axf"><div className="wrap">
        <div className="axf-top">
          <div className="axf-brand"><img src="/logo.png" alt={org} />
            <div className="axf-mq" aria-label="Messages de la rédaction"><div className="axf-mq-track">{[0, 1].map(n => (
              <div key={n} className="axf-mq-row" aria-hidden={n ? 'true' : undefined}>{mq.map((t, i) => <span key={i}>{t}</span>)}</div>))}</div></div></div>
          <div className="axf-cta">
            {channel && <a href={channel} target="_blank" rel="noopener noreferrer" className="axf-y">Suivre sur WhatsApp</a>}
            <Link href="/alertes" className="axf-o"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></svg>Recevoir les alertes</Link>
          </div>
        </div>
        <div className="axf-cols">
          <div><h4>Rubriques</h4>{list.slice(0, 7).map(c => <Link key={c.slug} href={`/?rubrique=${c.slug}`}>{c.name}</Link>)}</div>
          <div><h4>Services</h4><Link href="/en-continu">L’actualité en continu</Link><Link href="/direct-foot">Direct Foot</Link><Link href="/meteo">Météo</Link><Link href="/taux">Taux de change</Link><Link href="/agenda">Agenda</Link><Link href="/alertes">Alertes</Link><a href="/rss.xml">Flux RSS</a></div>
          <div><h4>{org}</h4><Link href="/a-propos">À propos</Link><Link href="/charte-editoriale">Charte éditoriale</Link><Link href="/annoncer">Annoncer chez nous</Link><Link href="/mentions-legales">Mentions légales</Link><Link href="/confidentialite">Confidentialité</Link><Link href={staff ? '/dashboard' : '/redaction'}>Espace rédaction</Link></div>
          <div><h4>Contact</h4>
            {set.phone && <><span className="k">Rédaction</span><a href={`tel:${String(set.phone).replace(/[^+\d]/g, '')}`} className="s">{set.phone}</a></>}
            {set.email && <a href={`mailto:${set.email}`}>{set.email}</a>}
            <Link href="/contact">Contactez-nous</Link>
            {set.address && <span className="s">{set.address}</span>}
            {socials.map(x => <a key={x.label} href={x.url} target="_blank" rel="noopener noreferrer">{x.label}</a>)}</div>
        </div>
        <p className="axf-copy">© {new Date().getFullYear()} {org}. Tous droits réservés. {set.address || 'Kinshasa, RDC.'}</p>
        <p className="credit-line"><span>Conçu et maintenu par</span><a className="credit" href="https://wa.me/243818205404" target="_blank" rel="noopener noreferrer" aria-label="Contacter Ir Hilaire Tobalibi sur WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm5.200 14.200c-.2.600-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.2.1.300 0 .5l-.3.400-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.4.100.6-.1l.8-1c.2-.2.400-.2.600-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.400z"/></svg>Ir Hilaire Tobalibi</a></p>
      </div></footer>
      <UrgentBar item={urgent} when={urgent ? `${new Date(urgent.published_at).toLocaleDateString('fr-FR', { timeZone: 'Africa/Kinshasa' })} — ${hhmm(urgent.published_at)}` : null} />
      <MobileTabs cats={list} live={live?.slug || null} staff={staff} user={!!user} />
      <PwaRegister /><InstallPrompt />
    </body></html>)
}
