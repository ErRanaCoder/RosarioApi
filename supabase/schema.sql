-- =====================================================================
-- Base de datos de la app de rosarios
-- Cómo usarlo: en Supabase abre "SQL Editor", pega TODO este archivo y
-- pulsa "Run". Se puede volver a ejecutar sin perder datos.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Tablas ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'alumna' check (role in ('alumna', 'admin')),
  has_access boolean not null default false,
  created_at timestamptz not null default now()
);

-- Correos de clientas que ya pagaron (los agrega la admin desde el panel)
create table if not exists public.allowed_emails (
  email text primary key,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  description text,
  level text not null default 'Principiante' check (level in ('Principiante', 'Intermedio', 'Avanzado')),
  youtube_url text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  file_path text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.challenge_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, challenge_id)
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 200),
  email text not null check (char_length(email) <= 320),
  message text not null check (char_length(message) <= 2000),
  created_at timestamptz not null default now()
);

-- ---------- Funciones de permisos ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.has_access() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and (has_access or role = 'admin'));
$$;

-- Al registrarse: crea su perfil y le da acceso si su correo ya está en la lista de pagos
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name, has_access)
  values (
    new.id,
    lower(new.email),
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    exists (select 1 from allowed_emails where email = lower(new.email))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Al agregar o quitar un correo de la lista, se activa o desactiva su acceso
create or replace function public.sync_access() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.email := lower(trim(new.email));
    update profiles set has_access = true where email = new.email;
    return new;
  else
    update profiles set has_access = false where email = old.email;
    return old;
  end if;
end;
$$;

drop trigger if exists allowed_emails_insert on public.allowed_emails;
create trigger allowed_emails_insert before insert on public.allowed_emails
  for each row execute function public.sync_access();
drop trigger if exists allowed_emails_delete on public.allowed_emails;
create trigger allowed_emails_delete after delete on public.allowed_emails
  for each row execute function public.sync_access();

-- Una alumna puede cambiar su nombre, pero no su rol, su acceso ni su correo
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() then
    new.role := old.role;
    new.has_access := old.has_access;
    new.email := old.email;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

-- Resumen público del temario para la página de venta (sin links de video)
create or replace function public.course_summary()
returns table (course_id uuid, title text, description text, modules text[], lessons int)
language sql stable security definer set search_path = public as $$
  select c.id, c.title, c.description,
    coalesce((select array_agg(m.title order by m.position) from modules m where m.course_id = c.id), '{}'),
    (select count(*)::int from lessons l join modules m on m.id = l.module_id where m.course_id = c.id)
  from courses c order by c.position;
$$;
grant execute on function public.course_summary() to anon, authenticated;

-- ---------- Seguridad por filas (RLS) ----------
alter table public.profiles enable row level security;
alter table public.allowed_emails enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.resources enable row level security;
alter table public.challenges enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.challenge_progress enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "perfil propio o admin" on public.profiles;
create policy "perfil propio o admin" on public.profiles for select using (id = auth.uid() or is_admin());
drop policy if exists "editar perfil propio o admin" on public.profiles;
create policy "editar perfil propio o admin" on public.profiles for update using (id = auth.uid() or is_admin());

drop policy if exists "solo admin" on public.allowed_emails;
create policy "solo admin" on public.allowed_emails for all using (is_admin()) with check (is_admin());

-- Contenido del curso: lo leen quienes tienen acceso; solo la admin lo modifica
do $$
declare t text;
begin
  foreach t in array array['courses', 'modules', 'lessons', 'resources', 'challenges'] loop
    execute format('drop policy if exists "leer con acceso" on public.%I', t);
    execute format('create policy "leer con acceso" on public.%I for select using (has_access())', t);
    execute format('drop policy if exists "admin modifica" on public.%I', t);
    execute format('create policy "admin modifica" on public.%I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- Progreso: cada alumna ve y marca el suyo; la admin ve el de todas
do $$
declare t text;
begin
  foreach t in array array['lesson_progress', 'challenge_progress'] loop
    execute format('drop policy if exists "ver progreso" on public.%I', t);
    execute format('create policy "ver progreso" on public.%I for select using (user_id = auth.uid() or is_admin())', t);
    execute format('drop policy if exists "marcar progreso" on public.%I', t);
    execute format('create policy "marcar progreso" on public.%I for insert with check (user_id = auth.uid() and has_access())', t);
    execute format('drop policy if exists "desmarcar progreso" on public.%I', t);
    execute format('create policy "desmarcar progreso" on public.%I for delete using (user_id = auth.uid())', t);
  end loop;
end $$;

drop policy if exists "cualquiera escribe" on public.contact_messages;
create policy "cualquiera escribe" on public.contact_messages for insert to anon, authenticated with check (true);
drop policy if exists "admin lee mensajes" on public.contact_messages;
create policy "admin lee mensajes" on public.contact_messages for select using (is_admin());
drop policy if exists "admin borra mensajes" on public.contact_messages;
create policy "admin borra mensajes" on public.contact_messages for delete using (is_admin());

-- ---------- Archivos PDF (almacenamiento privado) ----------
insert into storage.buckets (id, name, public)
values ('pdfs', 'pdfs', false)
on conflict (id) do update set public = false;

drop policy if exists "pdfs leer con acceso" on storage.objects;
create policy "pdfs leer con acceso" on storage.objects for select
  using (bucket_id = 'pdfs' and public.has_access());
drop policy if exists "pdfs admin sube" on storage.objects;
create policy "pdfs admin sube" on storage.objects for insert
  with check (bucket_id = 'pdfs' and public.is_admin());
drop policy if exists "pdfs admin edita" on storage.objects;
create policy "pdfs admin edita" on storage.objects for update
  using (bucket_id = 'pdfs' and public.is_admin());
drop policy if exists "pdfs admin borra" on storage.objects;
create policy "pdfs admin borra" on storage.objects for delete
  using (bucket_id = 'pdfs' and public.is_admin());

-- ---------- Permisos (ver también fix-permisos.sql) ----------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant insert on public.contact_messages to anon;
grant execute on all functions in schema public to anon, authenticated;

-- Crea el perfil de la usuaria actual si no existe (cuentas creadas antes que la base de datos)
create or replace function public.ensure_profile() returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name, has_access)
  select u.id, lower(u.email), nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
         exists (select 1 from allowed_emails a where a.email = lower(u.email))
  from auth.users u where u.id = auth.uid()
  on conflict (id) do nothing;
end;
$$;
revoke execute on function public.ensure_profile() from anon;
grant execute on function public.ensure_profile() to authenticated;

-- Que PostgREST vea los cambios de inmediato
notify pgrst, 'reload schema';

-- Nombre original de cada PDF (para mostrarlo y descargarlo con ese nombre)
alter table public.resources add column if not exists file_name text;
notify pgrst, 'reload schema';

-- ---------- Contraseña nueva desde el panel admin ----------
create or replace function public.admin_set_password(target_email text, new_password text)
returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not is_admin() then raise exception 'Solo la administradora puede hacer esto'; end if;
  if char_length(coalesce(new_password, '')) < 6 then raise exception 'La contraseña debe tener al menos 6 caracteres'; end if;
  update auth.users
     set encrypted_password = crypt(new_password, gen_salt('bf')), updated_at = now()
   where lower(email) = lower(trim(target_email));
  get diagnostics n = row_count;
  return n > 0;
end;
$$;
revoke execute on function public.admin_set_password(text, text) from public, anon;
grant execute on function public.admin_set_password(text, text) to authenticated;
notify pgrst, 'reload schema';

-- ---------- Eliminar cuentas desde el panel admin ----------
create or replace function public.admin_delete_user(target_email text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not is_admin() then raise exception 'Solo la administradora puede hacer esto'; end if;
  if exists (select 1 from profiles where lower(email) = lower(trim(target_email)) and role = 'admin') then
    raise exception 'No se puede eliminar una cuenta de administradora';
  end if;
  delete from allowed_emails where email = lower(trim(target_email));
  delete from auth.users where lower(email) = lower(trim(target_email));
  get diagnostics n = row_count;
  delete from profiles where lower(email) = lower(trim(target_email));
  return n > 0;
end;
$$;
revoke execute on function public.admin_delete_user(text) from public, anon;
grant execute on function public.admin_delete_user(text) to authenticated;
notify pgrst, 'reload schema';

-- ==========================================================
-- Claves de acceso que da la administradora
create table if not exists public.access_keys (
  id uuid primary key default gen_random_uuid(),
  clave text not null,
  nota text,
  activa boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists access_keys_clave_unica on public.access_keys (lower(trim(clave)));

-- Cada alumna que entra con clave queda ligada a esa clave
alter table public.profiles add column if not exists key_id uuid references public.access_keys(id) on delete set null;

grant select, insert, update, delete on public.access_keys to authenticated;
alter table public.access_keys enable row level security;
drop policy if exists "solo admin claves" on public.access_keys;
create policy "solo admin claves" on public.access_keys for all using (is_admin()) with check (is_admin());

-- Las cuentas que entran con clave no tienen correo: el perfil se crea con correo vacío
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name, has_access)
  values (
    new.id,
    coalesce(lower(new.email), ''),
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    new.email is not null and exists (select 1 from allowed_emails where email = lower(new.email))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.ensure_profile() returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name, has_access)
  select u.id, coalesce(lower(u.email), ''), nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
         u.email is not null and exists (select 1 from allowed_emails a where a.email = lower(u.email))
  from auth.users u where u.id = auth.uid()
  on conflict (id) do nothing;
end;
$$;

-- Permite que las funciones internas cambien el acceso sin que lo bloquee la protección del perfil
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() and coalesce(current_setting('app.cambio_interno', true), '') <> 'si' then
    new.role := old.role;
    new.has_access := old.has_access;
    new.email := old.email;
    new.key_id := old.key_id;
  end if;
  return new;
end;
$$;

-- ¿La clave existe y está activa? (se usa antes de entrar)
create or replace function public.clave_valida(p_clave text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from access_keys where lower(trim(clave)) = lower(trim(p_clave)) and activa);
$$;
revoke execute on function public.clave_valida(text) from public;
grant execute on function public.clave_valida(text) to anon, authenticated;

-- Entrar con nombre + clave: da acceso a la cuenta actual (sesión anónima)
create or replace function public.entrar_con_clave(p_clave text, p_nombre text) returns void
language plpgsql security definer set search_path = public as $$
declare k uuid;
begin
  if auth.uid() is null then raise exception 'Sin sesión'; end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Escribe tu nombre'; end if;
  select id into k from access_keys where lower(trim(clave)) = lower(trim(p_clave)) and activa;
  if k is null then raise exception 'Clave incorrecta o dada de baja'; end if;
  perform ensure_profile();
  perform set_config('app.cambio_interno', 'si', true);
  update profiles set full_name = trim(p_nombre), key_id = k, has_access = true where id = auth.uid();
  perform set_config('app.cambio_interno', '', true);
end;
$$;
revoke execute on function public.entrar_con_clave(text, text) from public, anon;
grant execute on function public.entrar_con_clave(text, text) to authenticated;

-- Dar de baja / reactivar / borrar una clave quita o devuelve el acceso a quienes entraron con ella.
-- Cambiar el texto de la clave NO saca a quienes ya entraron: solo las nuevas entradas usan la clave nueva.
create or replace function public.sync_clave() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('app.cambio_interno', 'si', true);
  if tg_op = 'DELETE' then
    update profiles set has_access = false where key_id = old.id and role <> 'admin';
    perform set_config('app.cambio_interno', '', true);
    return old;
  end if;
  if new.activa is distinct from old.activa then
    update profiles set has_access = new.activa where key_id = new.id and role <> 'admin';
  end if;
  perform set_config('app.cambio_interno', '', true);
  return new;
end;
$$;
drop trigger if exists sync_clave_update on public.access_keys;
create trigger sync_clave_update after update on public.access_keys
  for each row execute function public.sync_clave();
drop trigger if exists sync_clave_delete on public.access_keys;
create trigger sync_clave_delete before delete on public.access_keys
  for each row execute function public.sync_clave();

-- Eliminar una alumna por su id (sirve también para quienes entraron con clave)
create or replace function public.admin_delete_user_id(target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Solo la administradora puede eliminar cuentas'; end if;
  if exists (select 1 from profiles where id = target and role = 'admin') then
    raise exception 'No se puede eliminar una cuenta de administradora';
  end if;
  delete from profiles where id = target;
  delete from auth.users where id = target;
end;
$$;
revoke execute on function public.admin_delete_user_id(uuid) from public, anon;
grant execute on function public.admin_delete_user_id(uuid) to authenticated;

notify pgrst, 'reload schema';

-- ===== Claves de vista previa (vista-previa.sql) =====
-- Tipo de clave: 'completa' (curso completo) o 'demo' (solo vista previa), y vencimiento opcional
alter table public.access_keys add column if not exists tipo text not null default 'completa';
alter table public.access_keys drop constraint if exists access_keys_tipo_check;
alter table public.access_keys add constraint access_keys_tipo_check check (tipo in ('completa', 'demo'));
alter table public.access_keys add column if not exists expira timestamptz;
-- Minutos que cada persona puede ver la vista previa (vacío = sin límite por persona)
alter table public.access_keys add column if not exists minutos int;

-- Quién entró solo con vista previa
alter table public.profiles add column if not exists demo boolean not null default false;
alter table public.profiles add column if not exists demo_desde timestamptz;

-- Clases que se pueden ver en la vista previa
alter table public.lessons add column if not exists vista_previa boolean not null default false;

-- Registro de cada entrada con clave (nombre, clave y fecha)
create table if not exists public.entradas_clave (
  id uuid primary key default gen_random_uuid(),
  key_id uuid references public.access_keys(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  nombre text,
  tipo text,
  created_at timestamptz not null default now()
);
grant select, delete on public.entradas_clave to authenticated;
alter table public.entradas_clave enable row level security;
drop policy if exists "admin ve entradas" on public.entradas_clave;
create policy "admin ve entradas" on public.entradas_clave for select using (is_admin());
drop policy if exists "admin borra entradas" on public.entradas_clave;
create policy "admin borra entradas" on public.entradas_clave for delete using (is_admin());

-- La protección del perfil también cuida la marca de vista previa
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() and coalesce(current_setting('app.cambio_interno', true), '') <> 'si' then
    new.role := old.role;
    new.has_access := old.has_access;
    new.email := old.email;
    new.key_id := old.key_id;
    new.demo := old.demo;
    new.demo_desde := old.demo_desde;
  end if;
  return new;
end;
$$;

-- Una clave sirve si está activa y no ha vencido
create or replace function public.clave_valida(p_clave text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from access_keys
    where lower(trim(clave)) = lower(trim(p_clave)) and activa and (expira is null or expira > now())
  );
$$;

-- ¿La alumna actual está en vista previa con una clave vigente?
create or replace function public.es_demo() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles p join access_keys k on k.id = p.key_id
    where p.id = auth.uid() and p.demo and not p.has_access
      and k.activa and (k.expira is null or k.expira > now())
      and (k.minutos is null or p.demo_desde is null or p.demo_desde + make_interval(mins => k.minutos) > now())
  );
$$;
grant execute on function public.es_demo() to authenticated;

-- Cuándo termina la vista previa de la alumna actual (lo que llegue primero: vencimiento de la clave o sus minutos)
create or replace function public.fin_vista_previa() returns timestamptz
language sql stable security definer set search_path = public as $$
  select least(k.expira, p.demo_desde + make_interval(mins => k.minutos))
  from profiles p join access_keys k on k.id = p.key_id
  where p.id = auth.uid() and p.demo and not p.has_access;
$$;
grant execute on function public.fin_vista_previa() to authenticated;

-- 'completo', 'demo' o 'ninguno'
create or replace function public.mi_acceso() returns text
language sql stable security definer set search_path = public as $$
  select case when has_access() then 'completo' when es_demo() then 'demo' else 'ninguno' end;
$$;
grant execute on function public.mi_acceso() to authenticated;

-- Clase de muestra: las marcadas por la administradora; si no hay ninguna, la primera del curso
create or replace function public.es_vista_previa(l_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select vista_previa from lessons where id = l_id), false)
    or (
      not exists (select 1 from lessons where vista_previa)
      and l_id = (
        select l.id from lessons l
        join modules m on m.id = l.module_id
        join courses c on c.id = m.course_id
        order by c.position, m.position, l.position
        limit 1
      )
    );
$$;

-- Temario completo SIN links de video (para mostrar las clases bloqueadas en la vista previa)
create or replace function public.temario_lecciones()
returns table (id uuid, module_id uuid, title text, level text, "position" int, vista_previa boolean)
language sql stable security definer set search_path = public as $$
  select l.id, l.module_id, l.title, l.level, l.position, es_vista_previa(l.id)
  from lessons l
  where has_access() or es_demo();
$$;
revoke execute on function public.temario_lecciones() from public, anon;
grant execute on function public.temario_lecciones() to authenticated;

-- Qué puede leer cada quien
do $$
declare t text;
begin
  foreach t in array array['courses', 'modules', 'resources', 'challenges'] loop
    execute format('drop policy if exists "leer con acceso" on public.%I', t);
    execute format('create policy "leer con acceso" on public.%I for select using (has_access() or es_demo())', t);
  end loop;
end $$;
drop policy if exists "leer con acceso" on public.lessons;
create policy "leer con acceso" on public.lessons for select
  using (has_access() or (es_demo() and es_vista_previa(id)));
-- Los PDFs y el avance siguen siendo solo para acceso completo (sin cambios)

-- Entrar con clave: completa o de vista previa, y se registra la entrada
create or replace function public.entrar_con_clave(p_clave text, p_nombre text) returns void
language plpgsql security definer set search_path = public as $$
declare k uuid; t text;
begin
  if auth.uid() is null then raise exception 'Sin sesión'; end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Escribe tu nombre'; end if;
  select id, tipo into k, t from access_keys
   where lower(trim(clave)) = lower(trim(p_clave)) and activa and (expira is null or expira > now());
  if k is null then raise exception 'Clave incorrecta o dada de baja'; end if;
  perform ensure_profile();
  perform set_config('app.cambio_interno', 'si', true);
  if t = 'demo' then
    -- Si ya tiene el curso completo, no se le quita nada
    update profiles
       set full_name = trim(p_nombre),
           -- El reloj empieza la primera vez que entra con esta clave (volver a escribirla no lo reinicia)
           demo_desde = case when has_access then demo_desde when demo and key_id = k and demo_desde is not null then demo_desde else now() end,
           key_id = case when has_access then key_id else k end,
           demo = not has_access
     where id = auth.uid();
  else
    update profiles set full_name = trim(p_nombre), key_id = k, has_access = true, demo = false where id = auth.uid();
  end if;
  perform set_config('app.cambio_interno', '', true);
  insert into entradas_clave (key_id, user_id, nombre, tipo) values (k, auth.uid(), trim(p_nombre), t);
end;
$$;
revoke execute on function public.entrar_con_clave(text, text) from public, anon;
grant execute on function public.entrar_con_clave(text, text) to authenticated;

-- Al dar de baja / reactivar una clave completa se quita o devuelve el acceso.
-- Las de vista previa se revisan en cada momento (es_demo), así que no hace falta tocarlas.
create or replace function public.sync_clave() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('app.cambio_interno', 'si', true);
  if tg_op = 'DELETE' then
    update profiles set has_access = false where key_id = old.id and role <> 'admin' and not demo;
    perform set_config('app.cambio_interno', '', true);
    return old;
  end if;
  if new.activa is distinct from old.activa then
    update profiles set has_access = new.activa where key_id = new.id and role <> 'admin' and not demo;
  end if;
  perform set_config('app.cambio_interno', '', true);
  return new;
end;
$$;

-- Las guías (PDF) también se pueden leer y descargar en la vista previa
drop policy if exists "pdfs leer con acceso" on storage.objects;
create policy "pdfs leer con acceso" on storage.objects for select
  using (bucket_id = 'pdfs' and (public.has_access() or public.es_demo()));

notify pgrst, 'reload schema';
