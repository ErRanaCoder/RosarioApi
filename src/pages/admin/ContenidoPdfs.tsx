import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import TablaEditor from './TablaEditor'

export default function ContenidoPdfs() {
  const [archivo, setArchivo] = useState<File | null>(null)
  return (
    <div className="space-y-4">
      <div className="tarjeta p-5">
        <label className="etiqueta" htmlFor="pdf">1. Elige el archivo PDF (solo para agregar uno nuevo o reemplazarlo)</label>
        <input id="pdf" type="file" accept="application/pdf" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} className="text-sm" />
        <p className="mt-2 text-xs text-suave">2. Después pulsa "+ Agregar" (o "Editar" para reemplazar) y escribe el título. Límite del plan gratis de Supabase: 50 MB por archivo.</p>
      </div>
      <TablaEditor
        tabla="resources" titulo="Guías y PDFs"
        campos={[
          { name: 'title', label: 'Título', required: true },
          { name: 'description', label: 'Descripción', type: 'textarea' },
        ]}
        extraAntesDeGuardar={async (v, esNuevo) => {
          if (!archivo) {
            if (esNuevo) { window.alert('Primero elige el archivo PDF.'); return null }
            return v
          }
          const path = `${crypto.randomUUID()}.pdf`
          const { error } = await supabase.storage.from('pdfs').upload(path, archivo, { contentType: 'application/pdf' })
          if (error) throw error
          setArchivo(null)
          return { ...v, file_path: path }
        }}
        resumen={(r) => <span>📖 {String(r.title)}</span>}
      />
    </div>
  )
}
