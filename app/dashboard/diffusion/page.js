import { redirect } from 'next/navigation'
import { getUserAndRole, atLeast } from '@/lib/supabase/server'
import { SITE_URL } from '@/lib/site'
import Diffusion from './Diffusion'
import './diffusion.css'
export const metadata = { title: 'Diffusion' }
// Kit de diffusion : pour chaque article publié, image de partage, légendes prêtes et boutons de partage ; plus le récapitulatif du jour.
export default async function DiffusionPage() {
  const { sb, user, role } = await getUserAndRole()
  if (!user || !atLeast(role, 'editor')) redirect('/dashboard')
  const { data } = await sb.from('articles').select('id,title,slug,summary,image_url,published_at,categories(name)').eq('status', 'published')
    .lte('published_at', new Date().toISOString()).order('published_at', { ascending: false }).limit(12)
  const { data: st } = await sb.from('site_settings').select('k,v').in('k', ['org_name'])
  const org = (st || []).find(x => x.k === 'org_name')?.v || 'Tolobana Info'
  const items = (data || []).map(a => ({ id: a.id, title: a.title, summary: a.summary || '', image_url: a.image_url || '', kicker: a.categories?.name || '', url: `${SITE_URL}/article/${a.slug}`, at: a.published_at }))
  return (<>
    <div className="dash-head"><h1>Diffusion</h1></div>
    <p className="meta">Pour chaque article : l’image de partage, une légende prête pour chaque réseau et un partage en un clic.</p>
    <Diffusion items={items} org={org} site="tolobanainfo.cd" />
  </>)
}
