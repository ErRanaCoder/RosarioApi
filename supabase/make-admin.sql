-- Después de crear TU cuenta en la app, ejecuta esto (con tu correo) para volverte administradora.
update public.profiles set role = 'admin', has_access = true where email = lower('TU-CORREO@ejemplo.com');
