import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { LEVELS, type Course, type Module } from '../../lib/types'
import { youtubeId, youtubeThumb } from '../../lib/youtube'
import TablaEditor from './TablaEditor'
import { useDialogos } from '../../components/Dialogos'

export default function ContenidoClases() {
  const [courses, setCourses] = useState<Course[]>([])
  const [courseId, setCourseId] = useState('')
  const [modules, setModules] = useState<Module[]>([])
  const [moduleId, setModuleId] = useState('')
  const dlg = useDialogos()

  const cargarCursos = useCallback(async () => {
    const { data } = await supabase.from('courses').select('*').order('position')
    const list = (data as Course[]) ?? []
    setCourses(list)
    setCourseId((prev) => (list.some((c) => c.id === prev) ? prev : list[0]?.id ?? ''))
  }, [])

  const cargarModulos = useCallback(async () => {
    if (!courseId) { setModules([]); setModuleId(''); return }
    const { data } = await supabase.from('modules').select('*').eq('course_id', courseId).order('position')
    const list = (data as Module[]) ?? []
    setModules(list)
    setModuleId((prev) => (list.some((m) => m.id === prev) ? prev : list[0]?.id ?? ''))
  }, [courseId])

  useEffect(() => { cargarCursos() }, [cargarCursos])
  useEffect(() => { cargarModulos() }, [cargarModulos])

  return (
    <div className="space-y-6">
      <p className="text-sm text-suave">Organiza tu contenido en tres niveles: <b>Curso</b> → <b>Módulos</b> (por ejemplo "Rosarios desde cero") → <b>Clases</b> (cada video de YouTube). Usa ▲▼ para cambiar el orden.</p>

      <TablaEditor
        tabla="courses" titulo="Cursos" onChange={cargarCursos}
        campos={[
          { name: 'title', label: 'Nombre del curso', required: true },
          { name: 'description', label: 'Descripción', type: 'textarea' },
        ]}
        resumen={(r) => <span className={r.id === courseId ? 'font-semibold text-marca' : ''}>{String(r.title)}</span>}
      />

      {courses.length > 0 && (
        <div>
          <label className="etiqueta">Curso que estás editando</label>
          <select className="campo max-w-md" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
      )}

      {courseId && (
        <TablaEditor
          key={`m-${courseId}`} tabla="modules" titulo="Módulos" filtro={{ campo: 'course_id', valor: courseId }} onChange={cargarModulos}
          campos={[{ name: 'title', label: 'Nombre del módulo', required: true, placeholder: 'Rosarios desde cero' }]}
          resumen={(r) => <span className={r.id === moduleId ? 'font-semibold text-marca' : ''}>{String(r.title)}</span>}
        />
      )}

      {modules.length > 0 && (
        <div>
          <label className="etiqueta">Módulo cuyas clases estás editando</label>
          <select className="campo max-w-md" value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
            {modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </div>
      )}

      {moduleId && (
        <TablaEditor
          key={`l-${moduleId}`} tabla="lessons" titulo="Clases" filtro={{ campo: 'module_id', valor: moduleId }}
          defaults={{ level: 'Principiante' }}
          campos={[
            { name: 'title', label: 'Título de la clase', required: true },
            { name: 'youtube_url', label: 'Link de YouTube', type: 'url', required: true, placeholder: 'https://www.youtube.com/watch?v=...' },
            { name: 'level', label: 'Nivel', type: 'select', required: true, options: LEVELS.map((l) => ({ value: l, label: l })) },
            { name: 'description', label: 'Instrucciones o materiales de la clase', type: 'textarea' },
          ]}
          extraAntesDeGuardar={async (v) => {
            if (!youtubeId(String(v.youtube_url ?? ''))) { await dlg.aviso({ titulo: 'Link de YouTube no válido', mensaje: 'Copia el link desde YouTube (botón Compartir) y pégalo completo, por ejemplo https://youtu.be/abc123XYZ00.', tono: 'error' }); return null }
            return v
          }}
          resumen={(r) => {
            const t = youtubeThumb(String(r.youtube_url))
            return (
              <div className="flex items-center gap-3">
                {t && <img src={t} alt="" className="h-10 w-16 shrink-0 rounded object-cover" />}
                <div className="min-w-0"><p className="truncate">{String(r.title)}</p><span className="chip">{String(r.level)}</span></div>
              </div>
            )
          }}
        />
      )}
    </div>
  )
}
