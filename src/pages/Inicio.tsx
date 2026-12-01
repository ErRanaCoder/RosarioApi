import { Link } from 'react-router-dom'
import { useAuth, useEsDemo } from '../auth/AuthProvider'
import { Cargando, ErrorBox, Icono, ProgressBar } from '../components/Layout'
import { lessonsOf } from '../lib/data'
import { useCursos } from '../lib/useCursos'
import { AnilloAvance, Divisor, ImagenSeccion, Roseton, Rosario } from '../components/Decoracion'
import { IMAGENES_SECCIONES, VENTA } from '../config'

const accesos = [
  { to: '/app/clases', t: 'Clases en video', d: 'Aprende paso a paso por niveles', img: IMAGENES_SECCIONES.clases },
  { to: '/app/guias', t: 'Guías y PDFs', d: 'Lee o descarga tus materiales', img: IMAGENES_SECCIONES.guias },
  { to: '/app/retos', t: 'Retos', d: 'Practica y sube la foto de tu rosario', img: IMAGENES_SECCIONES.retos },
  { to: '/app/certificado', t: 'Certificado', d: 'Tu reconocimiento al terminar', img: IMAGENES_SECCIONES.certificado },
]

const herramientas = [
  { to: '/app/buscar', t: 'Buscar', d: 'Encuentra un video o guía', icon: 'buscar' },
  { to: '/app/calculadora', t: 'Calculadora', d: 'Costos y precio de venta', icon: 'calculadora' },
  { to: '/app/tienda', t: 'Tienda', d: 'Materiales en línea', icon: 'tienda' },
]

const romanos = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV']

