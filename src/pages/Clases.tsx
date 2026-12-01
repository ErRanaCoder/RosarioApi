import { useState } from 'react'
import { Cargando, ErrorBox, Regresar } from '../components/Layout'
import LessonCard from '../components/LessonCard'
import { LEVELS, type Level } from '../lib/types'
import { useCursos } from '../lib/useCursos'

export default function Clases() {
  const { courses, done, error } = useCursos()
  const [nivel, setNivel] = useState<Level | ''>('')
  if (error) return <ErrorBox error={error} />
  if (!courses) return <Cargando />
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div><Regresar /></div>
      <h1 className="text-4xl font-semibold">Clases en video</h1>
          <p className="mt-1 text-suave">Ordenadas desde tu primer rosario hasta diseños especiales.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['', ...LEVELS] as const).map((l) => (
            <button key={l || 'todas'} onClick={() => setNivel(l)} className={`rounded-full px-4 py-1.5 text-sm ${nivel === l ? 'bg-marca text-white' : 'border border-linea bg-papel text-suave'}`}>
              {l || 'Todas'}
            </button>
          ))}
        </div>
      </div>
      {courses.map((c) => (
        <section key={c.id} className="space-y-8">
          {courses.length > 1 && <h2 className="text-3xl font-semibold">{c.title}</h2>}
          {c.modules.map((m, mi) => {
            const lessons = m.lessons.map((l, li) => ({ l, n: `${mi + 1}.${li + 1}` })).filter(({ l }) => !nivel || l.level === nivel)
            if (!lessons.length) return null
            return (
              <div key={m.id}>
                <h3 className="border-l-4 border-marca pl-3 text-2xl font-semibold">{m.title}</h3>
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
