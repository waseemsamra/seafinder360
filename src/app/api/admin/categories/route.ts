import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/rbac'
import { createClient } from '@supabase/supabase-js'

export async function GET() {
  try {
    const auth = await requireAdmin()
    if ('error' in auth) return auth.error
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    const { data, error } = await supabase.from('categories').select('*').order('id', { ascending: true })
    if (error) throw error
    return NextResponse.json({ categories: data || [] })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
