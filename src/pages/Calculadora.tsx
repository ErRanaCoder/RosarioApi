import { useEffect, useState } from 'react'
import { Regresar } from '../components/Layout'
import { useDialogos } from '../components/Dialogos'
import { Encabezado } from '../components/Decoracion'
import { useEsDemo } from '../auth/AuthProvider'
import { Bloqueado } from '../components/VistaPrevia'

type Fila = { nombre: string; precio: string; piezas: string; usadas: string }
type Estado = {
  materiales: Fila[]
  extras: Record<string, string>
  horas: string
  minutos: string
  pagoHora: string
  ganancia: string
}

const EXTRAS = ['Crucifijo', 'Medalla', 'Alambre', 'Hilo', 'Empaque', 'Otros']
const INICIAL: Estado = {
  materiales: [
    { nombre: 'Cuentas', precio: '', piezas: '', usadas: '' },
    { nombre: 'Perlas', precio: '', piezas: '', usadas: '' },
    { nombre: 'Piedras', precio: '', piezas: '', usadas: '' },
  ],
  extras: Object.fromEntries(EXTRAS.map((e) => [e, ''])),
  horas: '',
  minutos: '',
  pagoHora: '',
  ganancia: '',
}
const CLAVE = 'calculadora-rosarios'

const num = (v: string) => { const n = parseFloat(v.replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0 }
const pesos = (n: number) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })
const costoFila = (f: Fila) => (num(f.piezas) ? (num(f.precio) / num(f.piezas)) * num(f.usadas) : 0)

function Numero({ id, valor, onChange, placeholder, prefijo, sufijo, label }: {
  id: string; valor: string; onChange: (v: string) => void; placeholder?: string; prefijo?: string; sufijo?: string; label: string
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-suave" htmlFor={id}>{label}</label>
      <div className="relative">
        {prefijo && <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-suave">{prefijo}</span>}
        <input
          id={id}
          inputMode="decimal"
          className={`campo ${prefijo ? 'pl-7' : ''} ${sufijo ? 'pr-12' : ''}`}
          value={valor}
          placeholder={placeholder ?? '0'}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.,]/g, ''))}
        />
        {sufijo && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-suave">{sufijo}</span>}
      </div>
    </div>
  )
}

