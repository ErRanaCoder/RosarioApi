-- Permite a la administradora eliminar cuentas de alumnas desde el panel
-- (por ejemplo, cuentas creadas con un correo mal escrito).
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
