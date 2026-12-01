import { BRAND } from '../config'

// Ala de ángel dorada (se usa junto al saludo con el nombre)
export function AlaAngel({ className = 'h-9 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ala-oro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3e3b5" />
          <stop offset="0.55" stopColor="#d6bc7f" />
          <stop offset="1" stopColor="#b39249" />
        </linearGradient>
      </defs>
      <path
        fill="url(#ala-oro)"
        d="M60 5C46 3 24 7 6 21c7 .6 13 .2 18-1C16 25.5 10 31.5 6 39.5c9-1 17-4.5 24-9-4 5-7 10-8 15.5C35 40 47 30 53.5 19.5 57.5 13 60 9 60 5Z"
      />
      <g fill="none" stroke="#fffaf0" strokeWidth="1.3" strokeLinecap="round" opacity="0.9">
        <path d="M57 8C44 9 30 13 18 20" />
        <path d="M55 12C44 17 32 24 20 33" />
        <path d="M54 16C46 24 38 32 28 40" />
      </g>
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
