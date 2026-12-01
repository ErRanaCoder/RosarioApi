import { useEffect, useState } from 'react'
import { Cargando, ErrorBox, Regresar } from '../components/Layout'
import { loadResources, pdfUrl } from '../lib/data'
import type { Resource } from '../lib/types'
import { Encabezado } from '../components/Decoracion'
import { useEsDemo } from '../auth/AuthProvider'
import { BotonBloqueado } from '../components/VistaPrevia'

export default function Guias() {
  const [items, setItems] = useState<Resource[] | null>(null)
  const [error, setError] = useState<unknown>(null)
  const demo = useEsDemo()
  useEffect(() => { loadResources().then(setItems).catch(setError) }, [])

  async function abrir(r: Resource, download: boolean) {
    // Se abre la pestaña antes de pedir el link para que el celular no la bloquee
    const win = download ? null : window.open('', '_blank')
    try {
      const url = await pdfUrl(r, download)
      if (win) win.location.href = url
      else window.location.href = url
    } catch (e) {
      win?.close()
      setError(e)
    }
  }

  if (error) return <ErrorBox error={error} />
  if (!items) return <Cargando />
  return (
    <div>
      <div><Regresar /></div>
      <Encabezado etiqueta="Biblioteca" titulo="Guías y bonos en PDF" texto="Empieza por la guía principal y explora los bonos." />
      {items.length === 0 && <p className="tarjeta mt-6 p-6 text-suave">Pronto agregaremos tus guías.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((r) => (
          <div key={r.id} className="tarjeta flex flex-col p-5">
            <p className="text-2xl">📖</p>
            <p className="font-titulo mt-2 text-xl font-semibold">{r.title}</p>
            {r.description && <p className="mt-1 flex-1 text-sm text-suave">{r.description}</p>}
            {demo ? <BotonBloqueado texto="Disponible al comprar" className="mt-4 w-full" /> : (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button className="btn-primario" onClick={() => abrir(r, false)}>Leer</button>
                <button className="btn-secundario" onClick={() => abrir(r, true)}>Descargar</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
