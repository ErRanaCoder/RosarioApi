# App de cursos de rosarios

Web app para vender y dar clases de rosarios: página de venta, cuentas individuales,
clases en video (YouTube), guías en PDF, retos, certificado con el nombre de la alumna
al completar el 100% de las clases, contacto, redes y un panel de administración.

**Costo mensual: $0.** Solo pagas el dominio (~US$10–30 al año) y la comisión de cada venta.

| Pieza | Servicio | Costo |
| --- | --- | --- |
| Página web | Cloudflare Pages (permite uso comercial) | Gratis |
| Cuentas, base de datos y PDFs | Supabase, plan Free | Gratis |
| Videos | YouTube (no listados) | Gratis |
| Cobros | Link de pago de Mercado Pago | Solo comisión por venta |
| Dominio | Cloudflare Registrar (.com) o Akky/Namecheap (.com.mx) | ~US$10–30 al año |

## Cómo publicarla (una sola vez, ~1 hora)

### 1. Base de datos en Supabase
1. Crea una cuenta en https://supabase.com y un proyecto nuevo (región: la más cercana, p. ej. East US).
2. Abre **SQL Editor**, pega todo `supabase/schema.sql` y pulsa **Run**.
3. (Opcional) Pega `supabase/seed.sql` y pulsa **Run** para tener un curso y retos de ejemplo.
4. En **Authentication → Sign In / Providers → Email**, desactiva **Confirm email**.
   El plan gratis solo manda unos pocos correos por hora; así tus clientas se registran al instante.
   (El acceso al contenido igual depende de que tú las actives.)
5. En **Authentication → URL Configuration** pon tu dirección final en **Site URL**
   (por ejemplo `https://tudominio.com`) y agrégala también en **Redirect URLs**.
6. En **Project Settings → API** copia **Project URL** y **anon public key**.

### 2. Publicar la página en Cloudflare Pages
1. Sube este código a un repositorio de GitHub.
2. En https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git**, elige el repositorio.
3. Configuración de compilación:
   - Framework preset: **Vite** (o ninguno)
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Variables de entorno: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (las del paso 1.6)
4. Pulsa **Save and Deploy**. Tendrás un link tipo `tu-proyecto.pages.dev`.

### 3. Volverte administradora
1. Entra a tu página, pulsa **Entrar → No tengo cuenta** y regístrate con tu correo.
2. En Supabase → SQL Editor ejecuta `supabase/make-admin.sql` cambiando el correo por el tuyo.
3. Recarga la página: verás el menú **Admin**.

### 4. Cargar tu contenido (desde /admin)
- **Cursos y clases:** crea módulos y pega el link de YouTube de cada clase. En YouTube deja cada video como "No listado" o "Público" y con "Permitir insertar" activado.
- **PDFs:** sube tus guías y bonos (máx. 50 MB cada uno en el plan gratis).
- **Retos:** escribe los retos.

### 5. Personalizar marca y datos
- Nombre, instructora, precio, link de pago, WhatsApp, correo y redes: `src/config.ts`.
- Colores y tipografías: el bloque `@theme` de `src/index.css`.
- Logo o firma: pon el archivo en `public/` y cambia `logo` en `src/config.ts`.
Cada cambio que subas a GitHub se publica solo en 1–2 minutos.

### 6. Conectar tu dominio
- En Cloudflare Pages → tu proyecto → **Custom domains → Set up a domain**.
- Si compras el dominio en Cloudflare, se conecta solo. Si lo compras en otro lado, Cloudflare te dice qué registro DNS poner.
- Después actualiza **Site URL** en Supabase (paso 1.5).

## Cómo se vende y se da acceso
1. La clienta paga con el link de Mercado Pago.
2. Crea su cuenta en la página con su correo.
3. Te manda el comprobante y su correo por WhatsApp.
4. Tú pegas su correo en **Admin → Alumnas → Dar acceso**. Al instante ve todo.
   (También puedes agregar el correo antes de que se registre: tendrá acceso en cuanto cree su cuenta.)
Para quitar el acceso a alguien, pulsa "Activo · quitar".

## Límites del plan gratis a tener en cuenta
- Supabase pausa el proyecto si pasa **7 días sin ninguna visita**; se reactiva con un clic desde el panel. Con alumnas activas no pasa.
- Supabase gratis: 500 MB de base de datos, 1 GB de archivos (PDFs) y 50,000 usuarias activas al mes.
- Correos de "olvidé mi contraseña": el servidor de correo gratuito de Supabase manda pocos por hora. Si crece la demanda, conecta un SMTP gratuito (Resend o Brevo) en **Authentication → Emails → SMTP Settings**.
- Los videos de YouTube "no listados" los puede ver cualquiera que tenga el link. Si después quieres protegerlos, se pueden pasar a Bunny Stream (~US$1–5 al mes).

## Seguridad
- Todo el contenido está protegido en la base de datos (Row Level Security): sin acceso activo no se pueden leer clases, PDFs ni retos, aunque alguien conozca la dirección.
- Una alumna no puede darse acceso ni volverse admin; solo puede cambiar su nombre.
- La "anon key" es pública por diseño. **Nunca** pongas la "service_role key" en la página.

## Para programadores
```bash
# Los datos públicos de Supabase están en .env.production
npm install
npm run dev            # http://localhost:5173
npm run build          # genera dist/
```
Stack: React 19 + Vite + TypeScript + Tailwind CSS 4 + Supabase + jsPDF.
