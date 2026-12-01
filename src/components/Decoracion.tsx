import type { ReactNode } from 'react'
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
export function ImagenSeccion({ src, alt, className = 'aspect-[16/10]', arco = false }: { src?: string; alt: string; className?: string; arco?: boolean }) {
  const forma = arco ? 'rounded-b-md rounded-t-[50%_38%]' : 'rounded-xl'
  if (src) return <img src={src} alt={alt} className={`${className} ${forma} w-full object-cover`} loading="lazy" />
  return (
    <div className={`${className} ${forma} relative flex w-full flex-col items-center justify-center overflow-hidden border border-dashed border-oro bg-linear-to-br from-oro-claro via-white to-plata-claro text-center`}>
      <img src={BRAND.logo} alt="" className="h-12 w-12 opacity-60" />
      <span className="mt-2 text-xs font-semibold text-marca/80">Espacio para tu imagen</span>
    </div>
  )
}

// ---------- Ornamentos de estilo catedral europea ----------

// Rosetón gótico (vitral circular) en líneas doradas finas
// Cruz botonada (de extremos trilobulados), como las de capillas y altares
export function Cruz({ className = 'h-4 w-3', color = 'currentColor' }: { className?: string; color?: string }) {
  const brote = (x: number, y: number, dx: number, dy: number) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r="2.1" />
      <circle cx={x + dy * 2} cy={y - dx * 2} r="1.5" transform={`translate(${-dx * 1.2} ${-dy * 1.2})`} />
      <circle cx={x - dy * 2} cy={y + dx * 2} r="1.5" transform={`translate(${-dx * 1.2} ${-dy * 1.2})`} />
    </g>
  )
  return (
    <svg viewBox="0 0 24 32" className={className} fill={color} aria-hidden="true">
      <rect x="10.6" y="4" width="2.8" height="25" rx="0.6" />
      <rect x="4" y="9.6" width="16" height="2.8" rx="0.6" />
      {[brote(12, 3.2, 0, -1), brote(12, 29.6, 0, 1), brote(3.2, 11, -1, 0), brote(20.8, 11, 1, 0)]}
    </svg>
  )
}

export function Roseton({ className = '', color = '#d6bc7f', grosor = 0.45 }: { className?: string; color?: string; grosor?: number }) {
  const petalos = Array.from({ length: 12 }, (_, i) => (i * 360) / 12)
  const perlas = Array.from({ length: 36 }, (_, i) => (i * 360) / 36)
  return (
    <svg viewBox="-50 -50 100 100" className={className} fill="none" stroke={color} strokeWidth={grosor} aria-hidden="true">
      <circle r="49" />
      <circle r="46.5" />
      {perlas.map((a) => <circle key={a} r="1.1" cx={44 * Math.cos((a * Math.PI) / 180)} cy={44 * Math.sin((a * Math.PI) / 180)} />)}
      <circle r="41.5" />
      {petalos.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1="12" y1="0" x2="41.5" y2="0" />
          {/* arco apuntado entre rayos */}
          <path d="M14 3.7 Q27 7 39.5 10.6 M14 -3.7 Q27 -7 39.5 -10.6" opacity="0.55" />
          <circle cx="31" cy="0" r="6" />
          <path d="M31 -6 L31 6 M25 0 L37 0" opacity="0.6" />
          <circle cx="20" cy="0" r="3.2" />
        </g>
      ))}
      <circle r="12" />
      {Array.from({ length: 6 }, (_, i) => i * 60).map((a) => (
        <circle key={a} r="4" cx={6.5 * Math.cos((a * Math.PI) / 180)} cy={6.5 * Math.sin((a * Math.PI) / 180)} />
      ))}
      <circle r="2.2" />
    </svg>
  )
}

// Divisor con cruz y filigrana
export function Divisor({ className = '', color = '#c4a15b' }: { className?: string; color?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-16 sm:w-28" style={{ background: `linear-gradient(to right, transparent, ${color})` }} />
      <svg viewBox="0 0 60 20" className="h-5 w-16" fill="none" stroke={color} strokeWidth="1">
        <path d="M2 10c6 0 8-6 13-6s5 6 9 6M58 10c-6 0-8-6-13-6s-5 6-9 6" />
        <path d="M30 2v16M25 7h10" strokeWidth="1.4" />
        <circle cx="30" cy="10" r="1.6" fill={color} />
      </svg>
      <span className="h-px w-16 sm:w-28" style={{ background: `linear-gradient(to left, transparent, ${color})` }} />
    </div>
  )
}

// Marco en forma de arco gótico apuntado
export function ArcoGotico({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 200 280" className="absolute inset-0 h-full w-full" fill="none" preserveAspectRatio="none" aria-hidden="true">
        <path d="M6 278V120Q6 40 100 4Q194 40 194 120V278Z" fill="rgba(18,22,39,0.72)" stroke="none" />
        <path d="M6 278V120Q6 40 100 4Q194 40 194 120V278" stroke="#d6bc7f" strokeWidth="1.6" />
        <path d="M16 278V124Q16 52 100 18Q184 52 184 124V278" stroke="#d6bc7f" strokeWidth="0.7" opacity="0.7" />
      </svg>
      <div className="relative flex h-full flex-col items-center justify-center px-10 pt-16 pb-8 text-center">{children}</div>
    </div>
  )
}

// Encabezado de página del curso: banda nocturna con rosetón, igual que la portada
export function Encabezado({ etiqueta, titulo, texto, children }: { etiqueta?: string; titulo: ReactNode; texto?: ReactNode; children?: ReactNode }) {
  return (
    <header className="fondo-noche relative mb-8 overflow-hidden rounded-3xl px-6 py-8 text-marfil shadow-[0_18px_40px_rgba(29,31,54,0.25)] sm:px-10 sm:py-10">
      <Roseton className="pointer-events-none absolute -top-16 -right-20 h-64 w-64 opacity-20 sm:-right-10 sm:h-72 sm:w-72" />
      <div className="relative flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          {etiqueta && <p className="text-[11px] font-semibold tracking-[0.3em] text-dorado uppercase">{etiqueta}</p>}
          <h1 className="mt-2 text-3xl leading-tight font-semibold sm:text-5xl">{titulo}</h1>
          <div className="mt-4 h-px w-20 bg-linear-to-r from-dorado to-transparent" />
          {texto && <p className="mt-4 text-sm text-marfil/80 sm:text-base">{texto}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}

// Anillo de avance dorado
export function AnilloAvance({ valor, children, className = 'h-36 w-36' }: { valor: number; children?: ReactNode; className?: string }) {
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(214,188,127,0.18)" strokeWidth="7" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="url(#anillo-oro)" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, valor)))} className="transition-all duration-700" />
        <defs>
          <linearGradient id="anillo-oro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3e3b5" />
            <stop offset="1" stopColor="#c4a15b" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}
