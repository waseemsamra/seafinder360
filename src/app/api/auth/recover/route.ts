import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

export async function POST(req: Request) {
  try {
    const { code } = await req.json()
    if (!code) return NextResponse.json({ error: 'Missing code' }, { status: 400 })

    const hash = crypto.createHash('sha256').update(code).digest('hex')

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    const ua = req.headers.get('user-agent') || 'unknown'

    const { data: key, error } = await supabase
      .from('recovery_keys')
      .select('*')
      .eq('code_hash', hash)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (error || !key) {
      return NextResponse.json({ error: 'Invalid or expired recovery key' }, { status: 403 })
    }

    await supabase
      .from('recovery_keys')
      .update({ used: true, used_at: new Date().toISOString(), used_by_ip: ip, used_by_ua: ua })
      .eq('id', key.id)

    try {
      await supabase.from('audit_logs').insert({
        action: 'owner_recovery_login',
        actor_email: process.env.OWNER_EMAIL,
        ip,
        user_agent: ua,
        metadata: { method: 'one_time_key' },
        created_at: new Date().toISOString(),
      })
    } catch {}

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: process.env.OWNER_EMAIL!,
      password: process.env.OWNER_PASS!,
    })

    if (signInError) throw signInError

    return NextResponse.json({ success: true, session: data.session })
  } catch (e: any) {
    return NextResponse.json({ error: 'Recovery failed' }, { status: 500 })
  }
}
