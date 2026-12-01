import { esConClave, useAuth } from '../auth/AuthProvider'
import { useDialogos } from './Dialogos'

// Cerrar sesión. Si la alumna entró con clave, se le avisa que su avance está guardado en este dispositivo.
export function useSalir() {
  const { session, signOut } = useAuth()
  const dlg = useDialogos()
  return async () => {
    if (esConClave(session)) {
      const ok = await dlg.confirmar({
        titulo: '¿Cerrar sesión?',
        mensaje: <>Tu avance está guardado en este celular o computadora. Si cierras sesión, para volver a entrar necesitarás tu nombre y la clave, y <b>tu avance de clases empezará de nuevo</b>.</>,
        textoAceptar: 'Sí, cerrar sesión',
        peligro: true,
      })
      if (!ok) return false
    }
    await signOut()
    return true
  }
}
