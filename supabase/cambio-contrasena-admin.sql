-- Permite a la administradora poner una contraseña nueva a una alumna desde el panel
-- (para cuando no le llega el correo de "olvidé mi contraseña").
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
