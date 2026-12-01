import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { Cargando, ErrorBox, ProgressBar } from '../components/Layout'
import { lessonsOf } from '../lib/data'
import { useCursos } from '../lib/useCursos'
import { AlaAngel, ImagenSeccion } from '../components/Decoracion'
import { IMAGENES_SECCIONES } from '../config'

const accesos = [
  { to: '/app/clases', t: 'Clases en video', d: 'Aprende paso a paso por niveles', img: IMAGENES_SECCIONES.clases },
  { to: '/app/guias', t: 'Guías y PDFs', d: 'Lee o descarga tus materiales', img: IMAGENES_SECCIONES.guias },
  { to: '/app/retos', t: 'Retos', d: 'Practica y marca tus logros', img: IMAGENES_SECCIONES.retos },
  { to: '/app/certificado', t: 'Certificado', d: 'Tu reconocimiento al terminar', img: IMAGENES_SECCIONES.certificado },
]

export default function Inicio() {
  const { profile } = useAuth()
  const { courses, done, error } = useCursos()
  if (error) return <ErrorBox error={error} />
  if (!courses) return <Cargando />
  const nombre = profile?.full_name?.split(' ')[0]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex flex-wrap items-center gap-3 text-4xl font-semibold">Hola{nombre ? `, ${nombre}` : ''} <AlaAngel /></h1>
        <p className="mt-1 text-suave">Qué gusto tenerte aquí. Sigue aprendiendo a tu ritmo.</p>
      </div>
      {courses.length === 0 && <p className="tarjeta p-6 text-suave">Pronto habrá clases disponibles.</p>}
      {courses.map((c) => {
        const all = lessonsOf(c)
        const vistas = all.filter((l) => done.has(l.id)).length
        const siguiente = all.find((l) => !done.has(l.id))
        const pct = all.length ? vistas / all.length : 0
        return (
          <div key={c.id} className="tarjeta p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-titulo text-2xl font-semibold">{c.title}</p>
                <p className="mt-1 text-sm text-suave"><b className="text-tinta">{vistas}/{all.length}</b> clases · <b className="text-tinta">{Math.round(pct * 100)}%</b> completado</p>
              </div>
              {siguiente ? (
                <Link to={`/app/clase/${siguiente.id}`} className="btn-primario">{vistas ? 'Continuar donde me quedé' : 'Empezar la primera clase'}</Link>
              ) : all.length > 0 ? (
                <Link to="/app/certificado" className="btn-primario">Descargar mi certificado</Link>
              ) : null}
            </div>
            <div className="mt-4"><ProgressBar value={pct} /></div>
            <p className="mt-2 text-xs text-suave">Completa el 100% de las clases para obtener tu certificado.</p>
          </div>
        )
      })}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {accesos.map((a) => (
          <Link key={a.to} to={a.to} className="tarjeta p-2 pb-4 transition sm:p-3 sm:pb-5 hover:border-oro hover:shadow-[0_6px_24px_rgba(184,152,90,0.22)]">
            <ImagenSeccion src={a.img} alt={a.t} className="aspect-square sm:aspect-[16/10]" />
            <p className="mt-3 px-2 font-titulo text-lg leading-tight font-semibold sm:mt-4 sm:text-xl">{a.t}</p>
            <p className="mt-1 px-2 text-xs text-suave sm:text-sm">{a.d}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
