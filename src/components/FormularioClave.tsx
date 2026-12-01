import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'

const traducir = (m: string) =>
  /anonymous sign-ins are disabled/i.test(m) ? 'Falta activar la entrada con clave en Supabase (Allow anonymous sign-ins).'
  : /Clave incorrecta/i.test(m) ? 'Esa clave no es correcta o ya no está activa. Revísala o pídela por WhatsApp.'
  : /rate limit|too many/i.test(m) ? 'Demasiados intentos. Espera unos minutos y vuelve a intentar.'
  : m

// Entrar al curso solo con nombre + clave de acceso.
// Sin sesión: crea una sesión anónima y la activa con la clave.
// Con sesión (por ejemplo, si cambiaron la clave): solo activa la clave nueva y conserva el avance.
export default function FormularioClave({ onOcupado, onListo, textoBoton = 'Entrar' }: {
  onOcupado?: (ocupado: boolean) => void
  onListo?: () => void
  textoBoton?: string
}) {
  const { session, profile, refreshProfile } = useAuth()
  const [nombre, setNombre] = useState(profile?.full_name ?? '')
  const [clave, setClave] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    const n = nombre.trim().replace(/\s+/g, ' ')
    const c = clave.trim()
    if (!n || !c) return
    setEnviando(true)
    onOcupado?.(true)
    let creeSesion = false
    try {
      if (!session) {
        const v = await supabase.rpc('clave_valida', { p_clave: c })
        if (v.error) throw v.error
        if (!v.data) throw new Error('Clave incorrecta')
        const { error } = await supabase.auth.signInAnonymously({ options: { data: { full_name: n } } })
        if (error) throw error
        creeSesion = true
      }
      const r = await supabase.rpc('entrar_con_clave', { p_clave: c, p_nombre: n })
      if (r.error) throw r.error
      await refreshProfile()
      onListo?.()
    } catch (err) {
      if (creeSesion) await supabase.auth.signOut()
      setError(traducir(err instanceof Error ? err.message : String((err as { message?: string })?.message ?? err)))
    } finally {
      setEnviando(false)
      onOcupado?.(false)
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-4 text-left">
      <div>
        <label className="etiqueta" htmlFor="nombre">Tu nombre completo</label>
        <input id="nombre" className="campo" required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Así aparecerá en tu certificado" autoComplete="name" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="clave">Clave de acceso</label>
        <input id="clave" className="campo tracking-wide" required value={clave} onChange={(e) => setClave(e.target.value)} placeholder="La clave que te enviamos" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" />
      </div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn-primario w-full py-3" disabled={enviando}>{enviando ? 'Un momento…' : textoBoton}</button>
    </form>
  )
}
