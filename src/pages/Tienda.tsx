import { useState, type FormEvent } from 'react'
import { Regresar } from '../components/Layout'
import { Encabezado } from '../components/Decoracion'
import { useEsDemo } from '../auth/AuthProvider'
import { Bloqueado } from '../components/VistaPrevia'

const amazon = (q: string) => `https://www.amazon.com.mx/s?k=${encodeURIComponent(q)}`
const mercadoLibre = (q: string) => `https://listado.mercadolibre.com.mx/${encodeURIComponent(q.trim().replace(/\s+/g, '-'))}`

// Materiales frecuentes: cambia o agrega los que quieras
const MATERIALES = [
  { nombre: 'Cuentas de madera', buscar: 'cuentas de madera para rosario', icono: '🟤' },
  { nombre: 'Perlas', buscar: 'perlas para bisuteria', icono: '⚪' },
  { nombre: 'Cristal checo', buscar: 'cuentas cristal checo', icono: '💎' },
  { nombre: 'Piedras naturales', buscar: 'piedras naturales para bisuteria', icono: '🪨' },
  { nombre: 'Crucifijos', buscar: 'crucifijos para rosario', icono: '✝️' },
  { nombre: 'Medallas', buscar: 'medallas centro para rosario', icono: '🏅' },
  { nombre: 'Alambre', buscar: 'alambre para bisuteria', icono: '➰' },
  { nombre: 'Hilo nylon', buscar: 'hilo nylon para rosario', icono: '🧵' },
  { nombre: 'Pinzas', buscar: 'pinzas para bisuteria', icono: '🛠️' },
  { nombre: 'Argollas y pernos', buscar: 'argollas y pernos para bisuteria', icono: '⭕' },
  { nombre: 'Empaques', buscar: 'bolsas de organza para regalo', icono: '🎁' },
  { nombre: 'Kit para rosarios', buscar: 'kit para hacer rosarios', icono: '📿' },
]

function Botones({ q }: { q: string }) {
  return (
    <div className="grid gap-2">
      <a href={amazon(q)} target="_blank" rel="noreferrer" className="btn-secundario px-3 py-2 text-xs">Amazon México</a>
      <a href={mercadoLibre(q)} target="_blank" rel="noreferrer" className="btn-secundario px-3 py-2 text-xs">Mercado Libre</a>
    </div>
  )
}

export default function Tienda() {
  const [texto, setTexto] = useState('')
  const [buscado, setBuscado] = useState('')
  const demo = useEsDemo()

  function buscar(e: FormEvent) {
    e.preventDefault()
    setBuscado(texto.trim())
  }

  if (demo) return (
    <div>
      <div><Regresar /></div>
      <Encabezado etiqueta="Materiales" titulo="Tienda de materiales" />
      <Bloqueado texto="Encuentra con un clic cuentas, perlas, crucifijos, medallas, hilo y más en Amazon México y Mercado Libre." />
    </div>
  )

  return (
    <div>
      <div><Regresar /></div>
      <Encabezado etiqueta="Materiales" titulo="Tienda de materiales" texto="Encuentra tus materiales en Amazon México o Mercado Libre. Se abren en otra pestaña." />

      <form onSubmit={buscar} className="tarjeta mt-6 p-5">
        <label className="etiqueta" htmlFor="material">¿Qué material buscas?</label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input id="material" type="search" className="campo py-3 text-base" placeholder="Por ejemplo: cuentas de cristal 8 mm" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <button className="btn-primario shrink-0 px-6 py-3">Buscar</button>
        </div>
        {buscado && (
          <div className="mt-4 rounded-xl border border-linea bg-crema p-4">
            <p className="text-sm">Buscar <b>“{buscado}”</b> en:</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <a href={amazon(buscado)} target="_blank" rel="noreferrer" className="btn-primario py-3">Amazon México ↗</a>
              <a href={mercadoLibre(buscado)} target="_blank" rel="noreferrer" className="btn-primario py-3">Mercado Libre ↗</a>
            </div>
          </div>
        )}
      </form>

      <h2 className="mt-8 text-2xl font-semibold">Materiales más usados</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {MATERIALES.map((m) => (
          <div key={m.nombre} className="tarjeta flex flex-col p-4">
            <p className="text-2xl" aria-hidden="true">{m.icono}</p>
            <p className="mt-1 flex-1 font-semibold">{m.nombre}</p>
            <div className="mt-3"><Botones q={m.buscar} /></div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs text-suave">Los precios y la disponibilidad los define cada tienda.</p>
    </div>
  )
}
