import { useState, type FormEvent } from 'react'
import { CONTACTO, REDES, whatsappLink } from '../config'
import { supabase } from '../lib/supabase'

export default function Contacto() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [estado, setEstado] = useState<'' | 'enviando' | 'ok' | 'error'>('')
  async function enviar(e: FormEvent) {
    e.preventDefault()
    setEstado('enviando')
    const { error } = await supabase.from('contact_messages').insert(form)
    setEstado(error ? 'error' : 'ok')
    if (!error) setForm({ name: '', email: '', message: '' })
  }
  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-4 py-14 md:grid-cols-2">
      <div>
        <h1 className="text-4xl font-semibold">Contacto</h1>
        <p className="mt-3 text-suave">¿Tienes dudas sobre el curso o tu acceso? Escríbenos.</p>
        <div className="mt-6 space-y-3">
          <a className="btn-primario w-full py-3" href={whatsappLink('Hola, tengo una pregunta sobre el curso')} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
          {CONTACTO.correo && <a className="btn-secundario w-full py-3" href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a>}
        </div>
        <p className="mt-8 font-semibold">Redes sociales</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {REDES.map((r) => <a key={r.nombre} href={r.url} target="_blank" rel="noreferrer" className="chip">{r.nombre}</a>)}
        </div>
      </div>
      <form onSubmit={enviar} className="tarjeta space-y-4 p-6">
        <div><label className="etiqueta">Nombre</label><input className="campo" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="etiqueta">Correo</label><input type="email" className="campo" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className="etiqueta">Mensaje</label><textarea className="campo min-h-32" required maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
        <button className="btn-primario w-full" disabled={estado === 'enviando'}>Enviar mensaje</button>
        {estado === 'ok' && <p className="text-sm text-marca">¡Gracias! Te responderemos pronto.</p>}
        {estado === 'error' && <p className="text-sm text-red-700">No se pudo enviar. Intenta por WhatsApp.</p>}
      </form>
    </main>
  )
}
