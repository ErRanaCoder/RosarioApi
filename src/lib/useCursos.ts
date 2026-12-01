import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { loadCourses, loadProgress, setLessonDone, type CourseTree } from './data'

export function useCursos() {
  const { session, acceso } = useAuth()
  const userId = session?.user.id
  const [courses, setCourses] = useState<CourseTree[] | null>(null)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    if (!userId) return
    Promise.all([loadCourses(), loadProgress(userId)])
      .then(([c, p]) => { setCourses(c); setDone(p) })
      .catch(setError)
  }, [userId])

  const toggle = useCallback(async (lessonId: string, value: boolean) => {
    if (!userId || acceso === 'demo') return // en la vista previa no se guarda avance
    setDone((prev) => { const n = new Set(prev); if (value) n.add(lessonId); else n.delete(lessonId); return n })
    try { await setLessonDone(userId, lessonId, value) } catch (e) { setError(e) }
  }, [userId, acceso])

  return { courses, done, error, toggle }
}
