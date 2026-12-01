import { useEffect, useRef, useState } from 'react'

// Dibuja la primera página de un PDF elegido en la computadora, sin subirlo todavía
export default function VistaPreviaPdf({ archivo, soloImagen = false }: { archivo: File; soloImagen?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [paginas, setPaginas] = useState<number | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelado = false
    setError(false)
    setPaginas(null)
    ;(async () => {
      try {
        const pdfjs = await import('pdfjs-dist')
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
        const doc = await pdfjs.getDocument({ data: await archivo.arrayBuffer() }).promise
        if (cancelado) return
        setPaginas(doc.numPages)
        const page = await doc.getPage(1)
        const base = page.getViewport({ scale: 1 })
        const escala = Math.min(2, 900 / base.width) * (window.devicePixelRatio > 1 ? 1.5 : 1)
        const viewport = page.getViewport({ scale: escala })
        const c = canvas.current
        if (!c || cancelado) return
        c.width = viewport.width
        c.height = viewport.height
        await page.render({ canvasContext: c.getContext('2d')!, viewport }).promise
      } catch {
        if (!cancelado) setError(true)
      }
    })()
    return () => { cancelado = true }
  }, [archivo])

  if (error) return <p className="p-6 text-center text-sm text-suave">No se pudo mostrar la vista previa{soloImagen ? '.' : ', pero el archivo se puede subir igual.'}</p>
  return (
    <div className="bg-linea/40 p-4">
      <canvas ref={canvas} className="mx-auto block h-auto max-h-[520px] w-auto max-w-full rounded-lg bg-white shadow" />
      {!soloImagen && <p className="mt-2 text-center text-xs text-suave">{paginas === null ? 'Preparando vista previa…' : `Vista previa de la primera página · ${paginas} página${paginas === 1 ? '' : 's'} en total`}</p>}
    </div>
  )
}
