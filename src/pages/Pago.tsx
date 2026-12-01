import { Link } from 'react-router-dom'
import { PAGO, VENTA, whatsappLink } from '../config'
import { Regresar } from '../components/Layout'

function Forma({ icono, titulo, pasos, mensaje, boton }: { icono: string; titulo: string; pasos: React.ReactNode[]; mensaje: string; boton: string }) {
  return (
    <section className="tarjeta flex flex-col p-6">
      <p className="text-3xl" aria-hidden="true">{icono}</p>
      <h2 className="mt-2 text-2xl font-semibold">{titulo}</h2>
      <ol className="mt-3 space-y-1.5 text-sm text-suave">
        {pasos.map((p, i) => <li key={i}>{i + 1}. {p}</li>)}
      </ol>
      <div className="mt-auto pt-5">
        <a href={whatsappLink(mensaje)} target="_blank" rel="noreferrer" className="btn-primario w-full py-3 text-base">
          <span aria-hidden="true">💬</span> {boton}
        </a>
        <p className="mt-2 text-center text-xs text-suave">Se abre WhatsApp con el mensaje ya escrito.</p>
      </div>
    </section>
  )
}

export default function Pago() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Regresar to="/" label="Regresar a la página principal" />
      <div className="text-center">
        <span className="chip">Inscripción</span>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Cómo hacer tu pago</h1>
        <p className="font-titulo mt-4 text-5xl font-semibold text-marca">{VENTA.precio}</p>
        <p className="mt-1 text-suave">{VENTA.descripcionPrecio}</p>
        <p className="mx-auto mt-4 max-w-xl text-sm text-suave">Elige cómo quieres pagar. Te atendemos por WhatsApp y ahí te compartimos los datos.</p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <Forma
          icono="🏦"
          titulo="Transferencia"
          pasos={[
            'Pulsa el botón y pídenos los datos de la cuenta por WhatsApp.',
            <>Desde la app de tu banco transfiere <b className="text-tinta">{VENTA.precio}</b> y en concepto escribe tu nombre.</>,
            'Toma captura del comprobante.',
          ]}
          mensaje={PAGO.transferencia}
          boton="Pedir datos para transferir"
        />
        <Forma
          icono="🏪"
          titulo="Depósito en OXXO"
          pasos={[
            'Pulsa el botón y pídenos el número de tarjeta por WhatsApp.',
            <>En cualquier OXXO pide un <b className="text-tinta">depósito a tarjeta</b> de {VENTA.precio} (más la comisión de OXXO).</>,
            'Guarda tu ticket y tómale foto.',
          ]}
          mensaje={PAGO.oxxo}
          boton="Pedir datos para OXXO"
        />
      </div>

      <section className="tarjeta mx-auto mt-8 max-w-2xl border-oro p-6 md:p-8">
        <h2 className="text-center text-3xl font-semibold">Después de pagar</h2>
        <ol className="mt-5 space-y-4">
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marca-claro text-sm font-bold text-marca">1</span>
            <p>Envíanos tu comprobante por WhatsApp.</p>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marca-claro text-sm font-bold text-marca">2</span>
            <p>Te respondemos con tu <b>clave de acceso</b>.</p>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marca-claro text-sm font-bold text-marca">3</span>
            <p><Link to="/entrar" className="font-semibold text-marca underline">Entra a tu curso</Link> escribiendo solo tu nombre y la clave.</p>
          </li>
        </ol>
        <a href={whatsappLink(PAGO.comprobante)} target="_blank" rel="noreferrer" className="btn-secundario mt-6 w-full py-3 text-center text-base">
          Enviar mi comprobante por WhatsApp
        </a>
      </section>
    </main>
  )
}
