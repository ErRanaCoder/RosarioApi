import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth, useEsDemo } from '../auth/AuthProvider'
import { Cargando, ErrorBox, ProgressBar, Regresar } from '../components/Layout'
import { useDialogos } from '../components/Dialogos'
import { loadChallenges } from '../lib/data'
import { supabase } from '../lib/supabase'
import { borrarFoto, guardarFoto, leerFotos, reducirFoto } from '../lib/fotosLocales'
import type { Challenge } from '../lib/types'
import { Encabezado } from '../components/Decoracion'
import { BotonBloqueado } from '../components/VistaPrevia'

export default function Retos() {
  const { session } = useAuth()
  const userId = session!.user.id
  const dlg = useDialogos()
  const demo = useEsDemo()
  const [items, setItems] = useState<Challenge[] | null>(null)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [fotos, setFotos] = useState<Record<string, Blob>>({})
  const [error, setError] = useState<unknown>(null)
  const input = useRef<HTMLInputElement>(null)
  const [paraReto, setParaReto] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([loadChallenges(), supabase.from('challenge_progress').select('challenge_id').eq('user_id', userId)])
      .then(async ([c, p]) => {
        setFotos(await leerFotos(userId, c.map((x) => x.id)))
        setItems(c)
        setDone(new Set((p.data ?? []).map((r) => r.challenge_id as string)))
      })
      .catch(setError)
  }, [userId])

  // URLs para mostrar las fotos guardadas en el dispositivo
  const urls = useMemo(() => Object.fromEntries(Object.entries(fotos).map(([k, b]) => [k, URL.createObjectURL(b)])), [fotos])
  useEffect(() => () => Object.values(urls).forEach((u) => URL.revokeObjectURL(u)), [urls])

  function elegirFoto(id: string) {
    setParaReto(id)
    input.current?.click()
  }

  async function fotoElegida(archivo: File | undefined) {
    const id = paraReto
    if (input.current) input.current.value = ''
    if (!archivo || !id) return
    if (!archivo.type.startsWith('image/')) { dlg.notificar('Elige una foto (JPG o PNG)', 'error'); return }
    try {
      const foto = await reducirFoto(archivo)
      await guardarFoto(userId, id, foto)
      setFotos((f) => ({ ...f, [id]: foto }))
      dlg.notificar('Foto lista. Ya puedes completar el reto')
    } catch {
      await dlg.aviso({ titulo: 'No se pudo guardar la foto', mensaje: 'Tu navegador no permite guardar fotos (por ejemplo, en modo incógnito). Prueba en una ventana normal.', tono: 'error' })
    }
  }

  async function completar(id: string, value: boolean) {
    if (value && !fotos[id]) { elegirFoto(id); return }
    setDone((prev) => { const n = new Set(prev); if (value) n.add(id); else n.delete(id); return n })
    const { error } = value
      ? await supabase.from('challenge_progress').upsert({ user_id: userId, challenge_id: id }, { onConflict: 'user_id,challenge_id', ignoreDuplicates: true })
      : await supabase.from('challenge_progress').delete().eq('user_id', userId).eq('challenge_id', id)
    if (error) setError(error)
    else if (value) dlg.notificar('🏅 ¡Reto completado!')
  }

  async function quitarFoto(id: string) {
    const ok = await dlg.confirmar({
      titulo: 'Quitar foto',
      mensaje: done.has(id) ? 'Se borrará la foto de este dispositivo y el reto volverá a quedar pendiente.' : 'Se borrará la foto de este dispositivo.',
      textoAceptar: 'Quitar foto',
      peligro: true,
    })
    if (!ok) return
    try { await borrarFoto(userId, id) } catch { /* nada que borrar */ }
    setFotos((f) => { const n = { ...f }; delete n[id]; return n })
    if (done.has(id)) await completar(id, false)
  }

  if (error) return <ErrorBox error={error} />
  if (!items) return <Cargando />
  return (
    <div>
      <div><Regresar /></div>
      <Encabezado etiqueta="Práctica" titulo="Retos" texto="Pon en práctica lo que aprendes. Para completar un reto, sube una foto del rosario que hiciste." />
      <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-plata-claro px-3 py-1 text-xs text-suave">🔒 Tus fotos se guardan solo en este celular o computadora. Nadie más puede verlas.</p>
      <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => fotoElegida(e.target.files?.[0])} />

      {items.length > 0 && (
        <div className="tarjeta mt-6 p-5">
          <p className="text-sm"><b>{done.size}</b> de {items.length} retos completados</p>
          <div className="mt-2"><ProgressBar value={done.size / items.length} /></div>
        </div>
      )}
      {items.length === 0 && <p className="tarjeta mt-6 p-6 text-suave">Pronto habrá retos disponibles.</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c, i) => {
          const hecho = done.has(c.id)
          const foto = urls[c.id]
          return (
            <div key={c.id} className={`tarjeta flex flex-col overflow-hidden ${hecho ? 'border-oro' : ''}`}>
              {c.image_url && <img src={c.image_url} alt="" className="aspect-video w-full object-cover" />}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-wide text-oro uppercase">Reto {i + 1}</p>
                  {hecho && <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">🏅 Completado</span>}
                </div>
                <p className="font-titulo mt-1 text-xl font-semibold">{c.title}</p>
                {c.description && <p className="mt-1 text-sm whitespace-pre-line text-suave">{c.description}</p>}

                {demo ? (
                  <div className="mt-4 flex flex-1 flex-col justify-end">
                    <p className="mb-2 text-xs text-suave">Sube tu foto y completa retos al comprar el curso.</p>
                    <BotonBloqueado texto="Disponible al comprar" className="w-full" />
                  </div>
                ) : (<>
                <div className="mt-4 flex-1">
                  {foto ? (
                    <div className="overflow-hidden rounded-xl border border-linea">
                      <img src={foto} alt={`Mi rosario del reto ${i + 1}`} className="aspect-square w-full object-cover" />
                      <div className="flex justify-between gap-2 bg-crema px-3 py-2 text-xs">
                        <button className="font-semibold text-marca hover:underline" onClick={() => elegirFoto(c.id)}>Cambiar foto</button>
                        <button className="text-suave hover:text-red-700" onClick={() => quitarFoto(c.id)}>Quitar</button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => elegirFoto(c.id)}
                      className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-oro bg-oro-claro/60 px-4 py-6 text-center transition hover:bg-oro-claro"
                    >
                      <span className="text-3xl" aria-hidden="true">📷</span>
                      <span className="mt-1 font-semibold text-marca">Subir foto de mi rosario</span>
                      <span className="text-xs text-suave">{hecho ? 'Este reto ya está completado; puedes agregar tu foto' : 'Necesaria para completar el reto'}</span>
                    </button>
                  )}
                </div>

                {hecho ? (
                  <button onClick={() => completar(c.id, false)} className="mt-4 text-xs text-suave hover:text-marca">Desmarcar reto</button>
                ) : (
                  <button onClick={() => completar(c.id, true)} disabled={!foto} className="btn-primario mt-4">
                    {foto ? '¡Lo completé!' : 'Sube tu foto para completarlo'}
                  </button>
                )}
                </>)}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
