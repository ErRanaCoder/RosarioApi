import { Link } from 'react-router-dom'
import { VENTA, whatsappLink } from '../config'
import { useAuth } from '../auth/AuthProvider'

export default function SinAcceso() {
  const { profile, refreshProfile } = useAuth()
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <div className="tarjeta p-8">
        <p className="text-4xl">🔒</p>
        <h1 className="mt-4 text-3xl font-semibold">Tu acceso está en camino</h1>
        <p className="mt-3 text-suave">
          Tu cuenta ({profile?.email}) ya está creada. El contenido se activa cuando confirmamos tu pago.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <a className="btn-primario py-3" href={VENTA.linkDePago} target="_blank" rel="noreferrer">Comprar el curso · {VENTA.precio}</a>
          <a className="btn-secundario py-3" href={whatsappLink(`Hola, ya pagué el curso. Mi correo es: ${profile?.email ?? ''}`)} target="_blank" rel="noreferrer">Ya pagué: enviar comprobante por WhatsApp</a>
          <button className="text-sm text-suave hover:text-marca" onClick={refreshProfile}>Ya me activaron, volver a revisar</button>
          <Link className="text-sm text-suave hover:text-marca" to="/app/perfil">Mi perfil</Link>
        </div>
      </div>
    </div>
  )
}