export default function Inicio() {
  const { profile } = useAuth()
  const { courses, done, error } = useCursos()
  const demo = useEsDemo()
  if (error) return <ErrorBox error={error} />
  if (!courses) return <Cargando />
  const nombre = profile?.full_name?.split(' ')[0]

  const principal = courses[0]
  const todas = principal ? lessonsOf(principal) : []
  const vistas = todas.filter((l) => done.has(l.id)).length
  const pct = todas.length ? vistas / todas.length : 0
  const siguiente = demo ? todas.find((l) => !l.bloqueada) : todas.find((l) => !done.has(l.id))
  const moduloSiguiente = siguiente && principal?.modules.find((m) => m.lessons.some((l) => l.id === siguiente.id))

  return (
    <div className="space-y-12">
      {/* Portada del curso */}
      <section className="fondo-noche relative overflow-hidden rounded-3xl text-marfil shadow-[0_24px_60px_rgba(29,31,54,0.28)]">
        <Roseton className="pointer-events-none absolute -top-24 -right-24 h-[420px] w-[420px] opacity-[0.16] sm:opacity-25" />
        <div className="relative grid items-center gap-8 px-6 py-9 sm:px-10 sm:py-12 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.3em] text-dorado uppercase">{demo ? 'Vista previa del curso' : 'Bienvenida a tu curso'}</p>
            <h1 className="mt-3 flex flex-wrap items-center gap-3 text-4xl leading-tight font-semibold sm:text-5xl">
              Hola{nombre ? `, ${nombre}` : ''} <Rosario className="h-12 w-9 sm:h-14 sm:w-11" />
            </h1>
            <div className="mt-4 h-px w-24 bg-linear-to-r from-dorado to-transparent" />
            <p className="mt-4 max-w-lg text-marfil/80">{demo ? 'Qué gusto tenerte aquí. Mira la clase de muestra y conoce todo lo que incluye el curso.' : 'Qué gusto tenerte aquí. Sigue aprendiendo a tu ritmo, una cuenta a la vez.'}</p>

            {principal && (
              <div className="mt-7 max-w-lg rounded-2xl border border-dorado/30 bg-white/5 p-4 backdrop-blur-sm sm:p-5">
                {siguiente ? (
                  <>
                    <p className="text-xs tracking-wide text-dorado uppercase">{demo ? 'Clase de muestra' : vistas ? 'Tu siguiente clase' : 'Empieza aquí'}</p>
                    <p className="font-titulo mt-1 text-2xl leading-snug font-semibold">{siguiente.title}</p>
                    {moduloSiguiente && <p className="text-sm text-marfil/70">{moduloSiguiente.title}</p>}
                    <Link to={`/app/clase/${siguiente.id}`} className="btn-primario mt-4 w-full py-3 text-base sm:w-auto sm:px-7">
                      {demo ? 'Ver la clase de muestra' : vistas ? 'Continuar donde me quedé' : 'Empezar la primera clase'} →
                    </Link>
                  </>
                ) : todas.length > 0 ? (
                  <>
                    <p className="text-xs tracking-wide text-dorado uppercase">¡Terminaste todas las clases!</p>
                    <p className="font-titulo mt-1 text-2xl font-semibold">Tu certificado ya está listo</p>
                    <Link to="/app/certificado" className="btn-primario mt-4 w-full py-3 text-base sm:w-auto sm:px-7">Descargar mi certificado</Link>
                  </>
                ) : (
                  <p className="text-marfil/80">Pronto habrá clases disponibles.</p>
                )}
              </div>
            )}
          </div>

          {principal && todas.length > 0 && (
            <div className="flex flex-col items-center">
              <AnilloAvance valor={pct} className="h-40 w-40 rounded-full bg-noche/80 shadow-[0_0_40px_rgba(214,188,127,0.25)] sm:h-48 sm:w-48">
                <span className="font-titulo text-4xl font-semibold sm:text-5xl">{Math.round(pct * 100)}%</span>
                <span className="text-xs text-marfil/70">completado</span>
              </AnilloAvance>
              <p className="mt-3 text-sm text-marfil/80"><b className="text-marfil">{vistas}</b> de {todas.length} clases</p>
              <p className="mt-1 max-w-[12rem] text-center text-[11px] text-marfil/55">Completa el 100% para obtener tu certificado</p>
            </div>
          )}
        </div>
      </section>

      {/* Camino por módulos */}
      {principal && principal.modules.length > 0 && (
        <section>
          <div className="text-center">
            <p className="text-[11px] font-semibold tracking-[0.3em] text-marca uppercase">{principal.title}</p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Tu camino</h2>
            <Divisor className="mt-3" />
          </div>
          <ol className="mt-6 grid gap-3 md:grid-cols-2">
            {principal.modules.map((m, i) => {
              const total = m.lessons.length
              const v = m.lessons.filter((l) => done.has(l.id)).length
              const completo = total > 0 && v === total
              return (
                <li key={m.id}>
                  <Link to="/app/clases" className="tarjeta flex items-center gap-4 p-4 transition hover:border-oro">
                    <span className={`font-titulo flex h-12 w-12 shrink-0 items-center justify-center rounded-t-full rounded-b-md border text-lg font-semibold ${completo ? 'border-oro bg-linear-to-b from-[#e9d6a5] to-oro text-white' : 'border-oro/60 bg-oro-claro text-marca'}`}>
                      {completo ? '✓' : romanos[i] ?? i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{m.title}</p>
                      <p className="text-xs text-suave">{v} de {total} clases</p>
                      <div className="mt-2"><ProgressBar value={total ? v / total : 0} /></div>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {/* Otros cursos */}
      {courses.slice(1).map((c) => {
        const all = lessonsOf(c)
        const v = all.filter((l) => done.has(l.id)).length
        return (
          <div key={c.id} className="tarjeta p-5">
            <p className="font-titulo text-2xl font-semibold">{c.title}</p>
            <p className="mt-1 text-sm text-suave">{v}/{all.length} clases</p>
            <div className="mt-3"><ProgressBar value={all.length ? v / all.length : 0} /></div>
          </div>
        )
      })}

      {/* Secciones */}
      <section>
        <div className="text-center">
          <p className="text-[11px] font-semibold tracking-[0.3em] text-marca uppercase">Explora</p>
          <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Tu taller</h2>
          <Divisor className="mt-3" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {accesos.map((a) => (
            <Link key={a.to} to={a.to} className="group rounded-t-[50%_22%] rounded-b-2xl border border-oro/50 bg-papel p-2 pb-4 shadow-[0_10px_30px_rgba(160,125,59,0.10)] transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(160,125,59,0.18)] sm:p-3 sm:pb-5">
              <ImagenSeccion src={a.img} alt={a.t} arco className="aspect-[4/5] lg:aspect-square" />
              <p className="mt-3 px-1 text-center font-titulo text-lg leading-tight font-semibold sm:mt-4 sm:text-xl">{a.t}</p>
              <p className="mt-1 px-1 text-center text-xs text-suave sm:text-sm">{a.d}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Herramientas */}
      <section className="grid gap-3 sm:grid-cols-3">
        {herramientas.map((h) => (
          <Link key={h.to} to={h.to} className="tarjeta relative flex items-center gap-4 p-4 transition hover:border-oro">
            {demo && h.to !== '/app/buscar' && <span className="absolute top-2 right-3 text-sm" title={`Disponible al comprar · ${VENTA.precio}`}>🔒</span>}
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-oro-claro text-marca"><Icono n={h.icon} /></span>
            <span>
              <span className="block font-semibold">{h.t}</span>
              <span className="block text-xs text-suave">{h.d}</span>
            </span>
          </Link>
        ))}
      </section>
    </div>
  )
}
