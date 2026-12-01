import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { to: '/admin', label: 'Alumnas', end: true },
  { to: '/admin/claves', label: 'Claves de acceso' },
  { to: '/admin/clases', label: 'Cursos y clases' },
  { to: '/admin/pdfs', label: 'PDFs' },
  { to: '/admin/retos', label: 'Retos' },
  { to: '/admin/certificado', label: 'Certificado' },
  { to: '/admin/mensajes', label: 'Mensajes' },
]

export default function Admin() {
  return (
    <div>
      <h1 className="text-4xl font-semibold">Panel de administración</h1>
      <nav className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `shrink-0 rounded-full px-4 py-2 text-sm ${isActive ? 'bg-marca text-white' : 'border border-linea bg-papel text-suave'}`}>
            {t.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-6"><Outlet /></div>
    </div>
  )
}
