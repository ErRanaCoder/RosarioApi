import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { isAdmin, useAuth } from '../auth/AuthProvider'
import CampoContrasena from '../components/CampoContrasena'

// Entrada con correo y contraseña: solo para la administradora
export default function AccesoAdmin() {
  const { session, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  if (session && isAdmin(profile) && !enviando) return <Navigate to="/admin" replace />

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: correo.trim().toLowerCase(), password })
      if (error) throw new Error(/Invalid login/i.test(error.message) ? 'Correo o contraseña incorrectos.' : error.message)
      const { data: p } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle()
      if (p?.role !== 'admin') {
        await supabase.auth.signOut()
        throw new Error('Esta entrada es solo para la administradora. Las alumnas entran con su nombre y clave.')
      }
      await refreshProfile()
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-14">
      <div className="tarjeta p-8">
        <span className="chip">Solo administradora</span>
        <h1 className="mt-3 text-3xl font-semibold">Acceso de administradora</h1>
        <p className="mt-1 text-sm text-suave">Entra con tu correo y contraseña para administrar el curso.</p>
        {session && !isAdmin(profile) && (
          <p className="mt-4 rounded-lg bg-oro-claro p-3 text-sm">Ahora tienes abierta una sesión de alumna. Al entrar aquí se cambiará a tu cuenta de administradora.</p>
        )}
        <form onSubmit={enviar} className="mt-6 space-y-4">
          <div>
            <label className="etiqueta" htmlFor="email">Correo</label>
            <input id="email" type="email" inputMode="email" className="campo" required value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
          </div>
          <div>
            <label className="etiqueta" htmlFor="password">Contraseña</label>
            <CampoContrasena id="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button className="btn-primario w-full py-3" disabled={enviando}>{enviando ? 'Un momento…' : 'Entrar como administradora'}</button>
        </form>
      </div>
      <p className="mt-6 text-center text-sm text-suave"><Link to="/entrar" className="hover:text-marca">← Volver a la entrada de alumnas</Link></p>
    </main>
  )
}
