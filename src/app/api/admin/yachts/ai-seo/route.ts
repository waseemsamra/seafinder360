import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) return NextResponse.json({ error: 'No OpenAI key' }, { status: 500 })

    let prompt = ''
    if (body.mode === 'capacity') {
      prompt = `Search the web for the real passenger capacity of the yacht "${body.name}" (${body.type}, ${body.length_ft}ft) in Dubai. Return JSON only: {"capacity": <number>}. If not found, estimate from length.`
    } else {
      prompt = `Generate SEO content for a Dubai yacht charter page. Yacht: ${body.name}, Type: ${body.type}, Guests: ${body.guests}, Length: ${body.length_ft}ft. Return JSON only: {"meta_title":"...","meta_description":"...","description":"..."}. meta_title max 60 chars, meta_description max 160 chars, description 2-3 sentences.`
    }

    const res = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        tools: [{ type: 'web_search_preview' }],
        input: prompt,
      }),
    })
    const json = await res.json()
    const text = json.output?.find((o: any) => o.type === 'message')?.content?.[0]?.text || '{}'
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim())
    return NextResponse.json(parsed)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
