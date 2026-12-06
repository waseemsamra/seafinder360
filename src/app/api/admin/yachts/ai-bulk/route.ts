import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST() {
  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) return NextResponse.json({ error: 'No OpenAI key' }, { status: 500 })

    const { data: yachts } = await supabase.from('yachts').select('id,name,type,guests,length_ft').order('id')
    let count = 0
    for (const y of yachts || []) {
      try {
        const prompt = `For yacht "${y.name}" (${y.type}, ${y.length_ft}ft, ${y.guests} guests) in Dubai, return JSON only: {"meta_title":"...","meta_description":"...","description":"...","capacity":<number>}. meta_title max 60 chars, meta_description max 160 chars, description 2-3 sentences, capacity realistic guest count.`
        const res = await fetch('https://api.openai.com/v1/responses', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'gpt-4o-mini', tools: [{ type: 'web_search_preview' }], input: prompt }),
        })
        const json = await res.json()
        const text = json.output?.find((o: any) => o.type === 'message')?.content?.[0]?.text || '{}'
        const parsed = JSON.parse(text.replace(/```json|```/g, '').trim())
        const { data: cur } = await supabase.from('yachts').select('amenities').eq('id', y.id).single()
        const amenities = { ...(cur?.amenities || {}), ...parsed }
        await supabase.from('yachts').update({ amenities }).eq('id', y.id)
        count++
      } catch (e) {
        console.error('failed', y.id, e)
      }
    }
    return NextResponse.json({ success: true, updated: count })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
