import { Link } from 'react-router-dom'
import { useEffect, useState, type ReactNode } from 'react'
import { useAuth, useEsDemo } from '../auth/AuthProvider'
import { PAGO, VENTA, VISTA_PREVIA, whatsappLink } from '../config'
import { supabase } from '../lib/supabase'
import { Cruz, Roseton } from './Decoracion'

// Aviso fijo arriba mientras se navega con una clave de vista previa
export function AvisoVistaPrevia() {
  const demo = useEsDemo()
  if (!demo) return null
  return (
    <div className="border-b border-dorado/30 bg-noche text-marfil">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 text-sm">
        <p><span className="inline-flex items-center gap-1.5 text-dorado"><Cruz className="h-3.5 w-2.5" /> Vista previa</span> · Estás viendo una muestra del curso. Algunas secciones están bloqueadas.</p>
        <Link to="/app/desbloquear" className="rounded-full bg-dorado px-4 py-1.5 text-xs font-semibold text-noche hover:bg-[#e6cf98]">Desbloquear todo · {VENTA.precio}</Link>
      </div>
    </div>
  )
}

// Recuadro que reemplaza una función bloqueada en la vista previa
export function Bloqueado({ titulo = 'Disponible al comprar el curso', texto, children }: { titulo?: string; texto?: ReactNode; children?: ReactNode }) {
  return (
    <div className="tarjeta relative overflow-hidden border-oro/60 p-8 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-oro-claro text-2xl" aria-hidden="true">🔒</span>
      <p className="font-titulo mt-4 text-2xl font-semibold">{titulo}</p>
      {texto && <p className="mx-auto mt-2 max-w-md text-sm text-suave">{texto}</p>}
      {children}
      <Link to="/app/desbloquear" className="btn-primario mt-6 px-7 py-3">Desbloquear el curso · {VENTA.precio}</Link>
    </div>
  )
}

// Botón pequeño con candado (para guías, retos, etc.)
export function BotonBloqueado({ texto = 'Desbloquear', className = '' }: { texto?: string; className?: string }) {
  return <Link to="/app/desbloquear" className={`btn-secundario ${className}`}>🔒 {texto}</Link>
}

// Ventana emergente de la vista previa: recuerda comprar cada pocos minutos
// y avisa cuando se acaba el tiempo de la persona (o vence la clave).
export function TemporizadorVistaPrevia() {
  const demo = useEsDemo()
  const { refreshProfile } = useAuth()
  const [fin, setFin] = useState<number | null>(null)
  const [aviso, setAviso] = useState<'recordatorio' | 'terminó' | null>(null)
  const [cierres, setCierres] = useState(0)

  // Cuándo termina la vista previa de esta persona
  useEffect(() => {
    if (!demo) return
    supabase.rpc('fin_vista_previa').then(({ data }) => setFin(data ? new Date(data as string).getTime() : null))
  }, [demo])

  // Recordatorio cada pocos minutos
  useEffect(() => {
    if (!demo || aviso) return
    const t = setTimeout(() => setAviso('recordatorio'), VISTA_PREVIA.avisoCadaMinutos * 60_000)
    return () => clearTimeout(t)
  }, [demo, aviso, cierres])

  // Fin del tiempo
  useEffect(() => {
    if (!demo || fin == null) return
    const t = setTimeout(() => setAviso('terminó'), Math.max(0, Math.min(fin - Date.now(), 2_000_000_000)))
    return () => clearTimeout(t)
  }, [demo, fin])

  if (!demo || !aviso) return null
  const termino = aviso === 'terminó'
  function cerrar() {
    setAviso(null)
    setCierres((c) => c + 1)
    if (termino) refreshProfile() // se cierra la vista previa
  }
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-4 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true" aria-labelledby="aviso-vp">
      <div className="tarjeta w-full max-w-md overflow-hidden shadow-2xl">
        <div className="fondo-noche px-6 pt-7 pb-6 text-center text-marfil">
          {termino ? <p className="text-4xl" aria-hidden="true">⏳</p> : <Roseton className="mx-auto h-16 w-16" grosor={1.1} />}
          <h2 id="aviso-vp" className="mt-2 text-3xl font-semibold text-marfil">{termino ? 'Tu vista previa terminó' : '¿Te está gustando el curso?'}</h2>
          <p className="mt-2 text-sm text-marfil/80">
            {termino
              ? 'Para seguir viendo las clases y desbloquear todo el contenido, completa tu pago.'
              : 'Esto es solo una muestra. Para desbloquear el contenido completo hay que realizar el pago.'}
          </p>
          <p className="font-titulo mt-3 text-4xl font-semibold text-dorado">{VENTA.precio}</p>
          <p className="text-xs text-marfil/70">{VENTA.descripcionPrecio}</p>
        </div>
        <div className="space-y-2 p-5">
          <a href={whatsappLink(PAGO.vistaPrevia)} target="_blank" rel="noreferrer" className="btn-primario w-full py-3 text-base">💬 Escribir por WhatsApp para comprar</a>
          <button onClick={cerrar} className="w-full py-2 text-sm text-suave hover:text-marca">{termino ? 'Cerrar' : 'Seguir viendo la muestra'}</button>
        </div>
      </div>
    </div>
  )
}

// Miniatura de una clase bloqueada, con candado encima.
// La imagen llega desde nuestro propio servidor (/api/miniatura), así el enlace del video no se revela.
// Si no está disponible, se usa una imagen decorativa.
export function MiniaturaBloqueada({ leccionId, grande = false }: { leccionId: string; grande?: boolean }) {
  const [fallo, setFallo] = useState(false)
  return (
    <div className="absolute inset-0 overflow-hidden bg-noche">
      {fallo ? (
        <div className="absolute inset-0 scale-125 bg-[url('/logo.webp')] bg-cover bg-center opacity-80 blur-lg" aria-hidden="true" />
      ) : (
        <img src={`/api/miniatura/${leccionId}`} alt="" loading="lazy" onError={() => setFallo(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-linear-to-t from-noche/50 via-transparent to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`flex items-center gap-2 rounded-full border border-white/30 bg-noche/55 font-semibold text-white shadow-lg backdrop-blur-md ${grande ? 'px-6 py-3 text-base' : 'px-3.5 py-1.5 text-xs'}`}>
          <span aria-hidden="true">🔒</span> Disponible al comprar
        </span>
      </div>
    </div>
  )
}
