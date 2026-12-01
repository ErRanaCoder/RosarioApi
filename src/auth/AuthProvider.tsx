import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Acceso, Profile } from '../lib/types'

type AuthState = {
  session: Session | null
  profile: Profile | null
  loading: boolean
  profileError: string | null
  acceso: Acceso | null // completo, demo (vista previa) o ninguno
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [acceso, setAcceso] = useState<Acceso | null>(null)

  const turno = useRef(0)
  const fetchProfile = useCallback(async (s: Session | null) => {
    const mio = ++turno.current // si llega una respuesta vieja después de una nueva, se ignora
    if (!s) {
      setProfile(null)
      setProfileError(null)
      setAcceso(null)
      return
    }
    let { data, error } = await supabase.from('profiles').select('*').eq('id', s.user.id).maybeSingle()
    // Si la cuenta se creó antes que la base de datos, se crea su perfil en ese momento
    if (!error && !data) {
      const r = await supabase.rpc('ensure_profile')
      if (r.error) error = r.error
      else ({ data, error } = await supabase.from('profiles').select('*').eq('id', s.user.id).maybeSingle())
    }
    // Nivel de acceso calculado en la base de datos (incluye claves de vista previa y vencimientos)
    let nivel: Acceso | null = null
    if (data) {
      const r = await supabase.rpc('mi_acceso')
      const p = data as Profile
      nivel = !r.error && r.data ? (r.data as Acceso) : (p.has_access || p.role === 'admin' ? 'completo' : 'ninguno')
    }
    if (mio !== turno.current) return
    setAcceso(nivel)
    if (error) console.error('Error al cargar el perfil', error)
    setProfileError(error ? `${error.message}${'code' in error && error.code ? ` (${error.code})` : ''}` : data ? null : 'No se encontró el perfil de esta cuenta.')
    setProfile((data as Profile) ?? null)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await fetchProfile(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      // Se difiere para no bloquear el callback de Supabase
      setTimeout(() => fetchProfile(s), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [fetchProfile])

  const value: AuthState = {
    session,
    profile,
    loading,
    profileError,
    acceso,
    refreshProfile: async () => { const { data } = await supabase.auth.getSession(); await fetchProfile(data.session) },
    signOut: async () => {
      await supabase.auth.signOut()
      setProfile(null)
      setProfileError(null)
      setAcceso(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}

export const useEsDemo = () => useAuth().acceso === 'demo'
export const esConClave = (s: Session | null) => Boolean(s?.user.is_anonymous)
export const isAdmin = (p: Profile | null) => p?.role === 'admin'
export const canSeeContent = (p: Profile | null) => Boolean(p && (p.has_access || p.role === 'admin'))
