// Worker de Cloudflare: sirve la página (archivos estáticos) y una ruta extra:
//   /api/miniatura/<id de la clase>  ->  miniatura del video de YouTube
// Sirve para mostrar difuminadas las clases bloqueadas en la vista previa sin
// revelar el enlace del video. Necesita el secreto SUPABASE_SERVICE_ROLE_KEY
// (Cloudflare > Workers > rosarioapi > Settings > Variables and Secrets).

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function youtubeId(url) {
  const m = (url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/)
  return m ? m[1] : /^[A-Za-z0-9_-]{11}$/.test(url || '') ? url : null
}

async function miniatura(id, env, ctx) {
  if (!UUID.test(id) || !env.SUPABASE_SERVICE_ROLE_KEY || !env.SUPABASE_URL) return new Response('No disponible', { status: 404 })
  const cache = caches.default
  const clave = new Request(`https://miniaturas.local/${id}`)
  const guardada = await cache.match(clave)
  if (guardada) return guardada

  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/lessons?id=eq.${id}&select=youtube_url`, {
    // Llave nueva (sb_secret_...) va solo en apikey; la antigua service_role (eyJ...) también en Authorization
    headers: env.SUPABASE_SERVICE_ROLE_KEY.startsWith('eyJ')
      ? { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` }
      : { apikey: env.SUPABASE_SERVICE_ROLE_KEY },
  })
  if (!r.ok) return new Response('No disponible', { status: 404 })
  const filas = await r.json()
  const vid = youtubeId(filas[0]?.youtube_url)
  if (!vid) return new Response('No disponible', { status: 404 })

  // Imagen pequeña: de todos modos se muestra difuminada
  const img = await fetch(`https://i.ytimg.com/vi/${vid}/mqdefault.jpg`)
  if (!img.ok) return new Response('No disponible', { status: 404 })
  const resp = new Response(img.body, {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' },
  })
  ctx.waitUntil(cache.put(clave, resp.clone()))
  return resp
}

// Para revisar desde el navegador: /api/miniatura/estado
async function estado(env) {
  const r = { llave_configurada: !!env.SUPABASE_SERVICE_ROLE_KEY, conexion_supabase: 'sin probar', clases_con_video: 0 }
  if (r.llave_configurada) {
    const k = env.SUPABASE_SERVICE_ROLE_KEY
    const x = await fetch(`${env.SUPABASE_URL}/rest/v1/lessons?select=youtube_url`, {
      headers: k.startsWith('eyJ') ? { apikey: k, Authorization: `Bearer ${k}` } : { apikey: k },
    })
    r.conexion_supabase = x.ok ? 'ok' : `error ${x.status}`
    if (x.ok) r.clases_con_video = (await x.json()).filter((f) => youtubeId(f.youtube_url)).length
  }
  return new Response(JSON.stringify(r, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } })
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (url.pathname === '/api/miniatura/estado') return estado(env)
    const m = url.pathname.match(/^\/api\/miniatura\/([^/]+)$/)
    if (m) return miniatura(m[1], env, ctx)
    if (url.pathname.startsWith('/api/')) return new Response('No encontrado', { status: 404 })
    return env.ASSETS.fetch(request)
  },
}
