import TablaEditor from './TablaEditor'

export default function ContenidoRetos() {
  return (
    <TablaEditor
      tabla="challenges" titulo="Retos"
      campos={[
        { name: 'title', label: 'Título del reto', required: true },
        { name: 'description', label: 'Descripción e instrucciones', type: 'textarea' },
        { name: 'image_url', label: 'Imagen (link, opcional)', type: 'url' },
      ]}
      resumen={(r) => <span>✦ {String(r.title)}</span>}
    />
  )
}
