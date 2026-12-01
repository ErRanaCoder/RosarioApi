import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND, IMAGENES_SECCIONES, VENTA, whatsappLink } from '../config'
import { ArcoGotico, Divisor, ImagenSeccion, Roseton } from '../components/Decoracion'
import { supabase } from '../lib/supabase'

type Resumen = { course_id: string; title: string; description: string | null; modules: string[]; lessons: number }

const incluye = [
  { t: 'Clases en video paso a paso', d: 'Desde tu primer rosario hasta diseños especiales, ordenadas por nivel.', img: IMAGENES_SECCIONES.clases },
  { t: 'Guías y bonos en PDF', d: 'Materiales, técnicas, combinaciones de colores y más, para leer o descargar.', img: IMAGENES_SECCIONES.guias },
  { t: 'Retos para practicar', d: 'Pon en práctica lo aprendido y sigue tu avance.', img: IMAGENES_SECCIONES.retos },
  { t: 'Certificado con tu nombre', d: 'Al completar todas las clases descargas tu reconocimiento.', img: IMAGENES_SECCIONES.certificado },
]

const faqs = [
  { q: '¿Cómo recibo mi acceso?', a: 'Después de pagar, envíanos tu comprobante por WhatsApp y te mandamos tu clave de acceso. Entras escribiendo solo tu nombre y esa clave.' },
  { q: '¿Por cuánto tiempo tengo acceso?', a: 'Es un pago único con acceso de por vida, incluidas las clases nuevas que agreguemos.' },
  { q: '¿Puedo verlo desde mi celular?', a: 'Sí. Funciona en celular, tableta y computadora, y puedes agregarlo a la pantalla de inicio de tu teléfono.' },
  { q: '¿Necesito experiencia?', a: 'No. Empezamos desde cero con clases para principiantes.' },
  { q: '¿El certificado tiene validez oficial?', a: 'Es un reconocimiento simbólico de tu participación, sin validez oficial.' },
]

