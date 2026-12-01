import { supabase } from './supabase'
import type { Challenge, Course, Lesson, Module, Resource } from './types'

export type CourseTree = Course & { modules: (Module & { lessons: Lesson[] })[] }

const byPos = <T extends { position: number }>(a: T, b: T) => a.position - b.position

export async function loadCourses(): Promise<CourseTree[]> {
  const [c, m, l, t] = await Promise.all([
    supabase.from('courses').select('*'),
    supabase.from('modules').select('*'),
    supabase.from('lessons').select('*'),
    supabase.rpc('temario_lecciones'),
  ])
  const err = c.error ?? m.error ?? l.error
  if (err) throw err
  const visibles = l.data as Lesson[]
  // En la vista previa solo llegan las clases de muestra; las demás se muestran con candado
  const ids = new Set(visibles.map((x) => x.id))
  const bloqueadas = t.error || !t.data ? [] : (t.data as Lesson[])
    .filter((x) => !ids.has(x.id))
    .map((x) => ({ ...x, description: null, youtube_url: '', bloqueada: true }))
  const lessons = [...visibles, ...bloqueadas].sort(byPos)
  const modules = (m.data as Module[]).sort(byPos)
  return (c.data as Course[]).sort(byPos).map((course) => ({
    ...course,
    modules: modules
      .filter((mod) => mod.course_id === course.id)
      .map((mod) => ({ ...mod, lessons: lessons.filter((les) => les.module_id === mod.id) })),
  }))
}

export const lessonsOf = (c: CourseTree) => c.modules.flatMap((m) => m.lessons)

export async function loadProgress(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('lesson_progress').select('lesson_id').eq('user_id', userId)
  if (error) throw error
  return new Set(data.map((r) => r.lesson_id as string))
}

export async function setLessonDone(userId: string, lessonId: string, done: boolean) {
  const q = done
    ? supabase.from('lesson_progress').upsert({ user_id: userId, lesson_id: lessonId }, { onConflict: 'user_id,lesson_id', ignoreDuplicates: true })
    : supabase.from('lesson_progress').delete().eq('user_id', userId).eq('lesson_id', lessonId)
  const { error } = await q
  if (error) throw error
}

export async function loadResources(): Promise<Resource[]> {
  const { data, error } = await supabase.from('resources').select('*')
  if (error) throw error
  return (data as Resource[]).sort(byPos)
}

export async function loadChallenges(): Promise<Challenge[]> {
  const { data, error } = await supabase.from('challenges').select('*')
  if (error) throw error
  return (data as Challenge[]).sort(byPos)
}

// Nombre con el que se descarga: el nombre original del archivo, o el título si no lo hay
export const nombreDescarga = (r: Resource) => {
  const base = (r.file_name || r.title || 'documento').trim()
  return /\.pdf$/i.test(base) ? base : `${base}.pdf`
}

export async function pdfUrl(r: Resource, download = false) {
  const { data, error } = await supabase.storage
    .from('pdfs')
    .createSignedUrl(r.file_path, 60 * 60, download ? { download: nombreDescarga(r) } : undefined)
  if (error) throw error
  return data.signedUrl
}
