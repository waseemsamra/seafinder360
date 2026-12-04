require('dotenv').config({path:'.env.local'});
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const apiKey = process.env.OPENAI_API_KEY;

(async () => {
  const { data: yachts } = await supabase.from('yachts').select('id,name,type,guests,length_ft,price').order('id');
  console.log('total', yachts.length);

  const batchSize = 40;
  for (let i = 0; i < yachts.length; i += batchSize) {
    const batch = yachts.slice(i, i + batchSize);
    const prompt = `You are a Dubai yacht charter pricing expert. For each yacht below, suggest a realistic hourly base price in AED for Dubai market (considering length, guests, type). Return ONLY a JSON array of objects: [{"id":<id>,"price":<number>}]. No extra text.\n\nYachts:\n` + batch.map(y => `${y.id}|${y.name}|${y.type}|${y.length_ft}ft|${y.guests}guests`).join('\n');

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      }),
    });
    const json = await res.json();
    const content = json.choices?.[0]?.message?.content || '[]';
    let parsed;
    try {
      parsed = JSON.parse(content.replace(/```json|```/g, '').trim());
    } catch (e) {
      console.log('parse error', content.slice(0, 200));
      continue;
    }
    for (const p of parsed) {
      await supabase.from('yachts').update({ price: p.price }).eq('id', p.id);
    }
    console.log(`batch ${i / batchSize + 1} done: ${parsed.length} updated`);
  }
  console.log('ALL DONE');
})();
