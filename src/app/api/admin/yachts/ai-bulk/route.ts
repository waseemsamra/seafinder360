import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const offset = body.offset || 0
    const limit = body.limit || 25
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) return NextResponse.json({ error: 'No OpenAI key' }, { status: 500 })

    const { data: yachts, count: total } = await supabase.from('yachts').select('id,name,type,guests,length_ft', { count: 'exact' }).order('id').range(offset, offset + limit - 1)
    let count = 0
    for (let i = 0; i < (yachts || []).length; i += 25) {
      const batch = (yachts || []).slice(i, i + 25)
      try {
        const prompt = `For each yacht below, return a JSON array of objects with fields meta_title, meta_description, description, capacity. meta_title max 60 chars, meta_description max 160 chars, description 2-3 sentences, capacity realistic guest count. Yachts:\n` + batch.map(y => `${y.id}|${y.name}|${y.type}|${y.length_ft}ft|${y.guests}g`).join('\n') + `\nReturn ONLY the JSON array, no extra text.`
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], temperature: 0.4 }),
        })
        const json = await res.json()
        const text = json.choices?.[0]?.message?.content || '[]'
        const parsed = JSON.parse(text.replace(/```json|```/g, '').trim())
        for (const p of parsed) {
          const { data: cur } = await supabase.from('yachts').select('amenities').eq('id', p.id).single()
          const amenities = { ...(cur?.amenities || {}), ...p }
          await supabase.from('yachts').update({ amenities }).eq('id', p.id)
          count++
        }
      } catch (e) {
        console.error('batch failed', i, e)
      }
    }
    return NextResponse.json({ success: true, updated: count, total: total || 0, nextOffset: offset + limit })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