export default function Landing() {
  const [resumen, setResumen] = useState<Resumen[]>([])
  useEffect(() => {
    supabase.rpc('course_summary').then(({ data }) => setResumen((data as Resumen[]) ?? []))
  }, [])
  const totalClases = resumen.reduce((n, c) => n + c.lessons, 0)

  return (
    <main>
      {/* Portada: cielo nocturno de catedral */}
      <section className="fondo-noche relative overflow-hidden text-[#f6efe0]">
        <Roseton className="pointer-events-none absolute -top-24 -right-40 h-[560px] w-[560px] opacity-[0.12] md:-right-24 md:opacity-25 md:h-[640px] md:w-[640px]" />
        <Roseton className="pointer-events-none absolute -bottom-40 -left-40 h-80 w-80 opacity-10" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-[1.15fr_0.85fr] md:py-24">
          <div>
            <p className="text-xs font-semibold tracking-[0.35em] text-[#d6bc7f] uppercase">Curso en línea</p>
            <h1 className="mt-4 text-4xl leading-[1.1] font-semibold md:text-6xl">{BRAND.lema}</h1>
            <div className="mt-5 h-px w-24 bg-linear-to-r from-[#d6bc7f] to-transparent" />
            <p className="mt-5 max-w-xl text-lg text-[#e8dfcd]/85">
              {totalClases > 0 ? `${totalClases} clases en video, ` : 'Clases en video, '}guías en PDF, retos y un certificado con tu nombre. A tu ritmo, desde tu celular o computadora.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#precio" className="btn-primario px-7 py-3 text-base">Quiero inscribirme</a>
              <Link to="/entrar" className="btn px-7 py-3 text-base border border-[#d6bc7f]/60 text-[#f6efe0] hover:bg-white/10">Ya tengo mi clave</Link>
            </div>
          </div>
          <ArcoGotico className="mx-auto h-[400px] w-[290px] md:h-[440px] md:w-[320px]">
            <img src={BRAND.logo} alt="" className="h-40 w-40 rounded-full shadow-[0_0_60px_rgba(214,188,127,0.55)] md:h-44 md:w-44" />
            <p className="font-titulo mt-6 text-3xl font-semibold">{BRAND.nombre}</p>
            <p className="mt-1 text-sm tracking-wide text-[#d6bc7f]">Con {BRAND.instructora}</p>
          </ArcoGotico>
        </div>
        <div className="h-3 bg-[repeating-linear-gradient(90deg,#d6bc7f_0_1px,transparent_1px_14px)] opacity-30" aria-hidden="true" />
      </section>

      <section className="fondo-traceria border-b border-linea">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="text-center text-xs font-semibold tracking-[0.3em] text-marca uppercase">Tu formación</p>
          <h2 className="mt-2 text-center text-3xl font-semibold md:text-5xl">Lo que incluye</h2>
          <Divisor className="mt-4" />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {incluye.map((i) => (
              <div key={i.t} className="group rounded-t-[50%_22%] rounded-b-2xl border border-oro/50 bg-papel p-2 pb-4 sm:p-3 sm:pb-6 shadow-[0_10px_30px_rgba(160,125,59,0.10)] transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(160,125,59,0.18)]">
                <ImagenSeccion src={i.img} alt={i.t} arco className="aspect-[4/5]" />
                <p className="mt-3 px-1 text-center font-titulo text-lg leading-tight font-semibold sm:mt-4 sm:px-3 sm:text-xl">{i.t}</p>
                <p className="mt-1.5 px-1 text-center text-xs text-suave sm:mt-2 sm:px-3 sm:text-sm">{i.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {resumen.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-10">
          <h2 className="text-center text-3xl font-semibold md:text-4xl">Temario</h2>
          <Divisor className="mt-3" />
          {resumen.map((c) => (
            <div key={c.course_id} className="tarjeta mt-6 p-6">
              <p className="font-titulo text-2xl font-semibold">{c.title}</p>
              <p className="mt-1 text-sm text-suave">{c.lessons} clases</p>
              <ol className="mt-4 space-y-2">
                {c.modules.map((m, i) => (
                  <li key={m} className="flex gap-3 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-marca-claro text-xs font-bold text-marca">{i + 1}</span>
                    {m}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      )}

      <section id="precio" className="mx-auto max-w-xl scroll-mt-20 px-4 py-14">
        <div className="relative rounded-2xl border border-oro bg-papel p-2 shadow-[0_20px_50px_rgba(160,125,59,0.15)]">
        <div className="relative isolate overflow-hidden rounded-xl border border-oro/50 p-8 text-center">
          <Roseton className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-56 w-56 -translate-x-1/2 opacity-30" />
          <p className="relative text-xs font-semibold tracking-[0.3em] text-marca uppercase">Inscripción</p>
          <p className="font-titulo relative mt-4 text-6xl font-semibold">{VENTA.precio}</p>
          <p className="mt-1 text-suave">{VENTA.descripcionPrecio}</p>
          <Link to="/pago" className="btn-primario mt-6 w-full py-3 text-base">Comprar ahora</Link>
          <ol className="mt-6 space-y-1 text-left text-sm text-suave">
            <li>1. <Link to="/pago" className="font-semibold text-marca underline">Paga con tarjeta, OXXO o transferencia</Link>.</li>
            <li>2. <a href={whatsappLink('Hola, ya pagué el curso. Te envío mi comprobante.')} target="_blank" rel="noreferrer" className="font-semibold text-marca underline">Envíanos tu comprobante por WhatsApp</a> y te mandamos tu clave.</li>
            <li>3. <Link to="/entrar" className="font-semibold text-marca underline">Entra</Link> con tu nombre y la clave.</li>
          </ol>
        </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="text-center text-3xl font-semibold md:text-4xl">Preguntas frecuentes</h2>
        <Divisor className="mt-3" />
        <div className="mt-6 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="tarjeta group p-5">
              <summary className="cursor-pointer list-none font-semibold">{f.q}</summary>
              <p className="mt-2 text-sm text-suave">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
