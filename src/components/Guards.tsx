import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { canSeeContent, isAdmin, useAuth } from '../auth/AuthProvider'
import { Cargando, Logo } from './Layout'
import SinAcceso from '../pages/SinAcceso'

function ErrorPerfil() {
  const { profileError, refreshProfile, signOut } = useAuth()
  return (
    <main className="mx-auto max-w-md px-4 py-14">
      <div className="tarjeta p-8 text-center">
        <h1 className="text-3xl font-semibold">No pudimos cargar tu cuenta</h1>
        <p className="mt-3 text-sm text-suave">Intenta de nuevo en un momento. Si sigue pasando, envíanos este mensaje:</p>
        <p className="mt-3 rounded-lg bg-crema p-3 font-mono text-xs break-words">{profileError}</p>
        <div className="mt-6 flex flex-col gap-3">
          <button className="btn-primario" onClick={refreshProfile}>Reintentar</button>
          <button className="btn-secundario" onClick={signOut}>Cerrar sesión</button>
        </div>
      </div>
    </main>
  )
}

export function RequireAccess() {
  const { session, profile, loading, profileError, acceso } = useAuth()
  const loc = useLocation()
  if (loading) return <Cargando />
  if (!session) return <Navigate to="/entrar" state={{ from: loc.pathname }} replace />
  if (!profile) return profileError ? <ErrorPerfil /> : <Cargando />
  // "Mi perfil" se puede ver siempre; el contenido solo con acceso
  const puede = acceso ? acceso !== 'ninguno' : canSeeContent(profile)
  if (!puede && loc.pathname !== '/app/perfil') return (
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
