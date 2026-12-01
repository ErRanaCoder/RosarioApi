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
  precio: '$000 MXN',
  descripcionPrecio: 'Pago único · acceso de por vida',
  // Link de pago de Mercado Pago (o Stripe Payment Link)
  linkDePago: 'https://link.mercadopago.com.mx/TU-LINK',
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
