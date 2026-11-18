import { getSupabase, supabaseQuery } from './_lib/supabase.js'

// Intentionally open (no secret required): low-risk, just pings the DB.
export default async function handler(req, res) {
  let ok = false
  try {
    const supabase = getSupabase()
    if (supabase) {
      const { error } = await supabaseQuery(() =>
        supabase.from('orders').select('id').limit(1)
      )
      ok = !error
    }
  } catch {
    ok = false
  }

  res.statusCode = ok ? 200 : 503
  res.end(JSON.stringify({ ok, message: ok ? 'Supabase ping OK' : 'Database unavailable' }))
}
