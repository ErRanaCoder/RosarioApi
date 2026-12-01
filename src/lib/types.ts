export type Profile = {
  id: string
  email: string
  full_name: string | null
  role: 'alumna' | 'admin'
  has_access: boolean
  key_id?: string | null
  demo?: boolean
  demo_desde?: string | null
  created_at: string
}

export type AccessKey = { id: string; clave: string; nota: string | null; activa: boolean; created_at: string; tipo?: 'completa' | 'demo'; expira?: string | null; minutos?: number | null }
export type EntradaClave = { id: string; key_id: string | null; user_id: string | null; nombre: string | null; tipo: string | null; created_at: string }
export type Acceso = 'completo' | 'demo' | 'ninguno'

export type Course = { id: string; title: string; description: string | null; image_url: string | null; position: number }
export type Module = { id: string; course_id: string; title: string; position: number }
export type Level = 'Principiante' | 'Intermedio' | 'Avanzado'
export type Lesson = {
  id: string
  module_id: string
  title: string
  description: string | null
  level: Level
  youtube_url: string
  position: number
  vista_previa?: boolean
  bloqueada?: boolean // solo en vista previa: se ve el título pero no el video
}
export type Resource = { id: string; title: string; description: string | null; file_path: string; file_name: string | null; position: number }
export type Challenge = { id: string; title: string; description: string | null; image_url: string | null; position: number }
export type ContactMessage = { id: string; name: string; email: string; message: string; created_at: string }
export type AllowedEmail = { email: string; created_at: string; note: string | null }

export const LEVELS: Level[] = ['Principiante', 'Intermedio', 'Avanzado']
