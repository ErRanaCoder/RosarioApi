import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Cargando, ErrorBox } from '../../components/Layout'
import { supabase } from '../../lib/supabase'
import type { AccessKey, EntradaClave } from '../../lib/types'
import { useDialogos } from '../../components/Dialogos'

export default function Claves() {
  const [claves, setClaves] = useState<AccessKey[] | null>(null)
  const [usos, setUsos] = useState<Record<string, number>>({})
  const [nueva, setNueva] = useState('')
  const [nota, setNota] = useState('')
  const [tipo, setTipo] = useState<'completa' | 'demo'>('completa')
  const [dias, setDias] = useState('7')
  const [minutos, setMinutos] = useState('15')
  const [entradas, setEntradas] = useState<EntradaClave[]>([])
  const [abierta, setAbierta] = useState<string | null>(null)
  const [lecciones, setLecciones] = useState<{ id: string; title: string; vista_previa: boolean }[]>([])
  const [error, setError] = useState<unknown>(null)
  const dlg = useDialogos()

  const cargar = useCallback(async () => {
    const [k, p, e, l] = await Promise.all([
      supabase.from('access_keys').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('key_id'),
      supabase.from('entradas_clave').select('*').order('created_at', { ascending: false }),
      supabase.from('lessons').select('id, title, vista_previa, position, modules(position)').order('position'),
    ])
    if (k.error) { setError(k.error); return }
    setClaves(k.data as AccessKey[])
    setEntradas((e.data as EntradaClave[]) ?? [])
    type L = { id: string; title: string; vista_previa: boolean; position: number; modules: { position: number } | null }
    setLecciones(((l.data as unknown as L[]) ?? []).sort((a, b) => (a.modules?.position ?? 0) - (b.modules?.position ?? 0) || a.position - b.position))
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
    const datos: Record<string, unknown> = tipo === 'demo'
      ? { clave, nota: nota.trim() || null, tipo, expira: dias ? new Date(Date.now() + Number(dias) * 86_400_000).toISOString() : null, minutos: minutos ? Number(minutos) : null }
      : { clave, nota: nota.trim() || null }
    const { error } = await supabase.from('access_keys').insert(datos)
    if (error) { await dlg.aviso({ titulo: 'No se pudo crear la clave', mensaje: mensajeError(error.message), tono: 'error' }); return }
    dlg.notificar(tipo === 'demo' ? `Clave de vista previa "${clave}" creada` : `Clave "${clave}" creada y activa`)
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
        mensaje: k.tipo === 'demo'
          ? <>Nadie podrá entrar con <b>{k.clave}</b> y quienes la están usando <b>dejan de ver la vista previa al instante</b>. Puedes reactivarla cuando quieras.</>
          : <>Nadie podrá entrar con <b>{k.clave}</b>, y las {usos[k.id] ?? 0} alumna(s) que entraron con ella <b>perderán el acceso</b> hasta que les des una clave activa. Puedes reactivarla cuando quieras.</>,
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

  async function extender(k: AccessKey) {
    const texto = await dlg.pedir({
      titulo: 'Extender la vista previa',
      mensaje: <>¿Cuántos días más debe servir <b>{k.clave}</b>, contando desde hoy?</>,
      etiqueta: 'Días',
      placeholder: '7',
      textoAceptar: 'Extender',
    })
    const n = Number(texto)
    if (!texto || !Number.isFinite(n) || n <= 0) return
    const { error } = await supabase.from('access_keys').update({ expira: new Date(Date.now() + n * 86_400_000).toISOString(), activa: true }).eq('id', k.id)
    if (error) { setError(error); return }
    dlg.notificar(`"${k.clave}" vale ${n} día(s) más`)
    cargar()
  }

  async function marcarMuestra(id: string, valor: boolean) {
    setLecciones((ls) => ls.map((l) => (l.id === id ? { ...l, vista_previa: valor } : l)))
    const { error } = await supabase.from('lessons').update({ vista_previa: valor }).eq('id', id)
    if (error) { setError(error); return }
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
        <p className="mt-1 text-sm text-suave">Las alumnas entran escribiendo su nombre y esta clave. Envíasela por WhatsApp cuando confirmes su pago, o crea una de vista previa para que conozcan el curso.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input className="campo tracking-wide" placeholder="Clave, por ejemplo: ROSARIOS2026" value={nueva} onChange={(e) => setNueva(e.target.value)} autoCapitalize="characters" required />
          <input className="campo" placeholder="Nota (opcional), por ejemplo: Grupo diciembre" value={nota} onChange={(e) => setNota(e.target.value)} />
          <button className="btn-primario">+ Crear clave</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de clave">
          {([['completa', 'Acceso completo', 'Para quien ya pagó'], ['demo', 'Vista previa temporal', 'Para que conozcan el curso']] as const).map(([v, t, d]) => (
            <button key={v} type="button" role="radio" aria-checked={tipo === v} onClick={() => setTipo(v)}
              className={`rounded-2xl border px-4 py-2 text-left text-sm ${tipo === v ? 'border-oro bg-oro-claro' : 'border-linea bg-papel'}`}>
              <span className="block font-semibold">{tipo === v ? '● ' : '○ '}{t}</span>
              <span className="block text-xs text-suave">{d}</span>
            </button>
          ))}
        </div>
        {tipo === 'demo' && (
          <div className="mt-4 rounded-2xl border border-linea bg-crema p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">
                <span className="etiqueta">La clave deja de servir en</span>
                <select className="campo" value={dias} onChange={(e) => setDias(e.target.value)}>
                  {[['1', '1 día'], ['3', '3 días'], ['7', '7 días'], ['15', '15 días'], ['30', '30 días'], ['', 'Sin vencimiento']].map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </label>
              <label className="text-sm">
                <span className="etiqueta">Tiempo que cada persona puede verla</span>
                <select className="campo" value={minutos} onChange={(e) => setMinutos(e.target.value)}>
                  {[['5', '5 minutos'], ['10', '10 minutos'], ['15', '15 minutos'], ['30', '30 minutos'], ['60', '1 hora'], ['1440', '1 día'], ['', 'Sin límite']].map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </label>
            </div>
            <p className="mt-3 text-xs text-suave">Con esta clave solo ven la clase de muestra, el temario y las secciones con candado. Cada pocos minutos y al acabarse su tiempo les sale un aviso con el botón para comprar por WhatsApp.</p>
          </div>
        )}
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
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${!k.activa ? 'bg-linea text-suave' : vencida(k) ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{!k.activa ? 'Dada de baja' : vencida(k) ? 'Vencida' : '● Activa'}</span>
                <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${k.tipo === 'demo' ? 'bg-noche text-dorado' : 'bg-oro-claro text-marca'}`}>{k.tipo === 'demo' ? 'Vista previa' : 'Acceso completo'}</span>
              </div>
            </div>
            {k.tipo === 'demo' ? (
              <p className="mt-2 text-sm text-suave">
                {k.expira ? <>{vencida(k) ? 'Venció' : 'Vence'} el {fecha(k.expira)}</> : 'Sin vencimiento'}
                {' · '}{k.minutos ? `${k.minutos >= 60 ? `${k.minutos / 60} h` : `${k.minutos} min`} por persona` : 'sin límite por persona'}
              </p>
            ) : (
              <p className="mt-2 text-sm text-suave">{usos[k.id] ?? 0} alumna(s) entraron con esta clave</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-secundario px-3 py-1.5 text-xs" onClick={() => copiar(k)}>Copiar</button>
              <button className="btn-secundario px-3 py-1.5 text-xs" onClick={() => cambiar(k)}>Cambiar clave</button>
              <button className="btn-secundario px-3 py-1.5 text-xs" onClick={() => alternar(k)}>{k.activa ? 'Dar de baja' : 'Activar de nuevo'}</button>
              {k.tipo === 'demo' && <button className="btn-secundario px-3 py-1.5 text-xs" onClick={() => extender(k)}>Extender</button>}
              <button className="px-3 py-1.5 text-xs text-suave hover:text-red-700 hover:underline" onClick={() => borrar(k)}>Eliminar</button>
            </div>
            {(() => {
              const lista = entradas.filter((e) => e.key_id === k.id)
              return (
                <div className="mt-4 border-t border-linea pt-3">
                  <button className="text-sm font-semibold text-marca hover:underline" onClick={() => setAbierta(abierta === k.id ? null : k.id)}>
                    {abierta === k.id ? '▾' : '▸'} Ver quién entró ({lista.length})
                  </button>
                  {abierta === k.id && (
                    lista.length === 0 ? <p className="mt-2 text-sm text-suave">Nadie ha entrado todavía.</p> : (
                      <ul className="mt-2 max-h-60 divide-y divide-linea overflow-y-auto rounded-xl border border-linea text-sm">
                        {lista.map((e) => (
                          <li key={e.id} className="flex justify-between gap-3 px-3 py-2">
                            <span className="font-semibold">{e.nombre || '—'}</span>
                            <span className="shrink-0 text-xs text-suave">{fecha(e.created_at, true)}</span>
                          </li>
                        ))}
                      </ul>
                    )
                  )}
                </div>
              )
            })()}
          </div>
        ))}
      </div>

      <section className="tarjeta p-6">
        <p className="font-titulo text-2xl font-semibold">Clases de la vista previa</p>
        <p className="mt-1 text-sm text-suave">Marca las clases que se pueden ver con una clave de vista previa. Si no marcas ninguna, se muestra la primera clase de cada curso. Las demás aparecen con candado.</p>
        {lecciones.length === 0 ? <p className="mt-4 text-sm text-suave">Todavía no hay clases.</p> : (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {lecciones.map((l) => (
              <li key={l.id}>
                <label className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm ${l.vista_previa ? 'border-oro bg-oro-claro' : 'border-linea'}`}>
                  <input type="checkbox" className="h-4 w-4 accent-[#a07d3b]" checked={l.vista_previa} onChange={(e) => marcarMuestra(l.id, e.target.checked)} />
                  {l.title}
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

const vencida = (k: AccessKey) => !!k.expira && new Date(k.expira).getTime() < Date.now()
const fecha = (iso: string, hora = false) =>
  new Date(iso).toLocaleString('es-MX', { day: 'numeric', month: 'short', year: 'numeric', ...(hora ? { hour: 'numeric', minute: '2-digit' } : {}) })
