import { Link } from 'react-router-dom'
import { PAGO, VENTA, whatsappLink } from '../config'
import { esConClave, useAuth } from '../auth/AuthProvider'
import FormularioClave from '../components/FormularioClave'

export default function SinAcceso() {
  const { session, profile, refreshProfile } = useAuth()

  if (profile?.demo && !profile.has_access) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <div className="tarjeta overflow-hidden">
          <div className="fondo-noche px-8 py-8 text-marfil">
            <p className="text-4xl">⏳</p>
            <h1 className="mt-3 text-3xl font-semibold text-marfil">Tu vista previa terminó</h1>
            <p className="mt-2 text-marfil/80">Gracias por conocer el curso. Para ver todas las clases, guías, retos y tu certificado, completa tu pago de <b className="text-dorado">{VENTA.precio}</b>.</p>
          </div>
          <div className="p-8">
            <a className="btn-primario w-full py-3 text-base" href={whatsappLink(PAGO.vistaPrevia)} target="_blank" rel="noreferrer">💬 Comprar por WhatsApp</a>
            <Link to="/pago" className="mt-3 inline-block text-sm text-suave hover:text-marca">Ver formas de pago</Link>
            <div className="mt-6 border-t border-linea pt-6 text-left">
              <p className="font-semibold">¿Ya pagaste? Escribe la clave que te enviamos</p>
              <div className="mt-3"><FormularioClave textoBoton="Desbloquear mi curso" /></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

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
