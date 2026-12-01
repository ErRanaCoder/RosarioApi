import { BRAND } from '../config'

// Rosario dorado (se usa junto al saludo con el nombre)
const cuentas = Array.from({ length: 17 }, (_, i) => {
  // cuentas alrededor del círculo, dejando libre la parte de abajo para la medalla
  const ang = (Math.PI / 2) + 0.42 + (i * (2 * Math.PI - 0.84)) / 16
  return { x: 24 + 15 * Math.cos(ang), y: 19 + 15 * Math.sin(ang), grande: i % 6 === 3 }
})

export function Rosario({ className = 'h-14 w-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 72" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="cuenta-oro" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset="0.5" stopColor="#d9bf82" />
          <stop offset="1" stopColor="#a8843f" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="19" r="15" fill="none" stroke="#cdb279" strokeWidth="0.8" />
      <path d="M24 34v22" stroke="#cdb279" strokeWidth="0.8" />
      {cuentas.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.grande ? 2.6 : 1.9} fill="url(#cuenta-oro)" />)}
      <ellipse cx="24" cy="35" rx="3.2" ry="3.8" fill="url(#cuenta-oro)" stroke="#a8843f" strokeWidth="0.5" />
      <circle cx="24" cy="42.5" r="1.9" fill="url(#cuenta-oro)" />
      <circle cx="24" cy="47.5" r="1.9" fill="url(#cuenta-oro)" />
      <circle cx="24" cy="52.5" r="1.9" fill="url(#cuenta-oro)" />
      <path d="M22.4 56h3.2v4.6h4.4v3h-4.4V71h-3.2v-7.4H18v-3h4.4Z" fill="url(#cuenta-oro)" stroke="#a8843f" strokeWidth="0.5" />
    </svg>
  )
}

// Recuadro para la imagen de cada sección. Si todavía no hay imagen, muestra un espacio reservado.
export function ImagenSeccion({ src, alt, className = 'aspect-[16/10]' }: { src?: string; alt: string; className?: string }) {
  if (src) return <img src={src} alt={alt} className={`${className} w-full rounded-xl object-cover`} loading="lazy" />
  return (
    <div className={`${className} relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-oro bg-linear-to-br from-oro-claro via-white to-plata-claro text-center`}>
      <img src={BRAND.logo} alt="" className="h-12 w-12 opacity-60" />
      <span className="mt-2 text-xs font-semibold text-marca/80">Espacio para tu imagen</span>
    </div>
  )
}
