import { getSupabase, supabaseQuery } from './_lib/supabase.js'

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    res.statusCode = 405
    res.end(JSON.stringify({ error: 'Method not allowed' }))
    return
  }
  let ok = false
  try {
    const supabase = getSupabase()
    if (supabase) {
      const { error } = await supabaseQuery(() => supabase.from('orders').select('id').limit(1))
      ok = !error
    }
  } catch {}
  res.statusCode = ok ? 200 : 503
  res.end(JSON.stringify({ ok, message: ok ? 'ok' : 'database unavailable' }))
}
