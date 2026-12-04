require('dotenv').config({ path: '.env.local' })
const { createClient } = require('@supabase/supabase-js')
const crypto = require('crypto')

async function main() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  const plain = crypto.randomBytes(32).toString('hex')
  const hash = crypto.createHash('sha256').update(plain).digest('hex')

  const { error } = await supabase.from('recovery_keys').insert({
    code_hash: hash,
    expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString()
  })

  if (error) throw error

  console.log('ONE-TIME RECOVERY KEY (COPY THIS NOW, IT WILL NEVER SHOW AGAIN):')
  console.log(plain)
}

main().catch(console.error)