export default function Calculadora() {
  const dlg = useDialogos()
  const demo = useEsDemo()
  const [s, setS] = useState<Estado>(() => {
    try { const g = localStorage.getItem(CLAVE); if (g) return { ...INICIAL, ...JSON.parse(g) } } catch { /* sin memoria del navegador */ }
    return INICIAL
  })
  useEffect(() => { try { localStorage.setItem(CLAVE, JSON.stringify(s)) } catch { /* sin memoria del navegador */ } }, [s])

  const cambiarFila = (i: number, campo: keyof Fila, v: string) =>
    setS((p) => ({ ...p, materiales: p.materiales.map((f, j) => (j === i ? { ...f, [campo]: v } : f)) }))

  const materiales = s.materiales.reduce((t, f) => t + costoFila(f), 0)
  const extras = EXTRAS.reduce((t, e) => t + num(s.extras[e] ?? ''), 0)
  const horas = num(s.horas) + num(s.minutos) / 60
  const manoObra = horas * num(s.pagoHora)
  const costo = materiales + extras + manoObra
  const precio = costo * (1 + num(s.ganancia) / 100)

  async function limpiar() {
    const ok = await dlg.confirmar({ titulo: 'Empezar de nuevo', mensaje: 'Se borrarán todos los números que escribiste.', textoAceptar: 'Borrar todo', peligro: true })
    if (ok) setS(INICIAL)
  }

  if (demo) return (
    <div>
      <div><Regresar /></div>
      <Encabezado etiqueta="Herramienta" titulo="Calculadora de costos" texto="Calcula cuánto te cuesta hacer un rosario y a qué precio venderlo." />
      <Bloqueado texto="Calcula en pesos el costo de tus cuentas, perlas, piedras, crucifijos, medallas, hilo y empaque, tu tiempo y tu pago por hora, y obtén el precio sugerido de venta." />
    </div>
  )

  return (
    <div>
      <div><Regresar /></div>
      <Encabezado etiqueta="Herramienta" titulo="Calculadora de costos" texto="Calcula cuánto te cuesta hacer un rosario y a qué precio venderlo. Todo en pesos mexicanos." />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Materiales */}
          <section className="tarjeta p-5">
            <h2 className="text-2xl font-semibold">1. Cuentas, perlas o piedras</h2>
            <p className="mt-1 text-sm text-suave">Escribe cuánto te costó el paquete, cuántas piezas trae y cuántas usas en un rosario.</p>
            <div className="mt-4 space-y-4">
              {s.materiales.map((f, i) => (
                <div key={i} className="rounded-xl border border-linea bg-crema p-3">
                  <div className="flex items-center gap-2">
                    <input className="campo bg-papel font-semibold" value={f.nombre} onChange={(e) => cambiarFila(i, 'nombre', e.target.value)} aria-label="Nombre del material" />
                    <button
                      className="shrink-0 px-2 text-sm text-suave hover:text-red-700"
                      onClick={() => setS((p) => ({ ...p, materiales: p.materiales.filter((_, j) => j !== i) }))}
                      aria-label={`Quitar ${f.nombre}`}
                    >✕</button>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <Numero id={`p${i}`} label="Precio paquete" prefijo="$" valor={f.precio} onChange={(v) => cambiarFila(i, 'precio', v)} />
                    <Numero id={`n${i}`} label="Piezas que trae" valor={f.piezas} onChange={(v) => cambiarFila(i, 'piezas', v)} />
                    <Numero id={`u${i}`} label="Piezas que usas" valor={f.usadas} onChange={(v) => cambiarFila(i, 'usadas', v)} />
                  </div>
                  <p className="mt-2 text-right text-sm">Costo: <b>{pesos(costoFila(f))}</b></p>
                </div>
              ))}
            </div>
            <button className="btn-secundario mt-4" onClick={() => setS((p) => ({ ...p, materiales: [...p.materiales, { nombre: 'Otro material', precio: '', piezas: '', usadas: '' }] }))}>+ Agregar material</button>
          </section>

          {/* Extras */}
          <section className="tarjeta p-5">
            <h2 className="text-2xl font-semibold">2. Extras</h2>
            <p className="mt-1 text-sm text-suave">Lo que gastas por rosario en cada cosa.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {EXTRAS.map((e) => (
                <Numero key={e} id={`x-${e}`} label={e} prefijo="$" valor={s.extras[e] ?? ''} onChange={(v) => setS((p) => ({ ...p, extras: { ...p.extras, [e]: v } }))} />
              ))}
            </div>
          </section>

          {/* Tiempo */}
          <section className="tarjeta p-5">
            <h2 className="text-2xl font-semibold">3. Tu tiempo</h2>
            <p className="mt-1 text-sm text-suave">Cuánto tardas en hacer un rosario y cuánto quieres ganar por hora.</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <Numero id="horas" label="Horas" sufijo="h" valor={s.horas} onChange={(v) => setS((p) => ({ ...p, horas: v }))} />
              <Numero id="minutos" label="Minutos" sufijo="min" valor={s.minutos} onChange={(v) => setS((p) => ({ ...p, minutos: v }))} />
              <Numero id="pagoHora" label="Pago por hora" prefijo="$" valor={s.pagoHora} onChange={(v) => setS((p) => ({ ...p, pagoHora: v }))} />
            </div>
            <div className="mt-4 max-w-xs">
              <Numero id="ganancia" label="Ganancia extra (opcional)" sufijo="%" valor={s.ganancia} onChange={(v) => setS((p) => ({ ...p, ganancia: v }))} />
            </div>
          </section>
        </div>

        {/* Resultado */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="tarjeta overflow-hidden">
            <div className="bg-linear-to-br from-oro-claro via-white to-plata-claro p-5">
              <h2 className="text-2xl font-semibold">Resultado</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-suave">Cuentas, perlas y piedras</dt><dd className="font-semibold">{pesos(materiales)}</dd></div>
                <div className="flex justify-between"><dt className="text-suave">Extras</dt><dd className="font-semibold">{pesos(extras)}</dd></div>
                <div className="flex justify-between"><dt className="text-suave">Tu tiempo ({horas.toLocaleString('es-MX', { maximumFractionDigits: 2 })} h)</dt><dd className="font-semibold">{pesos(manoObra)}</dd></div>
                <div className="flex justify-between border-t border-linea pt-2"><dt>Costo total</dt><dd className="font-semibold">{pesos(costo)}</dd></div>
                {num(s.ganancia) > 0 && <div className="flex justify-between"><dt className="text-suave">Ganancia extra ({num(s.ganancia)}%)</dt><dd className="font-semibold">{pesos(precio - costo)}</dd></div>}
              </dl>
            </div>
            <div className="border-t border-linea p-5 text-center">
              <p className="text-sm text-suave">Precio sugerido de venta</p>
              <p className="font-titulo text-5xl font-semibold text-marca">{pesos(precio)}</p>
              <p className="mt-2 text-xs text-suave">Tus números se guardan en este dispositivo.</p>
              <button className="mt-3 text-xs text-suave underline hover:text-red-700" onClick={limpiar}>Empezar de nuevo</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
