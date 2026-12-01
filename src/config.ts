// Datos de tu marca. Cambia aquí el nombre, contacto, redes y precio:
// se actualizan en toda la app sin tocar nada más.
export const BRAND = {
  nombre: 'Taller de Rosarios',
  lema: 'Aprende a crear rosarios hechos con el corazón',
  instructora: 'Tu nombre',
  // Pon aquí la ruta de tu logo o firma cuando los tengas (por ejemplo '/logo.png' dentro de /public)
  logo: '/favicon.svg',
}

export const VENTA = {
  precio: '$000 MXN',
  descripcionPrecio: 'Pago único · acceso de por vida',
  // Link de pago de Mercado Pago (o Stripe Payment Link)
  linkDePago: 'https://link.mercadopago.com.mx/TU-LINK',
}

export const CONTACTO = {
  whatsapp: '520000000000', // número con lada de país, sin + ni espacios
  correo: 'contacto@tudominio.com',
}

export const REDES: { nombre: string; url: string }[] = [
  { nombre: 'Instagram', url: 'https://instagram.com/' },
  { nombre: 'Facebook', url: 'https://facebook.com/' },
  { nombre: 'TikTok', url: 'https://tiktok.com/' },
  { nombre: 'YouTube', url: 'https://youtube.com/' },
]

export const whatsappLink = (texto = '') =>
  `https://wa.me/${CONTACTO.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
