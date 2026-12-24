-- =====================================================================
-- Mi mecanografía · apartado social · 007_carreras.sql  (FASE 5a: carreras en directo)
-- Carreras de 2 a 5 personas con el mismo texto, a la vez. Necesita 001-003.
-- Se puede ejecutar varias veces.
--
-- Cómo va «en directo»: la web pregunta el estado de la carrera cada segundo (estado_carrera)
-- y manda su progreso cada medio segundo (progreso_carrera). Es suficiente para 5 personas y
-- funciona igual con el simulador de pruebas. Si algún día se prefiere Supabase Realtime, solo
-- cambia social/js/carreras.js: estas tablas y funciones sirven igual (basta publicar la tabla
-- carrera_jugadores en Realtime).
--
-- Las carreras son informales: NO puntúan en la liga ni en los marcadores, así que no hay
-- validación de pulsaciones. El servidor solo descarta progresos imposibles (más de 250 ppm).
-- =====================================================================

create table if not exists public.carreras (
  id        uuid primary key default gen_random_uuid(),
  codigo    text not null unique check (codigo ~ '^[2-9A-HJKMNP-Z]{6}$'),
  anfitrion uuid not null references auth.users(id) on delete cascade,
  texto     text not null check (char_length(texto) between 20 and 600),
  texto_id  text,
  estado    text not null default 'sala' check (estado in ('sala', 'cuenta', 'terminada', 'cancelada')),
  empieza   timestamptz,                 -- hora de salida (en el reloj del servidor)
  creado    timestamptz not null default now()
);
create table if not exists public.carrera_jugadores (
  carrera   uuid not null references public.carreras(id) on delete cascade,
  usuario   uuid not null references auth.users(id) on delete cascade,
  alias     text not null,
  pulpo     jsonb not null default '{}'::jsonb,
  progreso  int not null default 0 check (progreso >= 0),
  errores   int not null default 0 check (errores >= 0),
  ppm       numeric,
  llegada   timestamptz,
  puesto    int,
  visto     timestamptz not null default now(),
  primary key (carrera, usuario)
);
alter table public.carreras enable row level security;
alter table public.carrera_jugadores enable row level security;
revoke all on table public.carreras, public.carrera_jugadores from anon, authenticated;

