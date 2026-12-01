-- ==========================================================
-- Acceso con NOMBRE + CLAVE GENERAL
-- Pégalo completo en Supabase > SQL Editor y pulsa Run.
-- Se puede correr varias veces sin problema.
-- Además: Authentication > Sign In / Providers > activa "Allow anonymous sign-ins".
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
