import { Link } from 'react-router-dom'
import { VENTA, whatsappLink } from '../config'
import { esConClave, useAuth } from '../auth/AuthProvider'
import FormularioClave from '../components/FormularioClave'

export default function SinAcceso() {
  const { session, profile, refreshProfile } = useAuth()

  if (esConClave(session)) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <div className="tarjeta p-8">
          <p className="text-4xl">🔑</p>
          <h1 className="mt-4 text-3xl font-semibold">Necesitas una clave nueva</h1>
          <p className="mt-3 text-suave">La clave con la que entraste cambió o ya no está activa. Escribe la clave nueva y sigues donde te quedaste.</p>
          <div className="mt-6"><FormularioClave textoBoton="Seguir con mi curso" /></div>
          <a className="mt-4 inline-block text-sm text-suave hover:text-marca" href={whatsappLink('Hola, necesito la clave nueva del curso')} target="_blank" rel="noreferrer">Pedir la clave nueva por WhatsApp</a>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <div className="tarjeta p-8">
        <p className="text-4xl">🔒</p>
        <h1 className="mt-4 text-3xl font-semibold">Tu acceso está en camino</h1>
        <p className="mt-3 text-suave">
          Tu cuenta ({profile?.email}) no tiene acceso activo al curso.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link className="btn-primario py-3" to="/pago">Comprar el curso · {VENTA.precio}</Link>
          <a className="btn-secundario py-3" href={whatsappLink(`Hola, ya pagué el curso. Mi correo es: ${profile?.email ?? ''}`)} target="_blank" rel="noreferrer">Ya pagué: enviar comprobante por WhatsApp</a>
          <button className="text-sm text-suave hover:text-marca" onClick={refreshProfile}>Ya me activaron, volver a revisar</button>
        </div>
      </div>
    </div>
  )
}
