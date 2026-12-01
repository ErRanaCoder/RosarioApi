import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Cargando, ErrorBox } from '../../components/Layout'
import { supabase } from '../../lib/supabase'
import { useDialogos } from '../../components/Dialogos'

export type Campo = {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'number' | 'select' | 'url'
  options?: { value: string; label: string }[]
  required?: boolean
  placeholder?: string
}

type Row = Record<string, unknown> & { id: string; position: number }

// Editor genérico: lista, agrega, edita, reordena y borra filas de una tabla
export default function TablaEditor({
  tabla, titulo, campos, filtro, defaults, resumen, onChange, extraAntesDeGuardar, prellenar,
}: {
  tabla: string
  titulo: string
  campos: Campo[]
  filtro?: { campo: string; valor: string }
  defaults?: Record<string, unknown>
  resumen: (r: Row) => ReactNode
  onChange?: () => void
  extraAntesDeGuardar?: (valores: Record<string, unknown>, esNuevo: boolean) => Promise<Record<string, unknown> | null>
  prellenar?: () => Record<string, unknown>
}) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [editando, setEditando] = useState<Row | 'nuevo' | null>(null)
  const [valores, setValores] = useState<Record<string, unknown>>({})
  const [error, setError] = useState<unknown>(null)
  const [guardando, setGuardando] = useState(false)
  const dlg = useDialogos()

  const cargar = useCallback(async () => {
    let q = supabase.from(tabla).select('*').order('position')
    if (filtro) q = q.eq(filtro.campo, filtro.valor)
    const { data, error } = await q
    if (error) setError(error)
    else setRows(data as Row[])
  }, [tabla, filtro?.campo, filtro?.valor]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { cargar() }, [cargar])

  function abrir(r: Row | 'nuevo') {
    setEditando(r)
    setValores(r === 'nuevo' ? { ...defaults, ...prellenar?.() } : { ...r })
  }

  async function guardar(e: FormEvent) {
    e.preventDefault()
    setGuardando(true)
    try {
      const esNuevo = editando === 'nuevo'
      let datos: Record<string, unknown> | null = Object.fromEntries(campos.map((c) => [c.name, c.type === 'number' ? Number(valores[c.name] ?? 0) : (valores[c.name] ?? null)]))
      if (extraAntesDeGuardar) datos = await extraAntesDeGuardar(datos, esNuevo)
      if (!datos) return
      if (filtro) datos[filtro.campo] = filtro.valor
      if (esNuevo) {
        datos.position = (rows?.at(-1)?.position ?? 0) + 1
        const { error } = await supabase.from(tabla).insert(datos)
        if (error) throw error
      } else {
        const { error } = await supabase.from(tabla).update(datos).eq('id', (editando as Row).id)
        if (error) throw error
      }
      setEditando(null)
      await cargar()
      onChange?.()
      dlg.notificar(esNuevo ? 'Agregado correctamente' : 'Cambios guardados')
    } catch (err) {
      setError(err)
    } finally {
      setGuardando(false)
    }
  }

  async function borrar(r: Row) {
    const ok = await dlg.confirmar({ titulo: 'Borrar', mensaje: <>¿Seguro que quieres borrar <b>{String(r.title ?? 'este elemento')}</b>? Esta acción no se puede deshacer.</>, textoAceptar: 'Sí, borrar', peligro: true })
    if (!ok) return
    const { error } = await supabase.from(tabla).delete().eq('id', r.id)
    if (error) setError(error)
    else dlg.notificar('Borrado correctamente')
    await cargar()
    onChange?.()
  }

  async function mover(i: number, dir: -1 | 1) {
    if (!rows) return
    const a = rows[i], b = rows[i + dir]
    if (!b) return
    await Promise.all([
      supabase.from(tabla).update({ position: b.position }).eq('id', a.id),
      supabase.from(tabla).update({ position: a.position }).eq('id', b.id),
    ])
    await cargar()
    onChange?.()
  }

  if (error) return <div className="space-y-2"><ErrorBox error={error} /><button className="btn-secundario" onClick={() => { setError(null); cargar() }}>Reintentar</button></div>
  if (!rows) return <Cargando />

  return (
    <div className="tarjeta p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-titulo text-xl font-semibold">{titulo} ({rows.length})</p>
        <button className="btn-primario px-4 py-1.5" onClick={() => abrir('nuevo')}>+ Agregar</button>
      </div>
      <ul className="mt-4 divide-y divide-linea">
        {rows.map((r, i) => (
          <li key={r.id} className="flex items-center gap-3 py-2.5 text-sm">
            <div className="flex flex-col text-xs text-suave">
              <button disabled={i === 0} onClick={() => mover(i, -1)} className="disabled:opacity-30" aria-label="Subir">▲</button>
              <button disabled={i === rows.length - 1} onClick={() => mover(i, 1)} className="disabled:opacity-30" aria-label="Bajar">▼</button>
            </div>
            <div className="min-w-0 flex-1">{resumen(r)}</div>
            <button className="text-marca hover:underline" onClick={() => abrir(r)}>Editar</button>
            <button className="text-suave hover:text-red-700" onClick={() => borrar(r)}>Borrar</button>
          </li>
        ))}
      </ul>

      {editando && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => setEditando(null)}>
          <form onSubmit={guardar} onClick={(e) => e.stopPropagation()} className="tarjeta max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto p-6">
            <p className="font-titulo text-2xl font-semibold">{editando === 'nuevo' ? 'Agregar' : 'Editar'}</p>
            {campos.map((c) => (
              <div key={c.name}>
                <label className="etiqueta" htmlFor={c.name}>{c.label}</label>
                {c.type === 'textarea' ? (
                  <textarea id={c.name} className="campo min-h-24" required={c.required} placeholder={c.placeholder} value={String(valores[c.name] ?? '')} onChange={(e) => setValores({ ...valores, [c.name]: e.target.value })} />
                ) : c.type === 'select' ? (
                  <select id={c.name} className="campo" required={c.required} value={String(valores[c.name] ?? '')} onChange={(e) => setValores({ ...valores, [c.name]: e.target.value })}>
                    <option value="" disabled>Elige…</option>
                    {c.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input id={c.name} className="campo" type={c.type ?? 'text'} required={c.required} placeholder={c.placeholder} value={String(valores[c.name] ?? '')} onChange={(e) => setValores({ ...valores, [c.name]: e.target.value })} />
                )}
              </div>
            ))}
            <div className="flex gap-3">
              <button className="btn-primario flex-1" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
              <button type="button" className="btn-secundario" onClick={() => setEditando(null)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
