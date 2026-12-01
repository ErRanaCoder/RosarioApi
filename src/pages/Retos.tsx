import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { Cargando, ErrorBox, ProgressBar, Regresar } from '../components/Layout'
import { loadChallenges } from '../lib/data'
import { supabase } from '../lib/supabase'
import type { Challenge } from '../lib/types'

export default function Retos() {
  const { session } = useAuth()
  const userId = session!.user.id
  const [items, setItems] = useState<Challenge[] | null>(null)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    Promise.all([loadChallenges(), supabase.from('challenge_progress').select('challenge_id').eq('user_id', userId)])
      .then(([c, p]) => { setItems(c); setDone(new Set((p.data ?? []).map((r) => r.challenge_id as string))) })
      .catch(setError)
  }, [userId])

  async function toggle(id: string) {
    const value = !done.has(id)
    setDone((prev) => { const n = new Set(prev); if (value) n.add(id); else n.delete(id); return n })
    const { error } = value
      ? await supabase.from('challenge_progress').upsert({ user_id: userId, challenge_id: id }, { onConflict: 'user_id,challenge_id', ignoreDuplicates: true })
      : await supabase.from('challenge_progress').delete().eq('user_id', userId).eq('challenge_id', id)
    if (error) setError(error)
  }

  if (error) return <ErrorBox error={error} />
  if (!items) return <Cargando />
  return (
    <div>
      <div><Regresar /></div>
      <h1 className="text-4xl font-semibold">Retos</h1>
      <p className="mt-1 text-suave">Pon en práctica lo que aprendes. Marca cada reto cuando lo termines.</p>
      {items.length > 0 && (
        <div className="tarjeta mt-6 p-5">
          <p className="text-sm"><b>{done.size}</b> de {items.length} retos completados</p>
          <div className="mt-2"><ProgressBar value={done.size / items.length} /></div>
        </div>
      )}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c, i) => {
          const hecho = done.has(c.id)
          return (
            <div key={c.id} className={`tarjeta flex flex-col overflow-hidden ${hecho ? 'border-marca' : ''}`}>
              {c.image_url && <img src={c.image_url} alt="" className="aspect-video w-full object-cover" />}
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold tracking-wide text-oro uppercase">Reto {i + 1}</p>
                <p className="font-titulo mt-1 text-xl font-semibold">{c.title}</p>
                {c.description && <p className="mt-1 flex-1 text-sm whitespace-pre-line text-suave">{c.description}</p>}
                <button onClick={() => toggle(c.id)} className={`mt-4 ${hecho ? 'btn-secundario' : 'btn-primario'}`}>
                  {hecho ? '🏅 ¡Completado! (desmarcar)' : '¡Lo completé!'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
