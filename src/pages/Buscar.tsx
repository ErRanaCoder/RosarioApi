import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cargando, ErrorBox, Regresar } from '../components/Layout'
import { loadResources, pdfUrl } from '../lib/data'
import { useCursos } from '../lib/useCursos'
import { youtubeThumb } from '../lib/youtube'
import type { Resource } from '../lib/types'
import { Encabezado } from '../components/Decoracion'
import { useEsDemo } from '../auth/AuthProvider'
import { BotonBloqueado } from '../components/VistaPrevia'

type Filtro = 'todo' | 'videos' | 'guias'

// Quita acentos y mayúsculas para que "rosário" encuentre "Rosario"
const normal = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function Buscar() {
  const { courses, done, error: errorCursos } = useCursos()
  const [guias, setGuias] = useState<Resource[] | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [texto, setTexto] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todo')
  const demo = useEsDemo()
  useEffect(() => { loadResources().then(setGuias).catch(setError) }, [])

  const videos = useMemo(() => (courses ?? []).flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, modulo: m.title, curso: c.title })))), [courses])

  const palabras = normal(texto).split(/\s+/).filter(Boolean)
  const coincide = (...campos: (string | null | undefined)[]) => {
    const t = normal(campos.filter(Boolean).join(' '))
    return palabras.every((p) => t.includes(p))
  }
  const videosFiltrados = filtro === 'guias' ? [] : videos.filter((v) => coincide(v.title, v.description, v.modulo, v.curso))
  const guiasFiltradas = filtro === 'videos' ? [] : (guias ?? []).filter((g) => coincide(g.title, g.description, g.file_name))
  const total = videosFiltrados.length + guiasFiltradas.length

  async function abrir(r: Resource, download: boolean) {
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

  if (error || errorCursos) return <ErrorBox error={error ?? errorCursos} />
  if (!courses || !guias) return <Cargando />

  const filtros: { id: Filtro; label: string; n: number }[] = [
    { id: 'todo', label: 'Todo', n: videos.length + guias.length },
    { id: 'videos', label: 'Videos', n: videos.length },
    { id: 'guias', label: 'Guías', n: guias.length },
  ]

  return (
    <div>
      <div><Regresar /></div>
      <Encabezado etiqueta="Encuentra" titulo="Buscar" texto="Encuentra cualquier video o guía. Escribe una palabra o mira todo lo disponible." />

      <div className="sticky top-16 z-10 -mx-4 mt-5 bg-crema/95 px-4 py-3 backdrop-blur">
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" aria-hidden="true">🔍</span>
          <input
            type="search"
            className="campo py-3.5 pl-11 text-base"
            placeholder="Por ejemplo: nudo, perlas, crucifijo…"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            aria-label="Buscar videos y guías"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {filtros.map((f) => (
            <button key={f.id} onClick={() => setFiltro(f.id)} className={`rounded-full px-4 py-1.5 text-sm ${filtro === f.id ? 'bg-marca font-semibold text-white' : 'border border-linea bg-papel text-suave'}`}>
              {f.label} <span className="opacity-70">({f.n})</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-suave">
        {texto ? `${total} resultado${total === 1 ? '' : 's'} para “${texto}”` : `Mostrando todo: ${total} elemento${total === 1 ? '' : 's'}`}
      </p>

      {total === 0 && (
        <div className="tarjeta mt-4 p-6 text-center text-suave">
          No encontramos nada con esa palabra. Prueba con otra o <button className="font-semibold text-marca underline" onClick={() => { setTexto(''); setFiltro('todo') }}>mira todo</button>.
        </div>
      )}

      {videosFiltrados.length > 0 && (
        <section className="mt-6">
          <h2 className="text-2xl font-semibold">🎬 Videos</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videosFiltrados.map((v) => {
              const thumb = youtubeThumb(v.youtube_url)
              return (
                <Link key={v.id} to={v.bloqueada ? '/app/desbloquear' : `/app/clase/${v.id}`} className="tarjeta flex gap-3 p-3 transition hover:border-oro">
                  <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-oro-claro">
                    {thumb && <img src={thumb} alt="" className="h-full w-full object-cover" loading="lazy" />}
                    <span className={`absolute inset-0 flex items-center justify-center text-2xl text-white drop-shadow ${v.bloqueada ? 'bg-noche/70' : ''}`}>{v.bloqueada ? '🔒' : '▶'}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">{v.title}</p>
                    <p className="mt-0.5 truncate text-xs text-suave">{v.modulo}</p>
                    {done.has(v.id) && <p className="mt-1 text-xs font-semibold text-green-700">✓ Vista</p>}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {guiasFiltradas.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold">📖 Guías y PDFs</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guiasFiltradas.map((g) => (
              <div key={g.id} className="tarjeta flex flex-col p-4">
                <p className="font-semibold">{g.title}</p>
                {g.description && <p className="mt-1 flex-1 text-sm text-suave">{g.description}</p>}
                {demo ? <BotonBloqueado texto="Disponible al comprar" className="mt-3 w-full py-2" /> : (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button className="btn-primario py-2" onClick={() => abrir(g, false)}>Leer</button>
                    <button className="btn-secundario py-2" onClick={() => abrir(g, true)}>Descargar</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
