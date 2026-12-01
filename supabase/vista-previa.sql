-- ==========================================================
-- CLAVES DE VISTA PREVIA (temporales)
-- Pégalo completo en Supabase > SQL Editor y pulsa Run.
-- Se puede correr varias veces sin problema. Requiere haber corrido antes clave-general.sql.
-- ==========================================================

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
