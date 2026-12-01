import { Link, useNavigate } from 'react-router-dom'
import { Regresar } from '../components/Layout'
import { Cruz, Encabezado } from '../components/Decoracion'
import FormularioClave from '../components/FormularioClave'
import { useAuth } from '../auth/AuthProvider'
import { PAGO, VENTA, whatsappLink } from '../config'

const incluye = [
  'Todas las clases en video, paso a paso',
  'Guías y bonos en PDF para leer o descargar',
  'Retos para practicar con tus fotos',
  'Certificado con tu nombre al terminar',
  'Calculadora de costos y tienda de materiales',
]

export default function Desbloquear() {
  const { acceso } = useAuth()
  const navigate = useNavigate()

  if (acceso === 'completo') {
    return (
      <div className="mx-auto max-w-xl">
        <Encabezado etiqueta="Listo" titulo="Ya tienes el curso completo" texto="Todo está desbloqueado. ¡Disfruta tus clases!" />
        <Link to="/app" className="btn-primario w-full py-3">Ir a mi curso</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div><Regresar /></div>
      <Encabezado etiqueta="Vista previa" titulo="Desbloquea todo el curso" texto="Te gustó lo que viste. Con tu compra se abre todo el contenido y conservas lo que ya exploraste." />
      <div className="grid gap-5 md:grid-cols-2">
        <section className="tarjeta border-oro p-6 text-center">
          <p className="text-xs font-semibold tracking-[0.3em] text-marca uppercase">Pago único</p>
          <p className="font-titulo mt-2 text-5xl font-semibold">{VENTA.precio}</p>
          <p className="text-sm text-suave">{VENTA.descripcionPrecio}</p>
          <ul className="mt-5 space-y-2 text-left text-sm">
            {incluye.map((i) => <li key={i} className="flex items-start gap-2"><Cruz className="mt-0.5 h-4 w-3 shrink-0 text-marca" />{i}</li>)}
          </ul>
          <a href={whatsappLink(PAGO.vistaPrevia)} target="_blank" rel="noreferrer" className="btn-primario mt-6 w-full py-3 text-base">💬 Comprar por WhatsApp</a>
          <Link to="/pago" className="mt-3 block text-sm text-suave hover:text-marca">Ver formas de pago (transferencia u OXXO)</Link>
        </section>
        <section className="tarjeta p-6">
          <p className="font-titulo text-2xl font-semibold">¿Ya compraste?</p>
          <p className="mt-1 text-sm text-suave">Escribe la clave completa que te enviamos y se desbloquea todo al instante.</p>
          <div className="mt-5">
            <FormularioClave textoBoton="Desbloquear mi curso" onListo={() => navigate('/app', { replace: true })} />
          </div>
        </section>
      </div>
    </div>
  )
}
