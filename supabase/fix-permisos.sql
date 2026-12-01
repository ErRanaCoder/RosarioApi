-- Permisos de acceso para la app (necesario en proyectos nuevos de Supabase,
-- donde las tablas nuevas no quedan disponibles automáticamente).
-- Se puede ejecutar varias veces sin problema. La seguridad real la da RLS.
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
