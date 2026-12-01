import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND, IMAGENES_SECCIONES, VENTA, whatsappLink } from '../config'
import { ImagenSeccion } from '../components/Decoracion'
import { supabase } from '../lib/supabase'

type Resumen = { course_id: string; title: string; description: string | null; modules: string[]; lessons: number }

const incluye = [
  { t: 'Clases en video paso a paso', d: 'Desde tu primer rosario hasta diseños especiales, ordenadas por nivel.', img: IMAGENES_SECCIONES.clases },
  { t: 'Guías y bonos en PDF', d: 'Materiales, técnicas, combinaciones de colores y más, para leer o descargar.', img: IMAGENES_SECCIONES.guias },
  { t: 'Retos para practicar', d: 'Pon en práctica lo aprendido y sigue tu avance.', img: IMAGENES_SECCIONES.retos },
  { t: 'Certificado con tu nombre', d: 'Al completar todas las clases descargas tu reconocimiento.', img: IMAGENES_SECCIONES.certificado },
]

const faqs = [
  { q: '¿Cómo recibo mi acceso?', a: 'Después de pagar, envíanos tu comprobante y el correo con el que te registraste por WhatsApp. Activamos tu acceso y entras con tu correo y contraseña.' },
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
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
        <div>
          <span className="chip">Curso en línea</span>
          <h1 className="mt-4 text-4xl leading-tight font-semibold md:text-6xl">{BRAND.lema}</h1>
          <p className="mt-4 text-lg text-suave">
            {totalClases > 0 ? `${totalClases} clases en video, ` : 'Clases en video, '}guías en PDF, retos y un certificado con tu nombre. A tu ritmo, desde tu celular o computadora.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#precio" className="btn-primario px-7 py-3 text-base">Quiero inscribirme</a>
            <Link to="/entrar" className="btn-secundario px-7 py-3 text-base">Ya tengo cuenta</Link>
          </div>
        </div>
        <div className="tarjeta relative overflow-hidden bg-linear-to-br from-oro-claro via-white to-plata-claro p-10">
          <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-oro/25 blur-2xl" />
          <div className="relative">
            <img src={BRAND.logo} alt="" className="h-36 w-36 rounded-full shadow-[0_0_40px_rgba(214,188,127,0.55)]" />
            <p className="font-titulo mt-6 text-3xl font-semibold">{BRAND.nombre}</p>
            <p className="mt-2 text-suave">Con {BRAND.instructora}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-center text-3xl font-semibold md:text-4xl">Lo que incluye</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {incluye.map((i) => (
            <div key={i.t} className="tarjeta p-3 pb-6">
              <ImagenSeccion src={i.img} alt={i.t} />
              <p className="mt-4 px-3 font-titulo text-xl font-semibold">{i.t}</p>
              <p className="mt-2 px-3 text-sm text-suave">{i.d}</p>
            </div>
          ))}
        </div>
      </section>

      {resumen.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-10">
          <h2 className="text-center text-3xl font-semibold md:text-4xl">Temario</h2>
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

      <section id="precio" className="mx-auto max-w-xl scroll-mt-20 px-4 py-10">
        <div className="tarjeta border-oro p-8 text-center">
          <p className="chip bg-oro-claro text-oro">Inscripción</p>
          <p className="font-titulo mt-4 text-5xl font-semibold">{VENTA.precio}</p>
          <p className="mt-1 text-suave">{VENTA.descripcionPrecio}</p>
          <Link to="/pago" className="btn-primario mt-6 w-full py-3 text-base">Comprar ahora</Link>
          <ol className="mt-6 space-y-1 text-left text-sm text-suave">
            <li>1. <Link to="/pago" className="font-semibold text-marca underline">Paga con tarjeta, OXXO o transferencia</Link>.</li>
            <li>2. <Link to="/entrar?registro=1" className="font-semibold text-marca underline">Crea tu cuenta</Link> con tu correo.</li>
            <li>3. <a href={whatsappLink('Hola, ya pagué el curso. Mi correo es: ')} target="_blank" rel="noreferrer" className="font-semibold text-marca underline">Envíanos tu comprobante por WhatsApp</a> y activamos tu acceso.</li>
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="text-center text-3xl font-semibold md:text-4xl">Preguntas frecuentes</h2>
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
