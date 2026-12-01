// Fotos de los retos guardadas SOLO en el dispositivo de la alumna (IndexedDB del navegador).
// No se suben a ningún servidor: ni la administradora ni nadie más puede verlas.

const BD = 'rosarios-fotos'
const ALMACEN = 'retos'

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, mal) => {
    const r = indexedDB.open(BD, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(ALMACEN)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => mal(r.error)
  })
}

async function operar<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await abrir()
  return new Promise((ok, mal) => {
    const tx = db.transaction(ALMACEN, modo)
    const req = fn(tx.objectStore(ALMACEN))
    tx.oncomplete = () => { ok(req.result as T); db.close() }
    tx.onerror = () => { mal(tx.error); db.close() }
  })
}

const clave = (usuaria: string, reto: string) => `${usuaria}:${reto}`

export const guardarFoto = (usuaria: string, reto: string, foto: Blob) => operar<void>('readwrite', (s) => s.put(foto, clave(usuaria, reto)))
export const borrarFoto = (usuaria: string, reto: string) => operar<void>('readwrite', (s) => s.delete(clave(usuaria, reto)))
export async function leerFotos(usuaria: string, retos: string[]): Promise<Record<string, Blob>> {
  const res: Record<string, Blob> = {}
  try {
    for (const r of retos) {
      const b = await operar<Blob | undefined>('readonly', (s) => s.get(clave(usuaria, r)))
      if (b) res[r] = b
    }
  } catch { /* el navegador no permite guardar fotos (modo incógnito, etc.) */ }
  return res
}

// Reduce la foto a máximo 1200 px para que ocupe poco espacio en el teléfono
export async function reducirFoto(archivo: File): Promise<Blob> {
  const url = URL.createObjectURL(archivo)
  try {
    const img = await new Promise<HTMLImageElement>((ok, mal) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = () => mal(new Error('No se pudo leer la imagen'))
      i.src = url
    })
    const escala = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * escala)
    c.height = Math.round(img.naturalHeight * escala)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise<Blob>((ok) => c.toBlob((b) => ok(b ?? archivo), 'image/jpeg', 0.85))
  } finally {
    URL.revokeObjectURL(url)
  }
}
