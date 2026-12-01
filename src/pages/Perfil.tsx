import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { esConClave, useAuth } from '../auth/AuthProvider'
import { supabase } from '../lib/supabase'
import CampoContrasena from '../components/CampoContrasena'
import { Regresar } from '../components/Layout'
import { useSalir } from '../components/Salir'
import { Encabezado } from '../components/Decoracion'

export default function Perfil() {
  const { session, profile, refreshProfile } = useAuth()
  const salir = useSalir()
  const navigate = useNavigate()
  const [nombre, setNombre] = useState(profile?.full_name ?? '')
  const [password, setPassword] = useState('')
  const [aviso, setAviso] = useState('')
  const conClave = esConClave(session)

  async function guardar(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('profiles').update({ full_name: nombre.trim() }).eq('id', profile!.id)
    if (!error && password) await supabase.auth.updateUser({ password })
    setAviso(error ? error.message : 'Cambios guardados.')
    setPassword('')
    refreshProfile()
  }

  return (
    <div className="mx-auto max-w-lg">
      <div><Regresar /></div>
      <Encabezado etiqueta="Tu cuenta" titulo="Mi perfil" />
      <form onSubmit={guardar} className="tarjeta mt-6 space-y-4 p-6">
        {conClave
          ? <div><label className="etiqueta">Forma de entrar</label><p className="text-sm text-suave">Con tu nombre y clave de acceso</p></div>
          : <div><label className="etiqueta">Correo</label><p className="text-sm text-suave">{profile?.email}</p></div>}
        <div><label className="etiqueta">Acceso al curso</label><p className="text-sm">{profile?.has_access || profile?.role === 'admin' ? '✓ Activo' : 'Sin acceso activo'}</p></div>
        <div><label className="etiqueta" htmlFor="nombre">Nombre completo (aparece en tu certificado)</label><input id="nombre" className="campo" value={nombre} onChange={(e) => setNombre(e.target.value)} /></div>
        {!conClave && <div><label className="etiqueta" htmlFor="pw">Nueva contraseña (opcional)</label><CampoContrasena id="pw" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></div>}
        <button className="btn-primario w-full">Guardar</button>
        {aviso && <p className="text-sm text-marca">{aviso}</p>}
      </form>
      <button className="btn-secundario mt-4 w-full" onClick={async () => { if (await salir()) navigate('/') }}>Cerrar sesión</button>
    </div>
  )
}
