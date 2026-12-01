import { Link } from 'react-router-dom'
import { PAGO, VENTA, whatsappLink } from '../config'
import { useDialogos } from '../components/Dialogos'
import { Regresar } from '../components/Layout'

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  const { notificar } = useDialogos()
  if (!valor) return null
  async function copiar() {
    try {
      await navigator.clipboard.writeText(valor.replace(/\s/g, ''))
      notificar(`${etiqueta} copiado`)
    } catch {
      notificar('No se pudo copiar, cópialo a mano', 'error')
    }
  }
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-linea bg-crema px-4 py-2.5">
      <div className="min-w-0">
        <p className="text-xs text-suave">{etiqueta}</p>
        <p className="font-semibold tracking-wide break-all">{valor}</p>
      </div>
      <button type="button" onClick={copiar} className="btn-secundario shrink-0 px-3 py-1.5 text-xs">Copiar</button>
    </div>
  )
}

function PedirDatos({ texto }: { texto: string }) {
  return (
    <a href={whatsappLink(texto)} target="_blank" rel="noreferrer" className="btn-secundario w-full py-2.5">
      Pídenos los datos por WhatsApp
    </a>
  )
}

export default function Pago() {
  const t = PAGO.transferencia
  const o = PAGO.oxxo
  const hayTransferencia = !!(t.clabe || t.cuenta)
  const hayOxxo = !!o.tarjeta

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Regresar to="/" label="Regresar a la página principal" />
      <div className="text-center">
        <span className="chip">Inscripción</span>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Cómo hacer tu pago</h1>
        <p className="font-titulo mt-4 text-5xl font-semibold text-marca">{VENTA.precio}</p>
        <p className="mt-1 text-suave">{VENTA.descripcionPrecio}</p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {/* Transferencia */}
        <section className="tarjeta flex flex-col p-6">
          <p className="text-2xl" aria-hidden="true">🏦</p>
          <h2 className="mt-2 text-2xl font-semibold">Transferencia</h2>
          <ol className="mt-3 space-y-1 text-sm text-suave">
            <li>1. Entra a la app de tu banco.</li>
            <li>2. Agrega la cuenta con estos datos.</li>
            <li>3. Transfiere <b className="text-tinta">{VENTA.precio}</b> y en concepto escribe tu nombre.</li>
            <li>4. Toma captura del comprobante.</li>
          </ol>
          <div className="mt-auto space-y-2 pt-4">
            {hayTransferencia ? (
              <>
                <Dato etiqueta="Banco" valor={t.banco} />
                <Dato etiqueta="Titular" valor={t.titular} />
                <Dato etiqueta="CLABE" valor={t.clabe} />
                <Dato etiqueta="Número de cuenta" valor={t.cuenta} />
              </>
            ) : (
              <PedirDatos texto="Hola, quiero pagar el curso por transferencia. ¿Me pasas los datos?" />
            )}
          </div>
        </section>

        {/* OXXO */}
        <section className="tarjeta flex flex-col p-6">
          <p className="text-2xl" aria-hidden="true">🏪</p>
          <h2 className="mt-2 text-2xl font-semibold">Depósito en OXXO</h2>
          <ol className="mt-3 space-y-1 text-sm text-suave">
            <li>1. Ve a cualquier OXXO.</li>
            <li>2. Pide hacer un <b className="text-tinta">depósito a tarjeta</b> y da este número.</li>
            <li>3. Paga <b className="text-tinta">{VENTA.precio}</b> más la comisión de OXXO.</li>
            <li>4. Guarda tu ticket y tómale foto.</li>
          </ol>
          <div className="mt-auto space-y-2 pt-4">
            {hayOxxo ? (
              <>
                <Dato etiqueta="Número de tarjeta" valor={o.tarjeta} />
                <Dato etiqueta="Banco" valor={o.banco} />
                <Dato etiqueta="Titular" valor={o.titular} />
              </>
            ) : (
              <PedirDatos texto="Hola, quiero pagar el curso en OXXO. ¿Me pasas los datos?" />
            )}
          </div>
        </section>

        {/* Tarjeta */}
        <section className="tarjeta flex flex-col p-6">
          <p className="text-2xl" aria-hidden="true">💳</p>
          <h2 className="mt-2 text-2xl font-semibold">Tarjeta de crédito o débito</h2>
          <ol className="mt-3 space-y-1 text-sm text-suave">
            <li>1. Pulsa el botón de pago seguro.</li>
            <li>2. Escribe los datos de tu tarjeta en la página de pago.</li>
            <li>3. Al terminar, toma captura de la confirmación.</li>
          </ol>
          <p className="mt-3 text-xs text-suave">Nunca te pediremos los datos de tu tarjeta por mensaje.</p>
          <div className="mt-auto pt-4">
            {PAGO.linkTarjeta ? (
              <a href={PAGO.linkTarjeta} target="_blank" rel="noreferrer" className="btn-primario w-full py-3">Pagar con tarjeta</a>
            ) : (
              <a href={whatsappLink('Hola, quiero pagar el curso con tarjeta. ¿Me mandas el link de pago?')} target="_blank" rel="noreferrer" className="btn-secundario w-full py-2.5">
                Pídenos el link de pago por WhatsApp
              </a>
            )}
          </div>
        </section>
      </div>

      <section className="tarjeta mx-auto mt-8 max-w-2xl border-oro p-6 md:p-8">
        <h2 className="text-center text-3xl font-semibold">Después de pagar</h2>
        <ol className="mt-5 space-y-4">
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marca-claro text-sm font-bold text-marca">1</span>
            <p><Link to="/entrar?registro=1" className="font-semibold text-marca underline">Crea tu cuenta</Link> con tu correo y una contraseña.</p>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marca-claro text-sm font-bold text-marca">2</span>
            <p>Envíanos tu comprobante por WhatsApp junto con el correo con el que te registraste.</p>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marca-claro text-sm font-bold text-marca">3</span>
            <p>Activamos tu acceso y ya puedes entrar a tu curso.</p>
          </li>
        </ol>
        <a href={whatsappLink('Hola, ya pagué el curso. Te envío mi comprobante. Mi correo es: ')} target="_blank" rel="noreferrer" className="btn-primario mt-6 w-full py-3 text-base">
          Enviar mi comprobante por WhatsApp
        </a>
      </section>
    </main>
  )
}
