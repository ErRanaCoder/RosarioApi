// Datos de tu marca. Cambia aquí el nombre, contacto, redes y precio:
// se actualizan en toda la app sin tocar nada más.
export const BRAND = {
  nombre: 'Rosarios con Propósito',
  lema: 'Aprende a crear rosarios hechos con el corazón',
  instructora: 'Mikaela',
  // Logo (archivo dentro de /public)
  logo: '/logo.webp',
}

// Imágenes de las 4 secciones (Clases, Guías, Retos, Certificado).
// Guarda cada imagen dentro de /public/secciones/ y escribe aquí su ruta, por ejemplo '/secciones/clases.jpg'.
// Mientras esté vacía ('') se muestra un recuadro de espacio para la imagen.
export const IMAGENES_SECCIONES = {
  clases: '/secciones/clases.svg',
  guias: '/secciones/guias.svg',
  retos: '/secciones/retos.svg',
  certificado: '/secciones/certificado.svg',
}

export const VENTA = {
  precio: '$199 MXN',
  descripcionPrecio: 'Pago único · acceso de por vida',
}

// Vista previa (claves temporales): cada cuántos minutos aparece el aviso para comprar
export const VISTA_PREVIA = {
  avisoCadaMinutos: 5,
}

// Formas de pago de la página "Cómo hacer tu pago" (/pago).
// Cada botón abre el WhatsApp del negocio con este mensaje ya escrito.
export const PAGO = {
  transferencia: 'Hola, quiero inscribirme al curso Rosarios con Propósito y pagar por transferencia. ¿Me compartes los datos de la cuenta, por favor?',
  oxxo: 'Hola, quiero inscribirme al curso Rosarios con Propósito y pagar con depósito en OXXO. ¿Me compartes el número de tarjeta, por favor?',
  comprobante: 'Hola, ya hice mi pago del curso Rosarios con Propósito. Te envío mi comprobante.',
  // Mensaje del aviso que sale al terminar la vista previa
  vistaPrevia: 'Hola, vi la vista previa del curso Rosarios con Propósito y quiero comprarlo para desbloquear todo el contenido. ¿Cómo hago mi pago?',
}

export const CONTACTO = {
  whatsapp: '522298690671', // número con lada de país, sin + ni espacios
  correo: '', // correo de contacto público (vacío = no se muestra)
}

export const REDES: { nombre: string; url: string }[] = [
  { nombre: 'Facebook · Ángeles en tu Camino', url: 'https://www.facebook.com/people/%C3%81ngeles-en-tu-camino/61572339435150/' },
]

export const whatsappLink = (texto = '') =>
  `https://wa.me/${CONTACTO.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
