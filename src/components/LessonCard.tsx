import { Link } from 'react-router-dom'
import type { Lesson } from '../lib/types'
import { youtubeThumb } from '../lib/youtube'

export default function LessonCard({ lesson, number, visto }: { lesson: Lesson; number: string; visto: boolean }) {
  const thumb = youtubeThumb(lesson.youtube_url)
  return (
    <Link to={lesson.bloqueada ? '/app/desbloquear' : `/app/clase/${lesson.id}`} className="tarjeta group block w-60 shrink-0 overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-video bg-marca-claro">
        {lesson.bloqueada && <span className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-noche/80 text-marfil"><span className="text-2xl">🔒</span><span className="mt-1 text-xs">Disponible al comprar</span></span>}
        {thumb && <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />}
        {visto && <span className="absolute top-2 right-2 rounded-full bg-marca px-2 py-0.5 text-xs font-semibold text-white">✓ Vista</span>}
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold leading-snug group-hover:text-marca">Clase {number} · {lesson.title}</p>
        <span className="chip mt-2">{lesson.level}</span>
      </div>
    </Link>
  )
}
