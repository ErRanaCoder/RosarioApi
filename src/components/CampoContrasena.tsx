import { useState, type InputHTMLAttributes } from 'react'

// Campo de contraseña con botón para mostrar u ocultar lo que se escribe
export default function CampoContrasena(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [ver, setVer] = useState(false)
  return (
    <div className="relative">
      <input
        {...props}
        type={ver ? 'text' : 'password'}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={`campo pr-24 ${props.className ?? ''}`}
      />
      <button
        type="button"
        onClick={() => setVer((v) => !v)}
        className="absolute inset-y-0 right-2 my-auto h-8 rounded-full px-3 text-xs font-semibold text-marca hover:bg-marca-claro"
        aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {ver ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}
