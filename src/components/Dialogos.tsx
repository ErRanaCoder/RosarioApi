import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import CampoContrasena from './CampoContrasena'
import { Cruz } from './Decoracion'

// Ventanas propias de la app (en lugar de los avisos del navegador) y mensajes breves de confirmación

type Tono = 'normal' | 'peligro' | 'exito' | 'error'

type Pedido = {
  tipo: 'confirmar' | 'aviso' | 'pedir'
  titulo: string
  mensaje?: ReactNode
  tono?: Tono
  textoAceptar?: string
  textoCancelar?: string
  campo?: { etiqueta: string; placeholder?: string; contrasena?: boolean; minimo?: number }
  resolver: (valor: unknown) => void
}

type Toast = { id: number; texto: string; tono: Tono }

type Api = {
  confirmar: (o: { titulo: string; mensaje?: ReactNode; textoAceptar?: string; peligro?: boolean }) => Promise<boolean>
  aviso: (o: { titulo: string; mensaje?: ReactNode; tono?: Tono }) => Promise<void>
  pedir: (o: { titulo: string; mensaje?: ReactNode; etiqueta: string; placeholder?: string; contrasena?: boolean; minimo?: number; textoAceptar?: string }) => Promise<string | null>
  notificar: (texto: string, tono?: Tono) => void
}

const Ctx = createContext<Api | null>(null)

const iconos: Record<Tono, ReactNode> = { normal: <Cruz className="h-5 w-4" />, peligro: '!', exito: '✓', error: '!' }
const coloresIcono: Record<Tono, string> = {
  normal: 'bg-marca-claro text-marca',
  peligro: 'bg-red-100 text-red-700',
  exito: 'bg-green-100 text-green-700',
  error: 'bg-red-100 text-red-700',
}

export function DialogosProvider({ children }: { children: ReactNode }) {
  const [pedido, setPedido] = useState<Pedido | null>(null)
  const [valor, setValor] = useState('')
  const [toasts, setToasts] = useState<Toast[]>([])
  const aceptarRef = useRef<HTMLButtonElement>(null)

  const abrir = useCallback((p: Omit<Pedido, 'resolver'>) => new Promise<unknown>((resolver) => { setValor(''); setPedido({ ...p, resolver }) }), [])

  const api: Api = {
    confirmar: (o) => abrir({ tipo: 'confirmar', titulo: o.titulo, mensaje: o.mensaje, tono: o.peligro ? 'peligro' : 'normal', textoAceptar: o.textoAceptar ?? 'Sí, continuar', textoCancelar: 'Cancelar' }) as Promise<boolean>,
    aviso: (o) => abrir({ tipo: 'aviso', titulo: o.titulo, mensaje: o.mensaje, tono: o.tono ?? 'normal', textoAceptar: 'Entendido' }) as Promise<void>,
    pedir: (o) => abrir({ tipo: 'pedir', titulo: o.titulo, mensaje: o.mensaje, tono: 'normal', textoAceptar: o.textoAceptar ?? 'Guardar', textoCancelar: 'Cancelar', campo: { etiqueta: o.etiqueta, placeholder: o.placeholder, contrasena: o.contrasena, minimo: o.minimo } }) as Promise<string | null>,
    notificar: (texto, tono = 'exito') => {
      const id = Date.now() + Math.random()
      setToasts((t) => [...t, { id, texto, tono }])
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500)
    },
  }

  function cerrar(aceptado: boolean) {
    if (!pedido) return
    const r = pedido.tipo === 'confirmar' ? aceptado : pedido.tipo === 'pedir' ? (aceptado ? valor.trim() : null) : undefined
    pedido.resolver(r)
    setPedido(null)
  }

  useEffect(() => {
    if (!pedido) return
    if (pedido.tipo !== 'pedir') aceptarRef.current?.focus()
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(false) }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  const minimo = pedido?.campo?.minimo ?? 1
  const tono = pedido?.tono ?? 'normal'

  return (
    <Ctx.Provider value={api}>
      {children}

      {pedido && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-4 backdrop-blur-[2px] sm:items-center" onClick={() => cerrar(false)}>
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialogo-titulo"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => { e.preventDefault(); if (pedido.tipo !== 'pedir' || valor.trim().length >= minimo) cerrar(true) }}
            className="tarjeta w-full max-w-md p-6 shadow-xl"
          >
            <div className="flex items-start gap-4">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${coloresIcono[tono]}`}>{iconos[tono]}</span>
              <div className="min-w-0 flex-1">
                <h2 id="dialogo-titulo" className="text-2xl font-semibold leading-tight">{pedido.titulo}</h2>
                {pedido.mensaje && <div className="mt-2 text-sm text-suave">{pedido.mensaje}</div>}
              </div>
            </div>
            {pedido.campo && (
              <div className="mt-5">
                <label className="etiqueta" htmlFor="dialogo-campo">{pedido.campo.etiqueta}</label>
                {pedido.campo.contrasena ? (
                  <CampoContrasena id="dialogo-campo" autoFocus value={valor} onChange={(e) => setValor(e.target.value)} placeholder={pedido.campo.placeholder} minLength={minimo} autoComplete="new-password" />
                ) : (
                  <input id="dialogo-campo" autoFocus className="campo" value={valor} onChange={(e) => setValor(e.target.value)} placeholder={pedido.campo.placeholder} />
                )}
                {valor.length > 0 && valor.trim().length < minimo && <p className="mt-1 text-xs text-red-700">Mínimo {minimo} caracteres.</p>}
              </div>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {pedido.textoCancelar && <button type="button" className="btn-secundario" onClick={() => cerrar(false)}>{pedido.textoCancelar}</button>}
              <button
                ref={aceptarRef}
                type="submit"
                disabled={pedido.tipo === 'pedir' && valor.trim().length < minimo}
                className={tono === 'peligro' ? 'btn bg-red-700 text-white hover:bg-red-800' : 'btn-primario'}
              >
                {pedido.textoAceptar}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[110] flex flex-col items-center gap-2 px-4 md:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-lg ${t.tono === 'error' || t.tono === 'peligro' ? 'bg-red-700' : 'bg-tinta'}`}>
            <span>{t.tono === 'error' || t.tono === 'peligro' ? '!' : '✓'}</span>
            {t.texto}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export function useDialogos() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useDialogos debe usarse dentro de DialogosProvider')
  return ctx
}
