-- Contenido de ejemplo para empezar (opcional). Ejecútalo una sola vez en el SQL Editor.
-- Después agrega tus clases con sus links de YouTube desde el panel /admin.
with c as (
  insert into public.courses (title, description, position)
  values ('Curso de rosarios artesanales', 'Aprende desde tu primer rosario hasta diseños especiales.', 1)
  returning id
)
insert into public.modules (course_id, title, position)
select c.id, m.title, m.position from c,
  (values ('Rosarios desde cero', 1), ('Rosarios con hilo, nudos y perlas', 2), ('Alambrismo y técnicas de engarce', 3)) as m(title, position);

insert into public.challenges (title, description, position) values
  ('Tu primer rosario', 'Haz un rosario sencillo de cuentas siguiendo las clases del módulo 1.', 1),
  ('Nudo franciscano', 'Elabora un rosario de hilo con nudos franciscanos.', 2),
  ('Rosario de temporada', 'Diseña un rosario con colores de la temporada y compártelo en redes.', 3);
