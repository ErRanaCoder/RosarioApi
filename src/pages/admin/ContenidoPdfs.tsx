import { useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import TablaEditor from './TablaEditor'

export default function ContenidoPdfs() {
  const [archivo, setArchivo] = useState<File | null>(null)
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="space-y-4">
      <div className="tarjeta p-5">
        <label className="etiqueta" htmlFor="pdf">1. Elige el archivo PDF (para agregar uno nuevo o reemplazar uno existente)</label>
        <input ref={input} id="pdf" type="file" accept="application/pdf" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} className="text-sm" />
        {archivo && <p className="mt-2 text-sm">Archivo elegido: <b>{archivo.name}</b></p>}
        <p className="mt-2 text-xs text-suave">2. Después pulsa "+ Agregar" (o "Editar" para reemplazar). Se guarda con su nombre original y así se descarga. Límite del plan gratis: 50 MB por archivo.</p>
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
            if (esNuevo) { window.alert('Primero elige el archivo PDF.'); return null }
            return v
          }
          const path = `${crypto.randomUUID()}.pdf`
          const { error } = await supabase.storage.from('pdfs').upload(path, archivo, { contentType: 'application/pdf' })
          if (error) throw error
          const file_name = archivo.name
          setArchivo(null)
          if (input.current) input.current.value = ''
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
