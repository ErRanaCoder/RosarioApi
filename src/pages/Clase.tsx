import { Link, useParams } from 'react-router-dom'
import { Cargando, ErrorBox, Regresar } from '../components/Layout'
import { lessonsOf } from '../lib/data'
import { useCursos } from '../lib/useCursos'
import { youtubeEmbed } from '../lib/youtube'
import { useEsDemo } from '../auth/AuthProvider'
import { Bloqueado, MiniaturaBloqueada } from '../components/VistaPrevia'
import { Cruz } from '../components/Decoracion'

export default function Clase() {
  const { id } = useParams()
  const { courses, done, error, toggle } = useCursos()
  const demo = useEsDemo()
  if (error) return <ErrorBox error={error} />
  if (!courses) return <Cargando />
  const course = courses.find((c) => lessonsOf(c).some((l) => l.id === id))
  if (!course) return <p className="text-suave">No encontramos esta clase. <Link className="text-marca underline" to="/app/clases">Ver todas</Link></p>
  const all = lessonsOf(course)
  const idx = all.findIndex((l) => l.id === id)
  const lesson = all[idx]
  const mod = course.modules.find((m) => m.id === lesson.module_id)
  const prev = all[idx - 1]
  const next = all[idx + 1]
  const embed = youtubeEmbed(lesson.youtube_url)
  const visto = done.has(lesson.id)
  if (lesson.bloqueada) return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap gap-2"><Regresar to="/app/clases" label="Todas las clases" /></div>
      <Link to="/app/desbloquear" className="relative mt-3 block aspect-video overflow-hidden rounded-2xl shadow-sm" aria-label="Desbloquear esta clase">
        <MiniaturaBloqueada leccionId={lesson.id} grande />
      </Link>
      <p className="mt-6 text-sm text-suave">{mod?.title} · Clase {idx + 1} de {all.length}</p>
      <h1 className="mt-1 mb-6 text-3xl font-semibold">{lesson.title}</h1>
      <Bloqueado titulo="Esta clase es parte del curso completo" texto="En la vista previa puedes ver las clases de muestra. Compra el curso para ver todas las clases en video." />
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap gap-2"><Regresar to="/app/clases" label="Todas las clases" /><Regresar /></div>
      <div className="mt-3 overflow-hidden rounded-2xl bg-black shadow-sm">
        {embed ? (
          <iframe className="aspect-video w-full" src={embed} title={lesson.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        ) : (
          <p className="p-10 text-center text-white">El link de este video no es válido.</p>
        )}
      </div>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-suave">{mod?.title} · <span className="chip">{lesson.level}</span></p>
          <h1 className="mt-2 text-3xl font-semibold">{lesson.title}</h1>
        </div>
        {demo ? <span className="chip inline-flex items-center gap-1.5"><Cruz className="h-3 w-2.5" /> Clase de muestra</span> : (
          <button onClick={() => { toggle(lesson.id, !visto) }} className={visto ? 'btn-secundario' : 'btn-primario'}>
            {visto ? '✓ Vista (desmarcar)' : 'Marcar como vista'}
          </button>
        )}
      </div>
      {lesson.description && <p className="mt-4 whitespace-pre-line text-suave">{lesson.description}</p>}
      <p className="mt-4 text-sm text-suave">Clase {idx + 1} de {all.length} · {all.filter((l) => done.has(l.id)).length} vistas</p>
      <div className="mt-8 flex justify-between gap-3 border-t border-linea pt-6">
        {prev ? <Link to={`/app/clase/${prev.id}`} className="btn-secundario">← Anterior</Link> : <span />}
        {next ? (
          <Link to={`/app/clase/${next.id}`} onClick={() => { if (!visto) toggle(lesson.id, true) }} className="btn-primario">Siguiente →</Link>
        ) : (
          <Link to="/app/certificado" onClick={() => { if (!visto) toggle(lesson.id, true) }} className="btn-primario">Terminar y ver certificado</Link>
        )}
      </div>
    </div>
  )
}
