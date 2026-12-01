import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBox, Cargando } from '../../components/Layout'
import { supabase } from '../../lib/supabase'
import type { AccessKey, Profile } from '../../lib/types'
import { useDialogos } from '../../components/Dialogos'

export default function Alumnas() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [claves, setClaves] = useState<AccessKey[]>([])
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [totalLessons, setTotalLessons] = useState(0)
  const [buscar, setBuscar] = useState('')
  const [error, setError] = useState<unknown>(null)
  const dlg = useDialogos()

  const cargar = useCallback(async () => {
    const [p, k, lp, l] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('access_keys').select('*'),
      supabase.from('lesson_progress').select('user_id'),
      supabase.from('lessons').select('id'),
    ])
    const err = p.error ?? lp.error ?? l.error
    if (err) { setError(err); return }
    setProfiles(p.data as Profile[])
    setClaves((k.data as AccessKey[]) ?? [])
    const counts: Record<string, number> = {}
    for (const r of lp.data ?? []) counts[r.user_id as string] = (counts[r.user_id as string] ?? 0) + 1
    setProgress(counts)
    setTotalLessons(l.data?.length ?? 0)
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const claveDe = useMemo(() => new Map(claves.map((k) => [k.id, k])), [claves])

  async function cambiarAcceso(p: Profile) {
    if (p.has_access) {
      const ok = await dlg.confirmar({ titulo: 'Quitar acceso', mensaje: <>¿Quitar el acceso a <b>{p.full_name || 'esta alumna'}</b>? Su avance se conserva y puede volver a entrar si le das una clave activa.</>, textoAceptar: 'Quitar acceso', peligro: true })
      if (!ok) return
    }
    const { error } = await supabase.from('profiles').update(p.has_access ? { has_access: false } : { has_access: true, demo: false }).eq('id', p.id)
    if (error) { setError(error); return }
    dlg.notificar(p.has_access ? 'Acceso quitado' : 'Acceso activado')
    cargar()
  }

  async function eliminar(p: Profile) {
    const ok = await dlg.confirmar({
      titulo: 'Eliminar alumna',
      mensaje: <>Se eliminará a <b>{p.full_name || p.email || 'esta alumna'}</b> junto con su avance. <b>Esta acción no se puede deshacer.</b></>,
      textoAceptar: 'Sí, eliminar',
      peligro: true,
    })
    if (!ok) return
    const { error } = await supabase.rpc('admin_delete_user_id', { target: p.id })
    if (error) { await dlg.aviso({ titulo: 'No se pudo eliminar', mensaje: error.message, tono: 'error' }); return }
    dlg.notificar('Alumna eliminada')
    cargar()
  }

  const alumnas = (profiles ?? []).filter((p) => p.role !== 'admin')
  const filtradas = alumnas.filter((p) => !buscar || `${p.full_name ?? ''} ${p.email}`.toLowerCase().includes(buscar.toLowerCase()))
  const claveActivas = claves.filter((k) => k.activa).length

  if (error) return <ErrorBox error={error} />
  if (!profiles) return <Cargando />
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="tarjeta p-5"><p className="text-3xl font-semibold">{alumnas.length}</p><p className="text-sm text-suave">Alumnas que han entrado</p></div>
        <div className="tarjeta p-5"><p className="text-3xl font-semibold">{alumnas.filter((p) => p.has_access).length}</p><p className="text-sm text-suave">Con acceso activo</p></div>
        <Link to="/admin/claves" className="tarjeta p-5 transition hover:border-oro"><p className="text-3xl font-semibold">{claveActivas}</p><p className="text-sm text-suave">Claves activas · administrar →</p></Link>
      </div>

      <div className="tarjeta overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="font-titulo text-2xl font-semibold">Alumnas</p>
          <input className="campo max-w-xs" placeholder="Buscar por nombre" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </div>
        {filtradas.length === 0 ? (
          <p className="border-t border-linea p-5 text-sm text-suave">Aún no ha entrado ninguna alumna. Cuando alguien entre con su nombre y una clave, aparecerá aquí.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-crema text-left text-suave">
                <tr><th className="px-5 py-2">Nombre</th><th className="px-5 py-2">Entró con</th><th className="px-5 py-2">Avance</th><th className="px-5 py-2">Acceso</th><th className="px-5 py-2"></th></tr>
              </thead>
              <tbody>
                {filtradas.map((p) => (
                  <tr key={p.id} className="border-t border-linea">
                    <td className="px-5 py-3">{p.full_name || '—'}{p.demo && !p.has_access && <span className="ml-2 rounded-full bg-noche px-2 py-0.5 text-[11px] font-semibold text-dorado">Vista previa</span>}</td>
                    <td className="px-5 py-3 text-suave">{p.key_id ? <span className="font-mono">{claveDe.get(p.key_id)?.clave ?? 'clave eliminada'}</span> : p.email || '—'}</td>
                    <td className="px-5 py-3">{totalLessons ? Math.round(((progress[p.id] ?? 0) / totalLessons) * 100) : 0}%</td>
                    <td className="px-5 py-3">
                      <button onClick={() => cambiarAcceso(p)} className={`rounded-full px-3 py-1 text-xs font-semibold ${p.has_access ? 'bg-marca-claro text-marca' : 'bg-linea text-suave'}`}>
                        {p.has_access ? '✓ Activo · quitar' : p.demo ? 'Vista previa · dar curso completo' : 'Sin acceso · activar'}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => eliminar(p)} className="text-xs text-suave hover:text-red-700 hover:underline">Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
