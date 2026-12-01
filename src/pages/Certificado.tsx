import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth, useEsDemo } from '../auth/AuthProvider'
import { Cargando, ErrorBox, ProgressBar, Regresar } from '../components/Layout'
import { lessonsOf } from '../lib/data'
import { supabase } from '../lib/supabase'
import { useCursos } from '../lib/useCursos'
import { Encabezado } from '../components/Decoracion'
import { Bloqueado } from '../components/VistaPrevia'

export default function Certificado() {
  const { profile, refreshProfile } = useAuth()
  const { courses, done, error } = useCursos()
  const [nombre, setNombre] = useState(profile?.full_name ?? '')
  const demo = useEsDemo()
  if (demo) return (
    <div className="mx-auto max-w-3xl">
      <div><Regresar /></div>
      <Encabezado etiqueta="Reconocimiento" titulo="Tu certificado" />
      <Bloqueado texto="Al comprar el curso y completar todas las clases, descargas un certificado con tu nombre." />
    </div>
  )
  if (error) return <ErrorBox error={error} />
  if (!courses) return <Cargando />

  async function descargar(curso: string) {
    const limpio = nombre.trim()
    if (!limpio) return
    if (limpio !== profile?.full_name) {
      await supabase.from('profiles').update({ full_name: limpio }).eq('id', profile!.id)
      refreshProfile()
    }
    // El generador de PDF se carga solo cuando se necesita
    const { descargarCertificado } = await import('../lib/certificado')
    await descargarCertificado(limpio, curso, new Date())
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div><Regresar /></div>
      <Encabezado etiqueta="Reconocimiento" titulo="Tu certificado" texto="Se libera al completar el 100% de las clases del curso." />
      {courses.map((c) => {
        const all = lessonsOf(c)
        const vistas = all.filter((l) => done.has(l.id)).length
        const listo = all.length > 0 && vistas === all.length
        return (
          <div key={c.id} className="tarjeta mt-6 p-6">
            <p className="font-titulo text-2xl font-semibold">{c.title}</p>
            <div className="mt-3"><ProgressBar value={all.length ? vistas / all.length : 0} /></div>
            <p className="mt-2 text-sm text-suave">{vistas} de {all.length} clases vistas</p>
            {listo ? (
              <div className="mt-6 rounded-xl bg-oro-claro p-5">
                <p className="font-semibold">🎉 ¡Felicidades! Terminaste el curso.</p>
                <label className="etiqueta mt-4" htmlFor={`n-${c.id}`}>Confirma cómo quieres que aparezca tu nombre</label>
                <input id={`n-${c.id}`} className="campo" value={nombre} onChange={(e) => setNombre(e.target.value)} />
                <button className="btn-primario mt-4 w-full py-3" disabled={!nombre.trim()} onClick={() => descargar(c.title)}>Descargar certificado (PDF)</button>
              </div>
            ) : (
              <p className="mt-4 text-sm">
                Te faltan <b>{all.length - vistas}</b> clases.{' '}
                <Link className="font-semibold text-marca underline" to="/app/clases">Seguir aprendiendo</Link>
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
