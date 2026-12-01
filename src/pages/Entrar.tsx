import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { supabase, supabaseConfigurado } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'
import CampoContrasena from '../components/CampoContrasena'
import { whatsappLink } from '../config'

type Modo = 'entrar' | 'registro' | 'olvide'

const traducir = (m: string) =>
  /Invalid login/i.test(m) ? 'Correo o contraseña incorrectos.'
  : /already registered/i.test(m) ? 'Ese correo ya tiene cuenta. Inicia sesión.'
  : /at least 6/i.test(m) ? 'La contraseña debe tener al menos 6 caracteres.'
  : /Email not confirmed/i.test(m) ? 'Confirma tu correo con el enlace que te enviamos.'
  : m

export default function Entrar() {
  const [params] = useSearchParams()
  const [modo, setModo] = useState<Modo>(params.get('registro') ? 'registro' : 'entrar')
  const [nombre, setNombre] = useState('')
  const [correo, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const { session } = useAuth()
  const loc = useLocation()
  const destino = (loc.state as { from?: string } | null)?.from ?? '/app'

  if (session) return <Navigate to={destino} replace />

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    setAviso('')
    setEnviando(true)
    const email = correo.trim().toLowerCase()
    try {
      if (modo === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else if (modo === 'registro') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: nombre }, emailRedirectTo: `${window.location.origin}/app` },
        })
        if (error) throw error
        if (!data.session) setAviso('Te enviamos un correo para confirmar tu cuenta. Ábrelo y después inicia sesión.')
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/nueva-contrasena` })
        if (error) throw error
        setAviso('Si ese correo tiene cuenta, te llegará un enlace para crear una nueva contraseña. Revisa también tu carpeta de spam.')
      }
    } catch (err) {
      setError(traducir(err instanceof Error ? err.message : String(err)))
    } finally {
      setEnviando(false)
    }
  }

  const titulos: Record<Modo, string> = { entrar: 'Entrar a mi curso', registro: 'Crear mi cuenta', olvide: 'Recuperar contraseña' }

  return (
    <main className="mx-auto max-w-md px-4 py-14">
      <div className="tarjeta p-8">
        <h1 className="text-3xl font-semibold">{titulos[modo]}</h1>
        {!supabaseConfigurado && <p className="mt-3 rounded-lg bg-oro-claro p-3 text-sm">Falta configurar Supabase (archivo .env).</p>}
        <form onSubmit={enviar} className="mt-6 space-y-4">
          {modo === 'registro' && (
            <div>
              <label className="etiqueta" htmlFor="nombre">Nombre completo</label>
              <input id="nombre" className="campo" required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Así aparecerá en tu certificado" />
            </div>
          )}
          <div>
            <label className="etiqueta" htmlFor="email">Correo</label>
            <input id="email" type="email" inputMode="email" className="campo" required value={correo} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
          </div>
          {modo !== 'olvide' && (
            <div>
              <label className="etiqueta" htmlFor="password">Contraseña</label>
              <CampoContrasena id="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={modo === 'registro' ? 'new-password' : 'current-password'} />
            </div>
          )}
          {error && <p className="text-sm text-red-700">{error}</p>}
          {aviso && <p className="rounded-lg bg-marca-claro p-3 text-sm text-marca">{aviso}</p>}
          <button className="btn-primario w-full py-3" disabled={enviando}>
            {enviando ? 'Un momento…' : modo === 'entrar' ? 'Entrar' : modo === 'registro' ? 'Crear cuenta' : 'Enviar enlace'}
          </button>
        </form>
        <div className="mt-6 space-y-2 text-center text-sm text-suave">
          {modo !== 'entrar' && <button className="block w-full hover:text-marca" onClick={() => setModo('entrar')}>Ya tengo cuenta, quiero entrar</button>}
          {modo !== 'registro' && <button className="block w-full hover:text-marca" onClick={() => setModo('registro')}>No tengo cuenta, quiero registrarme</button>}
          {modo === 'entrar' && <button className="block w-full hover:text-marca" onClick={() => setModo('olvide')}>Olvidé mi contraseña</button>}
          {modo === 'olvide' && <a className="block w-full font-semibold text-marca hover:underline" href={whatsappLink('Hola, olvidé mi contraseña. Mi correo es: ')} target="_blank" rel="noreferrer">¿No te llegó el correo? Pídenos una contraseña nueva por WhatsApp</a>}
        </div>
      </div>
    </main>
  )
}
