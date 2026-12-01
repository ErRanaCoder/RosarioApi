import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { supabaseConfigurado } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'
import FormularioClave from '../components/FormularioClave'
import { BRAND, whatsappLink } from '../config'

export default function Entrar() {
  const { session } = useAuth()
  const [ocupado, setOcupado] = useState(false)
  const navigate = useNavigate()
  const loc = useLocation()
  const destino = (loc.state as { from?: string } | null)?.from ?? '/app'

  if (session && !ocupado) return <Navigate to={destino} replace />

  return (
    <main className="mx-auto max-w-md px-4 py-14">
      <div className="tarjeta p-8 text-center">
        <img src={BRAND.logo} alt="" className="mx-auto h-20 w-20 rounded-full shadow-[0_0_30px_rgba(214,188,127,0.5)]" />
        <h1 className="mt-4 text-3xl font-semibold">Entrar a mi curso</h1>
        <p className="mt-1 text-sm text-suave">Escribe tu nombre y la clave de acceso que te enviamos.</p>
        {!supabaseConfigurado && <p className="mt-3 rounded-lg bg-oro-claro p-3 text-sm">Falta configurar Supabase (archivo .env).</p>}
        <div className="mt-6">
          <FormularioClave onOcupado={setOcupado} onListo={() => navigate(destino, { replace: true })} />
        </div>
        <div className="mt-6 space-y-2 text-sm text-suave">
          <p>¿Aún no tienes clave? <Link to="/pago" className="font-semibold text-marca underline">Mira cómo inscribirte</Link></p>
          <p><a className="hover:text-marca" href={whatsappLink('Hola, necesito ayuda con mi clave de acceso')} target="_blank" rel="noreferrer">¿Problemas para entrar? Escríbenos por WhatsApp</a></p>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-suave">
        <Link to="/acceso-admin" className="hover:text-marca">Acceso para la administradora</Link>
      </p>
    </main>
  )
}
