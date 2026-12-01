import { useEffect, useState } from 'react'
import VistaPreviaPdf from '../../components/VistaPreviaPdf'
import { supabase } from '../../lib/supabase'
import { BRAND } from '../../config'

// Vista previa del certificado tal como lo descargan las alumnas
export default function CertificadoAdmin() {
  const [cursos, setCursos] = useState<string[]>([])
  const [nombre, setNombre] = useState('María Guadalupe López')
  const [curso, setCurso] = useState('')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [url, setUrl] = useState('')

  useEffect(() => {
    supabase.from('courses').select('title').order('position').then(({ data }) => {
      const t = (data ?? []).map((c) => c.title as string)
      setCursos(t)
      setCurso((c) => c || t[0] || 'Curso de rosarios')
    })
  }, [])

  // Se vuelve a dibujar medio segundo después de dejar de escribir
  useEffect(() => {
    if (!curso) return
    let cancelado = false
    const t = setTimeout(async () => {
      const { certificadoComoArchivo } = await import('../../lib/certificado')
      const f = await certificadoComoArchivo(nombre.trim() || 'Nombre de la alumna', curso, new Date())
      if (!cancelado) setArchivo(f)
    }, 500)
    return () => { cancelado = true; clearTimeout(t) }
  }, [nombre, curso])

  useEffect(() => {
    if (!archivo) return
    const u = URL.createObjectURL(archivo)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [archivo])

  return (
    <div className="space-y-6">
      <div className="tarjeta p-6">
        <p className="font-titulo text-2xl font-semibold">Vista previa del certificado</p>
        <p className="mt-1 text-sm text-suave">Así lo recibe una alumna al completar el 100% de las clases. Escribe un nombre para probar cómo se ve.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="etiqueta" htmlFor="cert-nombre">Nombre de la alumna</label>
            <input id="cert-nombre" className="campo" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div>
            <label className="etiqueta" htmlFor="cert-curso">Curso</label>
            {cursos.length > 1 ? (
              <select id="cert-curso" className="campo" value={curso} onChange={(e) => setCurso(e.target.value)}>
                {cursos.map((c) => <option key={c}>{c}</option>)}
              </select>
            ) : (
              <input id="cert-curso" className="campo" value={curso} onChange={(e) => setCurso(e.target.value)} />
            )}
          </div>
        </div>
        <p className="mt-3 text-xs text-suave">Firma: <b>{BRAND.instructora}</b> · {BRAND.nombre}. La fecha es la del día en que la alumna lo descarga.</p>
      </div>

      <div className="tarjeta overflow-hidden">
        {archivo ? <VistaPreviaPdf archivo={archivo} soloImagen /> : <p className="p-10 text-center text-sm text-suave">Preparando vista previa…</p>}
        {url && (
          <div className="flex flex-wrap justify-center gap-2 border-t border-linea p-4">
            <a href={url} target="_blank" rel="noreferrer" className="btn-secundario">Abrir en otra pestaña</a>
            <a href={url} download={archivo?.name} className="btn-primario">Descargar ejemplo</a>
          </div>
        )}
      </div>
    </div>
  )
}
