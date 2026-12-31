import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'
// Lien direct des e-mails Tolobana (confirmation d'inscription, mot de passe oublié…) :
// le lien pointe vers notre site, jamais vers supabase.co, et fonctionne même si l'e-mail est ouvert sur un autre appareil.
const TYPES = ['signup', 'email', 'recovery', 'invite', 'magiclink', 'email_change']
export async function GET(req) {
  const url = new URL(req.url), hash = url.searchParams.get('token_hash'), type = url.searchParams.get('type'), n = url.searchParams.get('next') || '/'
  const next = /^\/(?!\/)[\w\-./]*$/.test(n) ? n : '/'
  if (hash && TYPES.includes(type)) {
    const { error } = await supabaseServer().auth.verifyOtp({ token_hash: hash, type })
    if (!error) return NextResponse.redirect(new URL(type === 'recovery' ? '/login/reinitialiser' : next, url.origin))
  }
  return NextResponse.redirect(new URL('/login?err=3', url.origin))
}
