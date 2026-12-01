import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Cargando, ErrorBox } from '../../components/Layout'
import { supabase } from '../../lib/supabase'
import type { AccessKey } from '../../lib/types'
import { useDialogos } from '../../components/Dialogos'

export default function Claves() {
  const [claves, setClaves] = useState<AccessKey[] | null>(null)
  const [usos, setUsos] = useState<Record<string, number>>({})
  const [nueva, setNueva] = useState('')
  const [nota, setNota] = useState('')
  const [error, setError] = useState<unknown>(null)
  const dlg = useDialogos()

  const cargar = useCallback(async () => {
    const [k, p] = await Promise.all([
      supabase.from('access_keys').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('key_id'),
    ])
    if (k.error) { setError(k.error); return }
    setClaves(k.data as AccessKey[])
    const c: Record<string, number> = {}
    for (const r of p.data ?? []) if (r.key_id) c[r.key_id as string] = (c[r.key_id as string] ?? 0) + 1
    setUsos(c)
  }, [])
  useEffect(() => { cargar() }, [cargar])

  const mensajeError = (m: string) => /duplicate|unique/i.test(m) ? 'Ya existe una clave igual. Escribe otra.' : m

  async function crear(e: FormEvent) {
    e.preventDefault()
    const clave = nueva.trim()
    if (!clave) return
    const { error } = await supabase.from('access_keys').insert({ clave, nota: nota.trim() || null })
    if (error) { await dlg.aviso({ titulo: 'No se pudo crear la clave', mensaje: mensajeError(error.message), tono: 'error' }); return }
    dlg.notificar(`Clave "${clave}" creada y activa`)
    setNueva(''); setNota('')
    cargar()
  }

  async function cambiar(k: AccessKey) {
    const texto = await dlg.pedir({
      titulo: 'Cambiar la clave',
      mensaje: <>La clave actual es <b>{k.clave}</b>. Quienes ya entraron con ella <b>siguen dentro</b>; las nuevas alumnas tendrán que usar la clave nueva. Si quieres sacar a todas, usa "Dar de baja".</>,
      etiqueta: 'Clave nueva',
      placeholder: 'Por ejemplo: ROSARIOS-ENERO',
      textoAceptar: 'Guardar clave nueva',
    })
    if (!texto?.trim()) return
    const { error } = await supabase.from('access_keys').update({ clave: texto.trim() }).eq('id', k.id)
    if (error) { await dlg.aviso({ titulo: 'No se pudo cambiar', mensaje: mensajeError(error.message), tono: 'error' }); return }
    dlg.notificar(`La clave ahora es "${texto.trim()}"`)
    cargar()
  }

  async function alternar(k: AccessKey) {
    if (k.activa) {
      const ok = await dlg.confirmar({
        titulo: 'Dar de baja la clave',
        mensaje: <>Nadie podrá entrar con <b>{k.clave}</b>, y las {usos[k.id] ?? 0} alumna(s) que entraron con ella <b>perderán el acceso</b> hasta que les des una clave activa. Puedes reactivarla cuando quieras.</>,
        textoAceptar: 'Dar de baja',
        peligro: true,
      })
      if (!ok) return
    }
    const { error } = await supabase.from('access_keys').update({ activa: !k.activa }).eq('id', k.id)
    if (error) { setError(error); return }
    dlg.notificar(k.activa ? `Clave "${k.clave}" dada de baja` : `Clave "${k.clave}" activa de nuevo`)
    cargar()
  }

  async function borrar(k: AccessKey) {
    const ok = await dlg.confirmar({
      titulo: 'Eliminar la clave',
      mensaje: <>Se eliminará <b>{k.clave}</b> y las alumnas que entraron con ella perderán el acceso. Su avance se conserva. <b>No se puede deshacer.</b></>,
      textoAceptar: 'Sí, eliminar',
      peligro: true,
    })
    if (!ok) return
    const { error } = await supabase.from('access_keys').delete().eq('id', k.id)
    if (error) { setError(error); return }
    dlg.notificar(`Clave "${k.clave}" eliminada`)
    cargar()
  }

  async function copiar(k: AccessKey) {
    try { await navigator.clipboard.writeText(k.clave); dlg.notificar('Clave copiada') } catch { dlg.notificar('No se pudo copiar', 'error') }
  }

  if (error) return <ErrorBox error={error} />
  if (!claves) return <Cargando />
  return (
    <div className="space-y-6">
      <form onSubmit={crear} className="tarjeta p-6">
        <p className="font-titulo text-2xl font-semibold">Crear clave de acceso</p>
        <p className="mt-1 text-sm text-suave">Las alumnas entran escribiendo su nombre y esta clave. Envíasela por WhatsApp cuando confirmes su pago.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input className="campo tracking-wide" placeholder="Clave, por ejemplo: ROSARIOS2026" value={nueva} onChange={(e) => setNueva(e.target.value)} autoCapitalize="characters" required />
          <input className="campo" placeholder="Nota (opcional), por ejemplo: Grupo diciembre" value={nota} onChange={(e) => setNota(e.target.value)} />
          <button className="btn-primario">+ Crear clave</button>
        </div>
        <p className="mt-2 text-xs text-suave">No importa si la escriben con mayúsculas o minúsculas.</p>
      </form>

      {claves.length === 0 && <p className="tarjeta p-6 text-suave">Todavía no hay claves. Crea la primera para que tus alumnas puedan entrar.</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {claves.map((k) => (
          <div key={k.id} className={`tarjeta p-5 ${k.activa ? '' : 'opacity-70'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-2xl font-semibold tracking-wider break-all">{k.clave}</p>
                {k.nota && <p className="text-sm text-suave">{k.nota}</p>}
              </div>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${k.activa ? 'bg-green-100 text-green-800' : 'bg-linea text-suave'}`}>{k.activa ? '● Activa' : 'Dada de baja'}</span>
            </div>
            <p className="mt-2 text-sm text-suave">{usos[k.id] ?? 0} alumna(s) entraron con esta clave</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-secundario px-3 py-1.5 text-xs" onClick={() => copiar(k)}>Copiar</button>
              <button className="btn-secundario px-3 py-1.5 text-xs" onClick={() => cambiar(k)}>Cambiar clave</button>
              <button className="btn-secundario px-3 py-1.5 text-xs" onClick={() => alternar(k)}>{k.activa ? 'Dar de baja' : 'Activar de nuevo'}</button>
              <button className="px-3 py-1.5 text-xs text-suave hover:text-red-700 hover:underline" onClick={() => borrar(k)}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
