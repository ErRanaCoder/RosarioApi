import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BRAND, CONTACTO, REDES, whatsappLink } from '../config'
import { isAdmin, useAuth } from '../auth/AuthProvider'
import { useSalir } from './Salir'
import { AvisoVistaPrevia, TemporizadorVistaPrevia } from './VistaPrevia'

// Íconos del menú (trazos sencillos)
const ICONOS: Record<string, string> = {
  inicio: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  clases: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M10 8.5v7l5.5-3.5z',
  guias: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-4.3-4.3',
  calculadora: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M8 6h8v3H8z M8 13h.01 M12 13h.01 M16 13h.01 M8 17h.01 M12 17h.01 M16 17h.01',
  tienda: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z M3 6h18 M16 10a4 4 0 0 1-8 0',
  retos: 'M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M17 5h3v2a3 3 0 0 1-3 3 M7 5H4v2a3 3 0 0 0 3 3',
  mas: 'M4 7h16 M4 12h16 M4 17h16',
  admin: 'M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6',
}
export function Icono({ n }: { n: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONOS[n]} />
    </svg>
  )
}

const navApp = [
  { to: '/app', label: 'Inicio', corto: 'Inicio', icon: 'inicio', end: true },
  { to: '/app/clases', label: 'Clases', corto: 'Clases', icon: 'clases' },
  { to: '/app/guias', label: 'Guías', corto: 'Guías', icon: 'guias' },
  { to: '/app/retos', label: 'Retos', corto: 'Retos', icon: 'retos' },
  { to: '/app/buscar', label: 'Buscar', corto: 'Buscar', icon: 'buscar' },
  { to: '/app/calculadora', label: 'Calculadora', corto: 'Calcular', icon: 'calculadora' },
  { to: '/app/tienda', label: 'Tienda', corto: 'Tienda', icon: 'tienda' },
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
    <footer className={`mt-16 border-t border-linea bg-papel ${conMenu ? 'pb-20 lg:pb-0' : ''}`}>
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
  const items = isAdmin(profile) ? [...navApp, { to: '/admin', label: 'Admin', corto: 'Admin', icon: 'admin' }] : navApp
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-linea bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-1 text-sm lg:flex">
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
      <AvisoVistaPrevia />
      <TemporizadorVistaPrevia />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer conMenu />
      {/* Menú inferior tipo app en el celular */}
      <MenuCelular items={items} />
    </div>
  )
}

// Menú inferior del celular: 4 accesos principales + "Más" con el resto
function MenuCelular({ items }: { items: { to: string; label: string; corto: string; icon: string; end?: boolean }[] }) {
  const [abierto, setAbierto] = useState(false)
  const loc = useLocation()
  useEffect(() => { setAbierto(false) }, [loc.pathname])
  const principales = items.slice(0, 4)
  const resto = items.slice(4)
  const enResto = resto.some((i) => loc.pathname.startsWith(i.to))
  const clase = (activo: boolean) => `flex flex-col items-center gap-0.5 py-2 text-[11px] ${activo ? 'font-semibold text-marca' : 'text-suave'}`
  return (
    <>
      {abierto && <button className="fixed inset-0 z-30 bg-noche/30 lg:hidden" aria-label="Cerrar menú" onClick={() => setAbierto(false)} />}
      <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
        {abierto && (
          <div className="mx-3 mb-2 grid grid-cols-3 gap-2 rounded-2xl border border-linea bg-papel p-3 shadow-[0_-8px_30px_rgba(29,31,54,0.15)]">
            {resto.map((i) => (
              <NavLink key={i.to} to={i.to} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-xl py-3 text-xs ${isActive ? 'bg-oro-claro font-semibold text-marca' : 'text-suave'}`}>
                <Icono n={i.icon} />
                {i.label}
              </NavLink>
            ))}
          </div>
        )}
        <nav className="grid grid-cols-5 border-t border-linea bg-papel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          {principales.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => clase(isActive)}>
              <Icono n={i.icon} />
              {i.corto}
            </NavLink>
          ))}
          <button className={clase(abierto || enResto)} onClick={() => setAbierto((a) => !a)} aria-expanded={abierto}>
            <Icono n="mas" />
            Más
          </button>
        </nav>
      </div>
    </>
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
