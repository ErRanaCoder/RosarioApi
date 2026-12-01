import { useEffect, useState } from 'react'
import { Cargando, ErrorBox } from '../../components/Layout'
import { supabase } from '../../lib/supabase'
import type { ContactMessage } from '../../lib/types'

export default function Mensajes() {
  const [items, setItems] = useState<ContactMessage[] | null>(null)
  const [error, setError] = useState<unknown>(null)
  useEffect(() => {
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false })
      .then(({ data, error }) => (error ? setError(error) : setItems(data as ContactMessage[])))
  }, [])
  if (error) return <ErrorBox error={error} />
  if (!items) return <Cargando />
  if (!items.length) return <p className="tarjeta p-6 text-suave">Todavía no hay mensajes.</p>
  return (
    <div className="space-y-3">
      {items.map((m) => (
        <div key={m.id} className="tarjeta p-5">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <p><b>{m.name}</b> · <a className="text-marca underline" href={`mailto:${m.email}`}>{m.email}</a></p>
            <p className="text-suave">{new Date(m.created_at).toLocaleString('es-MX')}</p>
          </div>
          <p className="mt-2 text-sm whitespace-pre-line">{m.message}</p>
        </div>
      ))}
    </div>
  )
}
