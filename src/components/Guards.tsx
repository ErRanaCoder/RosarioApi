import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { canSeeContent, isAdmin, useAuth } from '../auth/AuthProvider'
import { Cargando, Logo } from './Layout'
import SinAcceso from '../pages/SinAcceso'

export function RequireAccess() {
  const { session, profile, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <Cargando />
  if (!session) return <Navigate to="/entrar" state={{ from: loc.pathname }} replace />
  if (!profile) return <Cargando />
  // "Mi perfil" se puede ver siempre; el contenido solo con acceso
  if (!canSeeContent(profile) && loc.pathname !== '/app/perfil') return (
      <>
        <header className="border-b border-linea bg-crema"><div className="mx-auto max-w-6xl px-4 py-3"><Logo /></div></header>
        <main className="px-4"><SinAcceso /></main>
      </>
    )
  return <Outlet />
}

export function RequireAdmin() {
  const { profile, loading } = useAuth()
  if (loading || !profile) return <Cargando />
  if (!isAdmin(profile)) return <Navigate to="/app" replace />
  return <Outlet />
}
