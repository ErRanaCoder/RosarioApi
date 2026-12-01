import { jsPDF } from 'jspdf'
import { BRAND } from '../config'

// Genera el certificado en PDF (horizontal) en el navegador de la alumna
export function descargarCertificado(nombre: string, curso: string, fecha: Date) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const W = 297, H = 210
  const marca: [number, number, number] = [122, 46, 70]
  const oro: [number, number, number] = [184, 137, 59]

  doc.setFillColor(251, 247, 241)
  doc.rect(0, 0, W, H, 'F')
  doc.setDrawColor(...oro); doc.setLineWidth(1.2); doc.rect(10, 10, W - 20, H - 20)
  doc.setDrawColor(...marca); doc.setLineWidth(0.4); doc.rect(14, 14, W - 28, H - 28)

  // Cuentas decorativas
  doc.setFillColor(...oro)
  for (let i = 0; i < 9; i++) doc.circle(W / 2 - 24 + i * 6, 34, 1.3, 'F')

  doc.setTextColor(...marca)
  doc.setFont('times', 'bold'); doc.setFontSize(36)
  doc.text('Reconocimiento', W / 2, 54, { align: 'center' })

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

  doc.save(`Certificado - ${nombre}.pdf`)
}
