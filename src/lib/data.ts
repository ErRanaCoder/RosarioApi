import { supabase } from './supabase'
import type { Challenge, Course, Lesson, Module, Resource } from './types'

export type CourseTree = Course & { modules: (Module & { lessons: Lesson[] })[] }

const byPos = <T extends { position: number }>(a: T, b: T) => a.position - b.position

export async function loadCourses(): Promise<CourseTree[]> {
  const [c, m, l] = await Promise.all([
    supabase.from('courses').select('*'),
    supabase.from('modules').select('*'),
    supabase.from('lessons').select('*'),
  ])
  const err = c.error ?? m.error ?? l.error
  if (err) throw err
  const lessons = (l.data as Lesson[]).sort(byPos)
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

export async function pdfUrl(path: string, download = false) {
  const { data, error } = await supabase.storage
    .from('pdfs')
    .createSignedUrl(path, 60 * 60, download ? { download: true } : undefined)
  if (error) throw error
  return data.signedUrl
}
