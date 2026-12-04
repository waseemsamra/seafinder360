import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization') || ''
    const token = authHeader.replace('Bearer ', '')
    if (!token) return NextResponse.json({ error: 'No token' }, { status: 401 })

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: { user }, error: userErr } = await supabaseAdmin.auth.getUser(token)
    if (userErr || !user) return NextResponse.json({ error: 'Invalid token' }, { status: 401 })

    let roleId = (user.app_metadata as any)?.role_id
    if (roleId !== 1) {
      const { data: profile } = await supabaseAdmin.from('profiles').select('role_id').eq('id', user.id).single()
      roleId = profile?.role_id
    }
    if (roleId !== 1) return NextResponse.json({ error: 'Not admin' }, { status: 403 })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
