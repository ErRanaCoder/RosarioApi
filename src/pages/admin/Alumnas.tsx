import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { ErrorBox, Cargando } from '../../components/Layout'
import { supabase } from '../../lib/supabase'
import type { AllowedEmail, Profile } from '../../lib/types'
import { useDialogos } from '../../components/Dialogos'

export default function Alumnas() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [allowed, setAllowed] = useState<AllowedEmail[]>([])
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [totalLessons, setTotalLessons] = useState(0)
  const [correos, setCorreos] = useState('')
  const [buscar, setBuscar] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [aviso, setAviso] = useState('')
  const dlg = useDialogos()

  const cargar = useCallback(async () => {
    const [p, a, lp, l] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('allowed_emails').select('*').order('created_at', { ascending: false }),
      supabase.from('lesson_progress').select('user_id'),
      supabase.from('lessons').select('id'),
    ])
    const err = p.error ?? a.error ?? lp.error ?? l.error
    if (err) { setError(err); return }
    setProfiles(p.data as Profile[])
    setAllowed(a.data as AllowedEmail[])
    const counts: Record<string, number> = {}
    for (const r of lp.data ?? []) counts[r.user_id as string] = (counts[r.user_id as string] ?? 0) + 1
    setProgress(counts)
    setTotalLessons(l.data?.length ?? 0)
  }, [])

  useEffect(() => { cargar() }, [cargar])

  async function agregar(e: FormEvent) {
    e.preventDefault()
    const lista = [...new Set(correos.split(/[\s,;]+/).map((c) => c.trim().toLowerCase()).filter((c) => c.includes('@')))]
    if (!lista.length) return
    const { error } = await supabase.from('allowed_emails').upsert(lista.map((email) => ({ email })))
    if (error) { setError(error); return }
    setAviso(`Acceso activado para ${lista.length} correo(s). Si ya tenían cuenta, entran de inmediato; si no, al registrarse con ese correo.`)
    dlg.notificar(`Acceso activado para ${lista.length} correo(s)`)
    setCorreos('')
    cargar()
  }

  async function quitar(email: string) {
    const ok = await dlg.confirmar({ titulo: 'Quitar acceso', mensaje: <>¿Quitar el acceso al curso a <b>{email}</b>? Su cuenta y su avance se conservan; puedes volver a activarla cuando quieras.</>, textoAceptar: 'Quitar acceso', peligro: true })
    if (!ok) return
    const { error } = await supabase.from('allowed_emails').delete().eq('email', email)
    if (error) setError(error)
    cargar()
  }

  async function nuevaContrasena(p: Profile) {
    const pw = await dlg.pedir({
      titulo: 'Poner contraseña nueva',
      mensaje: <>Escribe la contraseña nueva para <b>{p.email}</b>. Después envíasela por WhatsApp para que pueda entrar.</>,
      etiqueta: 'Contraseña nueva',
      placeholder: 'Mínimo 6 caracteres',
      contrasena: true,
      minimo: 6,
      textoAceptar: 'Guardar contraseña',
    })
    if (!pw) return
    const { data, error } = await supabase.rpc('admin_set_password', { target_email: p.email, new_password: pw })
    if (error) { await dlg.aviso({ titulo: 'No se pudo cambiar la contraseña', mensaje: error.message, tono: 'error' }); return }
    if (data) await dlg.aviso({ titulo: 'Contraseña actualizada', mensaje: <><b>{p.email}</b> ya puede entrar con la contraseña nueva. Recuerda enviársela por WhatsApp.</>, tono: 'exito' })
    else await dlg.aviso({ titulo: 'Cuenta no encontrada', mensaje: `No se encontró la cuenta ${p.email}.`, tono: 'error' })
  }

  async function eliminar(p: Profile) {
    const ok = await dlg.confirmar({
      titulo: 'Eliminar cuenta',
      mensaje: <>Se eliminará la cuenta <b>{p.email}</b> junto con su acceso y su avance. <b>Esta acción no se puede deshacer.</b></>,
      textoAceptar: 'Sí, eliminar',
      peligro: true,
    })
    if (!ok) return
    const { data, error } = await supabase.rpc('admin_delete_user', { target_email: p.email })
    if (error) { await dlg.aviso({ titulo: 'No se pudo eliminar', mensaje: error.message, tono: 'error' }); return }
    dlg.notificar(data ? `Se eliminó la cuenta ${p.email}` : `No se encontró la cuenta ${p.email}`, data ? 'exito' : 'error')
    cargar()
  }

  async function cambiarAcceso(p: Profile) {
    if (p.has_access) return quitar(p.email)
    const { error } = await supabase.from('allowed_emails').upsert({ email: p.email.toLowerCase() })
    if (error) setError(error)
    cargar()
  }

  const conCuenta = useMemo(() => new Set((profiles ?? []).map((p) => p.email.toLowerCase())), [profiles])
  const pendientes = allowed.filter((a) => !conCuenta.has(a.email))
  const filtradas = (profiles ?? []).filter((p) => !buscar || `${p.email} ${p.full_name ?? ''}`.toLowerCase().includes(buscar.toLowerCase()))

  if (error) return <ErrorBox error={error} />
  if (!profiles) return <Cargando />
  return (
    <div className="space-y-8">
      <form onSubmit={agregar} className="tarjeta p-6">
        <p className="font-titulo text-2xl font-semibold">Activar acceso</p>
        <p className="mt-1 text-sm text-suave">Pega el correo de la clienta que ya pagó (o varios, uno por línea).</p>
        <textarea className="campo mt-4 min-h-20" placeholder="clienta@gmail.com" value={correos} onChange={(e) => setCorreos(e.target.value)} />
        <button className="btn-primario mt-3">Dar acceso</button>
        {aviso && <p className="mt-3 text-sm text-marca">{aviso}</p>}
      </form>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="tarjeta p-5"><p className="text-3xl font-semibold">{profiles.length}</p><p className="text-sm text-suave">Cuentas creadas</p></div>
        <div className="tarjeta p-5"><p className="text-3xl font-semibold">{profiles.filter((p) => p.has_access).length}</p><p className="text-sm text-suave">Con acceso</p></div>
        <div className="tarjeta p-5"><p className="text-3xl font-semibold">{pendientes.length}</p><p className="text-sm text-suave">Pagaron y aún no se registran</p></div>
      </div>

      <div className="tarjeta overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="font-titulo text-2xl font-semibold">Alumnas</p>
          <input className="campo max-w-xs" placeholder="Buscar por nombre o correo" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-crema text-left text-suave">
              <tr><th className="px-5 py-2">Nombre</th><th className="px-5 py-2">Correo</th><th className="px-5 py-2">Avance</th><th className="px-5 py-2">Acceso</th><th className="px-5 py-2">Contraseña</th><th className="px-5 py-2"></th></tr>
            </thead>
            <tbody>
              {filtradas.map((p) => (
                <tr key={p.id} className="border-t border-linea">
                  <td className="px-5 py-3">{p.full_name || '—'}{p.role === 'admin' && <span className="chip ml-2">admin</span>}</td>
                  <td className="px-5 py-3">{p.email}</td>
                  <td className="px-5 py-3">{totalLessons ? Math.round(((progress[p.id] ?? 0) / totalLessons) * 100) : 0}%</td>
                  <td className="px-5 py-3">
                    {p.role === 'admin' ? '—' : (
                      <button onClick={() => cambiarAcceso(p)} className={`rounded-full px-3 py-1 text-xs font-semibold ${p.has_access ? 'bg-marca-claro text-marca' : 'bg-linea text-suave'}`}>
                        {p.has_access ? '✓ Activo · quitar' : 'Sin acceso · activar'}
                      </button>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => nuevaContrasena(p)} className="text-xs font-semibold text-marca hover:underline">Poner nueva</button>
                  </td>
                  <td className="px-5 py-3">
                    {p.role !== 'admin' && <button onClick={() => eliminar(p)} className="text-xs text-suave hover:text-red-700 hover:underline">Eliminar</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pendientes.length > 0 && (
        <div className="tarjeta p-5">
          <p className="font-titulo text-2xl font-semibold">Pagaron, falta que se registren</p>
          <ul className="mt-3 space-y-2 text-sm">
            {pendientes.map((a) => (
              <li key={a.email} className="flex items-center justify-between gap-3">
                <span>{a.email}</span>
                <button className="text-xs text-suave hover:text-red-700" onClick={() => quitar(a.email)}>Quitar</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
