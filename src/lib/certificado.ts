import { jsPDF } from 'jspdf'
import { BRAND } from '../config'

// Genera el certificado en PDF (horizontal) en el navegador de la alumna
async function logoComoDataUrl(): Promise<string | null> {
  try {
    const r = await fetch('/logo-192.png')
    const b = await r.blob()
    return await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result)); fr.onerror = () => ok(null); fr.readAsDataURL(b) })
  } catch { return null }
}

export async function crearCertificado(nombre: string, curso: string, fecha: Date) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const W = 297, H = 210
  const marca: [number, number, number] = [134, 103, 44]
  const oro: [number, number, number] = [214, 188, 127]
  const plata: [number, number, number] = [196, 201, 209]

  doc.setFillColor(253, 251, 247)
  doc.rect(0, 0, W, H, 'F')
  doc.setDrawColor(...oro); doc.setLineWidth(1.2); doc.rect(10, 10, W - 20, H - 20)
  doc.setDrawColor(...plata); doc.setLineWidth(0.5); doc.rect(14, 14, W - 28, H - 28)

  // Logo arriba al centro
  const logo = await logoComoDataUrl()
  if (logo) doc.addImage(logo, 'PNG', W / 2 - 11, 18, 22, 22)

  doc.setTextColor(...marca)
  doc.setFont('times', 'bold'); doc.setFontSize(36)
  doc.text('Reconocimiento', W / 2, 55, { align: 'center' })

  doc.setTextColor(90, 80, 84)
  doc.setFont('times', 'normal'); doc.setFontSize(14)
  doc.text('Se otorga con cariño a', W / 2, 72, { align: 'center' })

  doc.setTextColor(43, 34, 38)
  doc.setFont('times', 'bolditalic'); doc.setFontSize(34)
  doc.text(nombre, W / 2, 92, { align: 'center', maxWidth: W - 60 })
  doc.setDrawColor(...oro); doc.setLineWidth(0.5); doc.line(W / 2 - 80, 98, W / 2 + 80, 98)

  doc.setTextColor(90, 80, 84)
  doc.setFont('times', 'normal'); doc.setFontSize(14)
  doc.text('por completar con dedicación el curso', W / 2, 112, { align: 'center' })
  doc.setTextColor(...marca)
  doc.setFont('times', 'bold'); doc.setFontSize(20)
  doc.text(curso, W / 2, 124, { align: 'center', maxWidth: W - 60 })

  const fechaTxt = fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
  doc.setTextColor(90, 80, 84)
  doc.setFont('times', 'normal'); doc.setFontSize(12)
  doc.text(fechaTxt, 80, 160, { align: 'center' })
  doc.line(45, 164, 115, 164)
  doc.text('Fecha', 80, 170, { align: 'center' })

  doc.setFont('times', 'italic'); doc.setFontSize(16)
  doc.text(BRAND.instructora, W - 80, 159, { align: 'center' })
  doc.setFont('times', 'normal'); doc.setFontSize(12)
  doc.line(W - 115, 164, W - 45, 164)
  doc.text(`Instructora · ${BRAND.nombre}`, W - 80, 170, { align: 'center' })

  doc.setFontSize(8.5); doc.setTextColor(140, 130, 134)
  doc.text('Reconocimiento simbólico de participación, sin validez oficial.', W / 2, H - 20, { align: 'center' })

  return doc
}

export async function descargarCertificado(nombre: string, curso: string, fecha: Date) {
  const doc = await crearCertificado(nombre, curso, fecha)
  doc.save(`Certificado - ${nombre}.pdf`)
}

// Para la vista previa del panel admin
export async function certificadoComoArchivo(nombre: string, curso: string, fecha: Date) {
  const doc = await crearCertificado(nombre, curso, fecha)
  return new File([doc.output('blob')], `Certificado - ${nombre}.pdf`, { type: 'application/pdf' })
}
