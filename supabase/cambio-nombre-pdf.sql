-- Guarda el nombre original de cada PDF para mostrarlo y descargarlo con ese nombre
alter table public.resources add column if not exists file_name text;
notify pgrst, 'reload schema';
