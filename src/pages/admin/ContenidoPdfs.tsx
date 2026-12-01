import { useEffect, useRef, useState, type DragEvent } from 'react'
import { supabase } from '../../lib/supabase'
import TablaEditor from './TablaEditor'
import VistaPreviaPdf from '../../components/VistaPreviaPdf'
import { useDialogos } from '../../components/Dialogos'

export default function ContenidoPdfs() {
  const [archivo, setArchivoState] = useState<File | null>(null)
  const [vista, setVista] = useState<string | null>(null)
  const [arrastrando, setArrastrando] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const dlg = useDialogos()

  // Crea un enlace temporal para la vista previa y lo libera al cambiar de archivo
  useEffect(() => {
    if (!archivo) { setVista(null); return }
    const url = URL.createObjectURL(archivo)
    setVista(url)
    return () => URL.revokeObjectURL(url)
  }, [archivo])

  function setArchivo(f: File | null) {
    if (f && f.type !== 'application/pdf' && !/\.pdf$/i.test(f.name)) { dlg.aviso({ titulo: 'Ese archivo no es PDF', mensaje: 'Solo se pueden subir archivos en formato PDF.', tono: 'error' }); return }
    setArchivoState(f)
    if (!f && input.current) input.current.value = ''
  }

  function soltar(e: DragEvent) {
    e.preventDefault()
    setArrastrando(false)
    setArchivo(e.dataTransfer.files?.[0] ?? null)
  }

  const tamano = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(b / 1024)} KB`)

  return (
    <div className="space-y-4">
      <div className="tarjeta p-5">
        <p className="etiqueta">1. Elige el archivo PDF (para agregar uno nuevo o reemplazar uno existente)</p>
        <input ref={input} id="pdf" type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />

        {!archivo ? (
          <label
            htmlFor="pdf"
            onDragOver={(e) => { e.preventDefault(); setArrastrando(true) }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={soltar}
            className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${arrastrando ? 'border-marca bg-marca-claro' : 'border-linea bg-crema hover:border-marca hover:bg-marca-claro'}`}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-marca-claro text-2xl text-marca">⬆</span>
            <span className="mt-3 font-semibold text-tinta">Haz clic aquí para elegir tu PDF</span>
            <span className="mt-1 text-sm text-suave">o arrástralo y suéltalo en este recuadro · máximo 50 MB</span>
          </label>
        ) : (
          <div className="mt-2 overflow-hidden rounded-2xl border border-linea">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-crema px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">📄 {archivo.name}</p>
                <p className="text-xs text-suave">{tamano(archivo.size)} · listo para subir</p>
              </div>
              <div className="flex gap-2">
                <label htmlFor="pdf" className="btn-secundario cursor-pointer px-4 py-1.5">Cambiar archivo</label>
                <button type="button" className="btn-secundario px-4 py-1.5" onClick={() => setArchivo(null)}>Quitar</button>
              </div>
            </div>
            <VistaPreviaPdf archivo={archivo} />
            {vista && <p className="px-4 py-2 text-xs text-suave">¿Quieres ver todas las páginas? <a href={vista} target="_blank" rel="noreferrer" className="text-marca underline">Abre el PDF completo en otra pestaña</a>.</p>}
          </div>
        )}
        <p className="mt-3 text-xs text-suave">2. Después pulsa "+ Agregar" (o "Editar" en un PDF de la lista para reemplazarlo). Se guarda con su nombre original y así se descarga.</p>
      </div>
      <TablaEditor
        tabla="resources" titulo="Guías y PDFs"
        campos={[
          { name: 'title', label: 'Título que verán las alumnas', required: true },
          { name: 'description', label: 'Descripción', type: 'textarea' },
        ]}
        prellenar={() => (archivo ? { title: archivo.name.replace(/\.pdf$/i, '') } : {})}
        extraAntesDeGuardar={async (v, esNuevo) => {
          if (!archivo) {
            if (esNuevo) { await dlg.aviso({ titulo: 'Falta el archivo', mensaje: 'Primero elige el PDF en el recuadro de arriba y después pulsa "+ Agregar".', tono: 'error' }); return null }
            return v
          }
          const path = `${crypto.randomUUID()}.pdf`
          const { error } = await supabase.storage.from('pdfs').upload(path, archivo, { contentType: 'application/pdf' })
          if (error) throw error
          const file_name = archivo.name
          setArchivo(null)
          return { ...v, file_path: path, file_name }
        }}
        resumen={(r) => (
          <div className="min-w-0">
            <p className="truncate">📖 {String(r.title)}</p>
            <p className="truncate text-xs text-suave">{r.file_name ? String(r.file_name) : 'Archivo sin nombre original (vuelve a subirlo con "Editar" para guardarlo)'}</p>
          </div>
        )}
      />
    </div>
  )
}
