import { useState } from 'react'
import { Cargando, ErrorBox, Regresar } from '../components/Layout'
import LessonCard from '../components/LessonCard'
import { LEVELS, type Level } from '../lib/types'
import { useCursos } from '../lib/useCursos'
import { Encabezado } from '../components/Decoracion'

export default function Clases() {
  const { courses, done, error } = useCursos()
  const [nivel, setNivel] = useState<Level | ''>('')
  if (error) return <ErrorBox error={error} />
  if (!courses) return <Cargando />
  return (
    <div className="space-y-10">
      <div>
        <div><Regresar /></div>
        <Encabezado etiqueta="Aprende" titulo="Clases en video" texto="Ordenadas desde tu primer rosario hasta diseños especiales.">
          <div className="flex flex-wrap gap-2">
            {(['', ...LEVELS] as const).map((l) => (
              <button key={l || 'todas'} onClick={() => setNivel(l)} className={`rounded-full px-4 py-1.5 text-sm transition ${nivel === l ? 'bg-dorado font-semibold text-noche' : 'border border-dorado/40 text-marfil/85 hover:bg-white/10'}`}>
                {l || 'Todas'}
              </button>
            ))}
          </div>
        </Encabezado>
      </div>
      {courses.map((c) => (
        <section key={c.id} className="space-y-8">
          {courses.length > 1 && <h2 className="text-3xl font-semibold">{c.title}</h2>}
          {c.modules.map((m, mi) => {
            const lessons = m.lessons.map((l, li) => ({ l, n: `${mi + 1}.${li + 1}` })).filter(({ l }) => !nivel || l.level === nivel)
            if (!lessons.length) return null
            return (
              <div key={m.id}>
                <h3 className="flex items-center gap-3 text-2xl font-semibold"><span className="font-titulo flex h-9 w-9 shrink-0 items-center justify-center rounded-t-full rounded-b-md border border-oro/60 bg-oro-claro text-base text-marca">{mi + 1}</span>{m.title}</h3>
                <div className="-mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-3">
                  {lessons.map(({ l, n }) => <LessonCard key={l.id} lesson={l} number={n} visto={done.has(l.id)} />)}
                </div>
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