create or replace function public.crear_carrera(p_texto text, p_texto_id text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare c text; t text; r public.carreras; n int := 0; p public.perfiles;
begin
  perform public.exigir_correo();
  select * into p from public.perfiles where usuario = auth.uid() and edad_ok;
  if p.usuario is null then raise exception using message = 'sin_perfil', errcode = 'P0001'; end if;
  t := regexp_replace(btrim(coalesce(p_texto, '')), '\s+', ' ', 'g');
  if char_length(t) not between 20 and 600 then raise exception using message = 'texto_largo', errcode = 'P0001'; end if;
  if not public.texto_limpio(t) then raise exception using message = 'texto_no_valido', errcode = 'P0001'; end if;
  perform public.usar_limite('crear_carrera', 20, interval '1 day');
  loop
    c := public.generar_codigo(6);
    exit when not exists (select 1 from public.carreras where codigo = c);
    n := n + 1; if n > 20 then raise exception using message = 'error', errcode = 'P0001'; end if;
  end loop;
  insert into public.carreras (codigo, anfitrion, texto, texto_id) values (c, auth.uid(), t, left(p_texto_id, 60)) returning * into r;
  insert into public.carrera_jugadores (carrera, usuario, alias, pulpo) values (r.id, auth.uid(), p.alias, p.pulpo);
  return jsonb_build_object('codigo', r.codigo);
end $$;

create or replace function public.unirse_carrera(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.carreras; p public.perfiles;
begin
  perform public.exigir_correo();
  select * into p from public.perfiles where usuario = auth.uid() and edad_ok;
  if p.usuario is null then raise exception using message = 'sin_perfil', errcode = 'P0001'; end if;
  perform public.usar_limite('unirse_carrera', 40, interval '1 hour');
  select * into r from public.carreras where codigo = upper(btrim(p_codigo)) and creado > now() - interval '2 hours';
  if r.id is null or r.estado in ('terminada', 'cancelada') then raise exception using message = 'carrera_no_existe', errcode = 'P0001'; end if;
  if exists (select 1 from public.carrera_jugadores where carrera = r.id and usuario = auth.uid()) then return jsonb_build_object('codigo', r.codigo); end if;
  if r.estado <> 'sala' then raise exception using message = 'carrera_empezada', errcode = 'P0001'; end if;
  if (select count(*) from public.carrera_jugadores where carrera = r.id) >= 5 then raise exception using message = 'carrera_llena', errcode = 'P0001'; end if;
  insert into public.carrera_jugadores (carrera, usuario, alias, pulpo) values (r.id, auth.uid(), p.alias, p.pulpo);
  return jsonb_build_object('codigo', r.codigo);
end $$;

-- Solo la persona anfitriona; hacen falta al menos 2. Salida 5 segundos después (cuenta atrás).
create or replace function public.iniciar_carrera(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.carreras;
begin
  perform public.exigir_correo();
  select * into r from public.carreras where codigo = upper(btrim(p_codigo)) and anfitrion = auth.uid() and estado = 'sala';
  if r.id is null then raise exception using message = 'carrera_no_existe', errcode = 'P0001'; end if;
  if (select count(*) from public.carrera_jugadores where carrera = r.id) < 2 then raise exception using message = 'faltan_jugadores', errcode = 'P0001'; end if;
  update public.carreras set estado = 'cuenta', empieza = clock_timestamp() + interval '5 seconds' where id = r.id;
  return jsonb_build_object('ok', true);
end $$;

-- Estado completo (se llama cada segundo). Cierra la carrera si todos han llegado o se ha pasado el tiempo.
create or replace function public.estado_carrera(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.carreras; ahora timestamptz := clock_timestamp(); largo int; pendientes int;
begin
  perform public.exigir_correo();
  select * into r from public.carreras where codigo = upper(btrim(p_codigo));
  if r.id is null or not exists (select 1 from public.carrera_jugadores where carrera = r.id and usuario = auth.uid()) then
    raise exception using message = 'carrera_no_existe', errcode = 'P0001';
  end if;
  update public.carrera_jugadores set visto = ahora where carrera = r.id and usuario = auth.uid();
  largo := char_length(r.texto);
  if r.estado = 'cuenta' then
    select count(*) into pendientes from public.carrera_jugadores where carrera = r.id and llegada is null and visto > ahora - interval '30 seconds';
    if pendientes = 0 or ahora > r.empieza + interval '10 minutes' then
      update public.carreras set estado = 'terminada' where id = r.id; r.estado := 'terminada';
    end if;
  elsif r.estado = 'sala' and r.creado < ahora - interval '2 hours' then
    update public.carreras set estado = 'cancelada' where id = r.id; r.estado := 'cancelada';
  end if;
  return jsonb_build_object('codigo', r.codigo, 'estado', r.estado, 'soy_anfitrion', r.anfitrion = auth.uid(),
    'ahora', ahora, 'empieza', r.empieza,
    'segundos_para_salir', case when r.empieza is not null then round(extract(epoch from r.empieza - ahora)::numeric, 2) end,
    'texto', case when r.estado in ('cuenta', 'terminada') then r.texto end, 'largo', largo,
    'jugadores', (select coalesce(jsonb_agg(jsonb_build_object('alias', j.alias, 'pulpo', j.pulpo, 'progreso', j.progreso, 'errores', j.errores,
        'ppm', j.ppm, 'puesto', j.puesto, 'yo', j.usuario = auth.uid(), 'desconectado', j.llegada is null and j.visto < ahora - interval '30 seconds')
        order by j.puesto nulls last, j.progreso desc, j.alias), '[]'::jsonb) from public.carrera_jugadores j where j.carrera = r.id));
end $$;

create or replace function public.progreso_carrera(p_codigo text, p_pos int, p_errores int default 0) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.carreras; j public.carrera_jugadores; ahora timestamptz := clock_timestamp(); seg numeric; largo int; pos int; sitio int;
begin
  perform public.exigir_correo();
  select * into r from public.carreras where codigo = upper(btrim(p_codigo)) and estado = 'cuenta';
  if r.id is null then raise exception using message = 'carrera_no_existe', errcode = 'P0001'; end if;
  select * into j from public.carrera_jugadores where carrera = r.id and usuario = auth.uid();
  if j.usuario is null then raise exception using message = 'carrera_no_existe', errcode = 'P0001'; end if;
  if j.llegada is not null or ahora < r.empieza - interval '0.3 seconds' then return jsonb_build_object('ok', false); end if;
  largo := char_length(r.texto);
  seg := greatest(extract(epoch from ahora - r.empieza), 1);
  -- Imposible: más de 250 ppm de media (con un margen de 8 letras por la latencia) o ir hacia atrás más de 20 letras
  pos := least(greatest(coalesce(p_pos, 0), 0), largo);
  if pos > seg * 250 * 5 / 60 + 8 then raise exception using message = 'datos_no_validos', errcode = 'P0001'; end if;
  pos := greatest(pos, j.progreso - 20);
  update public.carrera_jugadores set progreso = pos, errores = least(greatest(coalesce(p_errores, 0), 0), 5000), visto = ahora where carrera = r.id and usuario = auth.uid();
  if pos >= largo then
    select count(*) + 1 into sitio from public.carrera_jugadores where carrera = r.id and llegada is not null;
    update public.carrera_jugadores set llegada = ahora, puesto = sitio, ppm = round((largo / 5.0) / (seg / 60.0), 1) where carrera = r.id and usuario = auth.uid();
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.salir_carrera(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.carreras;
begin
  perform public.exigir_correo();
  select * into r from public.carreras where codigo = upper(btrim(p_codigo));
  if r.id is null then return jsonb_build_object('ok', false); end if;
  if r.estado = 'sala' then
    delete from public.carrera_jugadores where carrera = r.id and usuario = auth.uid();
    if r.anfitrion = auth.uid() then update public.carreras set estado = 'cancelada' where id = r.id; end if;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.limpiar_carreras() returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  delete from public.carreras where creado < now() - interval '1 day';
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function public.crear_carrera(text, text), public.unirse_carrera(text), public.iniciar_carrera(text),
  public.estado_carrera(text), public.progreso_carrera(text, int, int), public.salir_carrera(text), public.limpiar_carreras()
  from public, anon, authenticated;
grant execute on function public.crear_carrera(text, text), public.unirse_carrera(text), public.iniciar_carrera(text),
  public.estado_carrera(text), public.progreso_carrera(text, int, int), public.salir_carrera(text) to authenticated;
grant execute on function public.limpiar_carreras() to service_role;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('mecanografia-limpiar-carreras', '10 4 * * *', 'select public.limpiar_carreras()');
  end if;
end $$;

-- =====================================================================
-- PARA QUITARLO:
-- do $$ begin if exists (select 1 from pg_extension where extname = 'pg_cron') then perform cron.unschedule('mecanografia-limpiar-carreras'); end if; end $$;
-- drop function if exists public.limpiar_carreras(), public.salir_carrera(text), public.progreso_carrera(text, int, int), public.estado_carrera(text),
--   public.iniciar_carrera(text), public.unirse_carrera(text), public.crear_carrera(text, text);
-- drop table if exists public.carrera_jugadores, public.carreras;
-- =====================================================================
