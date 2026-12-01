import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import CampoContrasena from '../components/CampoContrasena'

export default function NuevaContrasena() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  async function guardar(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) setError(error.message)
    else navigate('/app')
  }
  return (
    <main className="mx-auto max-w-md px-4 py-14">
      <form onSubmit={guardar} className="tarjeta space-y-4 p-8">
        <h1 className="text-3xl font-semibold">Nueva contraseña</h1>
        <CampoContrasena minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" autoComplete="new-password" />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="btn-primario w-full">Guardar</button>
      </form>
    </main>
  )
}
