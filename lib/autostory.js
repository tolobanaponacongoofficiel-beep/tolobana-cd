import { revalidatePath } from 'next/cache'

// Crée automatiquement une story (photo + titre + lien) quand un article est publié.
// Ne bloque jamais la publication : toute erreur est ignorée.
// Réglage : site_settings k='auto_story' ; '0' = désactivé, sinon actif.
export async function autoStory(sb, articleId, userId) {
  try {
    const { data: a } = await sb.from('articles').select('id,title,slug,image_url,status,published_at,categories(name)').eq('id', articleId).single()
    if (!a || a.status !== 'published' || !a.image_url || !a.slug) return null
    if (a.published_at && new Date(a.published_at).getTime() > Date.now() + 60000) return null
    const { data: st } = await sb.from('site_settings').select('v').eq('k', 'auto_story').maybeSingle()
    if (st && String(st.v).trim() === '0') return null
    const { data: ex } = await sb.from('stories').select('id').eq('article_slug', a.slug).limit(1)
    if (ex && ex.length) return null
    const cat = Array.isArray(a.categories) ? a.categories[0]?.name : a.categories?.name
    const { error } = await sb.from('stories').insert({
      title: String(a.title).slice(0, 140), kicker: cat ? String(cat).slice(0, 40) : null,
      image_url: a.image_url, article_slug: a.slug, created_by: userId, is_published: true,
    })
    if (error) return null
    await sb.from('audit_log').insert({ user_id: userId, action: 'story_auto', target: String(a.title).slice(0, 80) })
    revalidatePath('/stories'); revalidatePath('/')
    return true
  } catch { return null }
}
