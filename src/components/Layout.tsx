import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BRAND, CONTACTO, REDES, whatsappLink } from '../config'
import { isAdmin, useAuth } from '../auth/AuthProvider'
import { useSalir } from './Salir'

const navApp = [
  { to: '/app', label: 'Inicio', icon: '⌂', end: true },
  { to: '/app/clases', label: 'Clases', icon: '▶' },
  { to: '/app/guias', label: 'Guías', icon: '❏' },
  { to: '/app/retos', label: 'Retos', icon: '✦' },
  { to: '/app/certificado', label: 'Certificado', icon: '✧' },
]

export function Logo({ a, texto }: { a?: string; texto?: string }) {
  const { session } = useAuth()
  return (
    <Link to={a ?? (session ? '/app' : '/')} className="flex items-center gap-2">
      <img src={BRAND.logo} alt="" className="h-9 w-9 rounded-full" />
      <span className="font-titulo text-xl font-semibold text-tinta">{texto ?? BRAND.nombre}</span>
    </Link>
  )
}

export function Footer({ conMenu = false }: { conMenu?: boolean }) {
  return (
    <footer className={`mt-16 border-t border-linea bg-papel ${conMenu ? 'pb-20 md:pb-0' : ''}`}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-center sm:grid-cols-3 sm:text-left">
        <div className="flex flex-col items-center sm:items-start">
          <Logo a="/" texto="Página principal" />
          <p className="mt-2 max-w-xs text-sm text-suave">{BRAND.lema}</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Contacto</p>
          <a className="mt-2 block text-suave hover:text-marca" href={whatsappLink('Hola, tengo una pregunta sobre el curso')} target="_blank" rel="noreferrer">WhatsApp</a>
          {CONTACTO.correo && <a className="block break-all text-suave hover:text-marca" href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a>}
          <Link className="block text-suave hover:text-marca" to="/contacto">Escríbenos</Link>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Síguenos</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
            {REDES.map((r) => (
              <a key={r.nombre} href={r.url} target="_blank" rel="noreferrer" className="chip hover:bg-marca hover:text-white">{r.nombre}</a>
            ))}
          </div>
        </div>
      </div>
      <p className="border-t border-linea py-5 text-center text-xs text-suave">© {new Date().getFullYear()} {BRAND.nombre}</p>
    </footer>
  )
}

export function PublicLayout() {
  const { session } = useAuth()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-linea bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="flex items-center gap-2 text-sm">
            <Link to="/contacto" className="hidden px-3 py-2 text-suave hover:text-marca sm:block">Contacto</Link>
            <Link to={session ? '/app' : '/entrar'} className="btn-primario">{session ? 'Mi curso' : 'Entrar'}</Link>
          </nav>
        </div>
      </header>
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}

export function AppLayout() {
  const { profile } = useAuth()
  const salir = useSalir()
  const navigate = useNavigate()
  const items = isAdmin(profile) ? [...navApp, { to: '/admin', label: 'Admin', icon: '⚙' }] : navApp
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-linea bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-1 text-sm md:flex">
            {items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `rounded-full px-3 py-2 ${isActive ? 'bg-marca-claro font-semibold text-marca' : 'text-suave hover:text-marca'}`}>
                {i.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2 text-sm">
            <NavLink to="/app/perfil" className="rounded-full px-3 py-2 text-suave hover:text-marca">Mi perfil</NavLink>
            <button className="hidden text-suave hover:text-marca sm:block" onClick={async () => { if (await salir()) navigate('/') }}>Salir</button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer conMenu />
      {/* Menú inferior tipo app en el celular */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid border-t border-linea bg-papel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `flex flex-col items-center py-2 text-[11px] ${isActive ? 'font-semibold text-marca' : 'text-suave'}`}>
            <span className="text-lg leading-none">{i.icon}</span>
            {i.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export function Regresar({ to = '/app', label = 'Regresar a mi curso' }: { to?: string; label?: string }) {
  return (
    <Link to={to} className="mb-4 inline-flex items-center gap-2 rounded-full border border-linea bg-papel px-4 py-2 text-sm text-suave transition hover:border-marca hover:text-marca">
      <span aria-hidden="true">←</span> {label}
    </Link>
  )
}

export function Cargando() {
  return <div className="py-20 text-center text-suave">Cargando…</div>
}

export function ErrorBox({ error }: { error: unknown }) {
  const msg = error instanceof Error ? error.message : typeof error === 'object' && error && 'message' in error ? String((error as { message: unknown }).message) : String(error)
  return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Ocurrió un error: {msg}</div>
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-linea">
      <div className="h-full rounded-full bg-marca transition-all" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  )
}
