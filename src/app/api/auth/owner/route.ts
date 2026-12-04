import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const { code } = await req.json()
    
    if (code !== process.env.OWNER_CODE) {
      return NextResponse.json({ error: 'Invalid' }, { status: 403 })
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: users } = await supabase.auth.admin.listUsers()
    let user = users.users.find(u => u.email === process.env.OWNER_EMAIL)

    if (!user) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: process.env.OWNER_EMAIL!,
        password: process.env.OWNER_PASS!,
        email_confirm: true,
      })
      if (error) throw error
      user = data.user
    }

    await supabase.from('profiles').upsert({
      id: user.id,
      email: process.env.OWNER_EMAIL!,
      role_id: 1,
      status: 'active',
      full_name: 'Owner',
      updated_at: new Date().toISOString(),
    })

    return NextResponse.json({ success: true, email: process.env.OWNER_EMAIL })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
