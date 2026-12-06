import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) return NextResponse.json({ error: 'No OpenAI key' }, { status: 500 })

    let prompt = ''
    if (body.mode === 'capacity') {
      prompt = `Estimate the realistic passenger capacity for this Dubai yacht: ${body.name}, Type: ${body.type}, Length: ${body.length_ft}ft. Return JSON only: {"capacity": <number>}.`
    } else {
      prompt = `Generate SEO content for a Dubai yacht charter page. Yacht: ${body.name}, Type: ${body.type}, Guests: ${body.guests}, Length: ${body.length_ft}ft. Return JSON only: {"meta_title":"...","meta_description":"...","description":"..."}. meta_title max 60 chars, meta_description max 160 chars, description 2-3 sentences.`
    }

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], temperature: 0.4 }),
    })
    const json = await res.json()
    const content = json.choices?.[0]?.message?.content || '{}'
    const parsed = JSON.parse(content.replace(/```json|```/g, '').trim())
    return NextResponse.json(parsed)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
