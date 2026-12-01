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
  clases: '',
  guias: '',
  retos: '',
  certificado: '',
}

export const VENTA = {
  precio: '$199 MXN',
  descripcionPrecio: 'Pago único · acceso de por vida',
}

// Datos para la página "Cómo hacer tu pago" (/pago).
// Si un dato está vacío (''), la página muestra un botón para pedirlo por WhatsApp.
export const PAGO = {
  transferencia: {
    banco: '',
    titular: '',
    clabe: '', // 18 dígitos
    cuenta: '',
  },
  oxxo: {
    tarjeta: '', // número de tarjeta de débito para depósito en OXXO (16 dígitos)
    banco: '',
    titular: '',
  },
  // Link de pago seguro con tarjeta (Mercado Pago o Stripe). Vacío = se pide por WhatsApp.
  linkTarjeta: '',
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
