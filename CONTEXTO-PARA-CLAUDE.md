# Contexto para Claude

Copia y pega este texto en Claude (adjuntando este zip o abriendo esta carpeta) para continuar el proyecto.

---

Hola Claude. Te comparto mi proyecto: una web app para vender un curso de elaboración de rosarios artesanales. Vendo en México (pesos) y quiero el costo mínimo: no uso Lovable.

**Qué ya está hecho (el código de esta carpeta):**
- React 19 + Vite + TypeScript + Tailwind CSS 4, con Supabase (plan gratis) para cuentas, base de datos y PDFs.
- Se publicará en Cloudflare Pages (gratis y permite uso comercial). Solo pagaré el dominio.
- Página de venta pública con precio (pago único, acceso de por vida), temario, preguntas frecuentes y botón de pago con un link de Mercado Pago.
- Acceso individual: cada clienta crea su cuenta con correo y contraseña. Yo activo su acceso pegando su correo en el panel /admin (tabla `allowed_emails`). Todo el contenido está protegido con Row Level Security.
- Secciones: Inicio con progreso, Clases (videos de YouTube por módulo y nivel), Guías y PDFs, Retos, Certificado (PDF con el nombre de la alumna al completar el 100% de las clases, "sin validez oficial"), Mi perfil, Contacto y redes sociales.
- Panel /admin: activar o quitar acceso a alumnas y ver su avance; crear, editar y reordenar cursos, módulos, clases, PDFs y retos; leer mensajes de contacto.
- La base de datos está en `supabase/schema.sql` (se puede volver a ejecutar), datos de ejemplo en `supabase/seed.sql` y `supabase/make-admin.sql` me vuelve admin.
- El nombre de la marca, precio, link de pago, WhatsApp, correo y redes están en `src/config.ts`; los colores en `src/index.css`. Por ahora son provisionales ("Taller de Rosarios").
- La guía de publicación paso a paso está en `README.md`.

**Datos que todavía no tengo:** nombre final de la marca, logo y firma, dominio, precio, link de Mercado Pago, WhatsApp, correo y redes sociales.

**Lo que sigue:**
1. Subir este código a mi repositorio de GitHub: https://github.com/ErRanaCoder/RosarioApi
2. Crear el proyecto en Supabase y ejecutar `supabase/schema.sql`.
3. Publicar en Cloudflare Pages con las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Volverme admin, cargar mis videos de YouTube (tengo permiso de las creadoras), PDFs y retos.
5. Comprar y conectar el dominio.

Guíame paso a paso en español, con instrucciones sencillas porque no soy programadora. Empecemos por el paso 1.
