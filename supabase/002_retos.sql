-- =====================================================================
-- Mi mecanografía · apartado social · 002_retos.sql  (FASE 1: retos por enlace)
-- Necesita 001_base.sql. Se puede ejecutar varias veces.
--
-- Nadie puede listar retos: para ver uno hay que saber su código (6 símbolos de 31,
-- unos 887 millones de combinaciones, y como mucho 120 consultas por hora).
-- Los resultados solo se ven a través de marcador(), sin ids de usuario.
-- =====================================================================

create table if not exists public.retos (
  id            uuid primary key default gen_random_uuid(),
  codigo        text not null unique check (codigo ~ '^[2-9A-HJKMNP-Z]{6}$'),
  creador       uuid not null references auth.users(id) on delete cascade,
  alias_creador text not null check (char_length(alias_creador) between 2 and 20),
  texto         text not null check (char_length(texto) between 20 and 600),
  texto_id      text check (texto_id is null or char_length(texto_id) <= 60),
  modo          text not null default 'texto' check (modo in ('texto', 'tiempo')),
  segundos      int check (segundos is null or segundos between 15 and 300),
  creado        timestamptz not null default now(),
  caduca        timestamptz not null,
  oculto        boolean not null default false,
  denuncias     int not null default 0
);
create index if not exists retos_creador_idx on public.retos (creador);
create index if not exists retos_caduca_idx on public.retos (caduca);

create table if not exists public.resultados (
  id        uuid primary key default gen_random_uuid(),
  reto_id   uuid not null references public.retos(id) on delete cascade,
  usuario   uuid not null references auth.users(id) on delete cascade,
  alias     text not null check (char_length(alias) between 2 and 20),
  ppm       numeric not null check (ppm between 0 and 250),
  precision numeric not null check (precision between 0 and 100),
  segundos  numeric not null check (segundos between 5 and 3600),
  errores   int not null default 0 check (errores between 0 and 5000),
  creado    timestamptz not null default now()
);
create index if not exists resultados_reto_idx on public.resultados (reto_id, usuario);

create table if not exists public.denuncias (
  reto_id uuid not null references public.retos(id) on delete cascade,
  usuario uuid not null references auth.users(id) on delete cascade,
  motivo  text check (motivo is null or char_length(motivo) <= 200),
  creado  timestamptz not null default now(),
  primary key (reto_id, usuario)
);

-- RLS activado y sin políticas: nadie lee ni escribe directamente. Solo las funciones.
alter table public.retos enable row level security;
alter table public.resultados enable row level security;
alter table public.denuncias enable row level security;

-- Reto vigente por código (null si no existe, caducó o está oculto)
create or replace function public.reto_vigente(p_codigo text) returns public.retos
language sql stable security definer set search_path = public, pg_temp as $$
  select r.* from public.retos r
  where r.codigo = upper(btrim(p_codigo)) and not r.oculto and r.caduca > public.social_ahora()
$$;

