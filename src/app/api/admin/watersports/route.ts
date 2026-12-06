import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function getClient() { return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!) }

export async function GET() {
  try {
    const supabase = getClient()
    const { data, error } = await supabase.from('watersports').select('*').order('id', { ascending: true })
    if (error) throw error
    return NextResponse.json({ items: data || [] })
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const supabase = getClient()
    const { data, error } = await supabase.from('watersports').insert({ image_url: body.image_url, link: body.link, title: body.title }).select().single()
    if (error) throw error
    return NextResponse.json({ item: data })
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const supabase = getClient()
    const { error } = await supabase.from('watersports').delete().eq('id', id)
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}