-- ---------- Crear un reto ----------
-- p_dias: 1, 7 o 30. p_modo: 'texto' (texto completo) o 'tiempo' (p_segundos).
-- p_marca: tu resultado (opcional) para que quien lo abra vea qué tiene que batir.
create or replace function public.crear_reto(
  p_alias text, p_texto text, p_texto_id text default null, p_modo text default 'texto',
  p_segundos int default null, p_dias int default 7, p_marca jsonb default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare c text; r public.retos; intentos int := 0; t text;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  if not public.alias_valido(p_alias) then raise exception using message = 'alias_no_valido', errcode = 'P0001'; end if;
  t := regexp_replace(btrim(coalesce(p_texto, '')), '\s+', ' ', 'g');
  if char_length(t) < 20 or char_length(t) > 600 then raise exception using message = 'texto_largo', errcode = 'P0001'; end if;
  if not public.texto_limpio(t) then raise exception using message = 'texto_no_valido', errcode = 'P0001'; end if;
  if p_dias not in (1, 7, 30) then raise exception using message = 'datos_no_validos', errcode = 'P0001'; end if;
  if p_modo not in ('texto', 'tiempo') or (p_modo = 'tiempo' and (p_segundos is null or p_segundos not between 15 and 300)) then
    raise exception using message = 'datos_no_validos', errcode = 'P0001';
  end if;
  perform public.usar_limite('crear_reto', 10, interval '1 day');
  loop
    c := public.generar_codigo(6);
    exit when not exists (select 1 from public.retos where codigo = c);
    intentos := intentos + 1;
    if intentos > 20 then raise exception using message = 'error', errcode = 'P0001'; end if;
  end loop;
  insert into public.retos (codigo, creador, alias_creador, texto, texto_id, modo, segundos, caduca)
  values (c, auth.uid(), btrim(p_alias), t, left(p_texto_id, 60), p_modo, case when p_modo = 'tiempo' then p_segundos end,
          public.social_ahora() + make_interval(days => p_dias))
  returning * into r;
  -- La marca de quien reta cuenta como su primer resultado
  if p_marca is not null then
    begin
      insert into public.resultados (reto_id, usuario, alias, ppm, precision, segundos, errores)
      values (r.id, auth.uid(), r.alias_creador, (p_marca->>'ppm')::numeric, (p_marca->>'precision')::numeric,
              (p_marca->>'segundos')::numeric, coalesce((p_marca->>'errores')::int, 0));
    exception when others then null;  -- una marca imposible no impide crear el reto
    end;
  end if;
  return jsonb_build_object('codigo', r.codigo, 'caduca', r.caduca);
end $$;

-- ---------- Ver un reto por su código ----------
create or replace function public.reto_por_codigo(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.retos; m record;
begin
  perform public.usar_limite('ver_reto', 120, interval '1 hour');
  r := public.reto_vigente(p_codigo);
  if r.id is null then raise exception using message = 'reto_no_existe', errcode = 'P0001'; end if;
  select ppm, precision into m from public.resultados where reto_id = r.id and usuario = r.creador order by ppm desc limit 1;
  return jsonb_build_object(
    'codigo', r.codigo, 'alias_creador', r.alias_creador, 'texto', r.texto, 'texto_id', r.texto_id,
    'modo', r.modo, 'segundos', r.segundos, 'creado', r.creado, 'caduca', r.caduca,
    'mio', r.creador = auth.uid(),
    'marca_creador', case when m.ppm is null then null else jsonb_build_object('ppm', m.ppm, 'precision', m.precision) end,
    'jugadores', (select count(distinct usuario) from public.resultados where reto_id = r.id));
end $$;

-- ---------- Enviar un resultado ----------
create or replace function public.enviar_resultado(
  p_codigo text, p_alias text, p_ppm numeric, p_precision numeric, p_segundos numeric, p_errores int default 0)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.retos; pos int; tot int;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  r := public.reto_vigente(p_codigo);
  if r.id is null then raise exception using message = 'reto_no_existe', errcode = 'P0001'; end if;
  if not public.alias_valido(p_alias) then raise exception using message = 'alias_no_valido', errcode = 'P0001'; end if;
  if p_ppm is null or p_ppm not between 0 and 250 or p_precision is null or p_precision not between 0 and 100
     or p_segundos is null or p_segundos not between 5 and 3600 or coalesce(p_errores, 0) < 0 then
    raise exception using message = 'datos_no_validos', errcode = 'P0001';
  end if;
  -- Tiempo mínimo creíble: nadie escribe el texto completo a más de 250 ppm
  if r.modo = 'texto' and p_segundos < char_length(r.texto) / 5.0 / 250 * 60 then
    raise exception using message = 'datos_no_validos', errcode = 'P0001';
  end if;
  perform public.usar_limite('enviar_resultado', 30, interval '1 hour');
  insert into public.resultados (reto_id, usuario, alias, ppm, precision, segundos, errores)
  values (r.id, auth.uid(), btrim(p_alias), round(p_ppm, 1), round(p_precision, 1), round(p_segundos, 1), coalesce(p_errores, 0));
  -- Puesto del mejor intento de esta persona (solo cuentan los de precisión ≥ 90 %)
  with mejores as (
    select distinct on (usuario) usuario, ppm from public.resultados
    where reto_id = r.id and precision >= 90 order by usuario, ppm desc
  ), orden as (select usuario, rank() over (order by ppm desc) p from mejores)
  select (select p from orden where usuario = auth.uid()), (select count(*) from orden) into pos, tot;
  return jsonb_build_object('puesto', pos, 'total', tot, 'en_marcador', pos is not null);
end $$;

-- ---------- Marcador: mejor intento de cada persona, top 50, sin ids ----------
create or replace function public.marcador(p_codigo text)
returns table (puesto int, alias text, ppm numeric, "precision" numeric, segundos numeric, mio boolean, intentos int)
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.retos;
begin
  r := public.reto_vigente(p_codigo);
  if r.id is null then raise exception using message = 'reto_no_existe', errcode = 'P0001'; end if;
  return query
  with mejores as (
    select distinct on (x.usuario) x.usuario, x.alias, x.ppm, x.precision, x.segundos
    from public.resultados x where x.reto_id = r.id and x.precision >= 90
    order by x.usuario, x.ppm desc, x.creado
  ), cuentas as (select x.usuario, count(*)::int n from public.resultados x where x.reto_id = r.id group by x.usuario)
  select rank() over (order by m.ppm desc)::int, m.alias, m.ppm, m.precision, m.segundos, m.usuario = auth.uid(), c.n
  from mejores m join cuentas c using (usuario)
  order by m.ppm desc limit 50;
end $$;

-- ---------- Avisar de algo raro (3 avisos ocultan el reto hasta revisarlo) ----------
create or replace function public.denunciar_reto(p_codigo text, p_motivo text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.retos; n int;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  r := public.reto_vigente(p_codigo);
  if r.id is null then return jsonb_build_object('ok', true); end if;
  perform public.usar_limite('denunciar', 20, interval '1 day');
  insert into public.denuncias (reto_id, usuario, motivo) values (r.id, auth.uid(), left(p_motivo, 200)) on conflict do nothing;
  select count(*) into n from public.denuncias where reto_id = r.id;
  update public.retos set denuncias = n, oculto = (n >= 3) where id = r.id;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Borrar un reto propio ----------
create or replace function public.borrar_reto(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  delete from public.retos where codigo = upper(btrim(p_codigo)) and creador = auth.uid();
  get diagnostics n = row_count;
  return jsonb_build_object('borrado', n > 0);
end $$;

-- ---------- Limpieza diaria (la llama pg_cron o se ejecuta a mano) ----------
create or replace function public.limpiar_retos() returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  delete from public.retos where caduca < public.social_ahora() - interval '1 day';
  get diagnostics n = row_count;
  delete from public.limites where creado < now() - interval '2 days';
  return n;
end $$;

revoke all on table public.retos, public.resultados, public.denuncias from anon, authenticated;
revoke execute on function public.reto_vigente(text), public.crear_reto(text, text, text, text, int, int, jsonb),
  public.reto_por_codigo(text), public.enviar_resultado(text, text, numeric, numeric, numeric, int), public.marcador(text),
  public.denunciar_reto(text, text), public.borrar_reto(text), public.limpiar_retos() from public, anon, authenticated;
grant execute on function public.crear_reto(text, text, text, text, int, int, jsonb), public.reto_por_codigo(text),
  public.enviar_resultado(text, text, numeric, numeric, numeric, int), public.marcador(text),
  public.denunciar_reto(text, text), public.borrar_reto(text) to authenticated;
grant execute on function public.limpiar_retos() to service_role;

-- Tarea diaria a las 4:00 (solo si la extensión pg_cron está activada: Database › Extensions › pg_cron)
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('mecanografia-limpiar-retos', '0 4 * * *', 'select public.limpiar_retos()');
  end if;
end $$;

-- =====================================================================
-- PARA QUITARLO (antes quita 004 y 003 si los aplicaste):
-- do $$ begin if exists (select 1 from pg_extension where extname = 'pg_cron') then perform cron.unschedule('mecanografia-limpiar-retos'); end if; end $$;
-- drop function if exists public.limpiar_retos(), public.borrar_reto(text), public.denunciar_reto(text, text), public.marcador(text),
--   public.enviar_resultado(text, text, numeric, numeric, numeric, int), public.reto_por_codigo(text),
--   public.crear_reto(text, text, text, text, int, int, jsonb), public.reto_vigente(text);
-- drop table if exists public.denuncias, public.resultados, public.retos;
-- =====================================================================
