-- =====================================================================
-- Mi mecanografía · apartado social · 001_base.sql
-- Base común: perfil público (alias y pulpo), filtro de palabras, límites de uso,
-- reloj (con opción de fijarlo en pruebas) y códigos sin caracteres confusos.
--
-- Cómo aplicarlo: Supabase › SQL Editor › New query › pegar este archivo entero › Run.
-- Se puede ejecutar varias veces sin romper nada (crea solo lo que falta y
-- reemplaza las funciones).
--
-- Regla de seguridad de todo el apartado: las tablas tienen RLS activado y
-- NINGUNA permite leer filas ajenas. Todo pasa por funciones (rpc) que deciden
-- qué devolver. La clave pública de la web no da acceso a nada más.
-- =====================================================================

-- ---------- Perfil público de cada cuenta ----------
create table if not exists public.perfiles (
  usuario     uuid primary key references auth.users(id) on delete cascade,
  alias       text not null check (char_length(alias) between 2 and 20),
  pulpo       jsonb not null default '{}'::jsonb check (pg_column_size(pulpo) < 1000),
  edad_ok     boolean not null default false,   -- «Tengo 14 años o más»
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
alter table public.perfiles enable row level security;
drop policy if exists perfiles_leer_propio on public.perfiles;
create policy perfiles_leer_propio on public.perfiles for select to authenticated using (usuario = auth.uid());
-- Sin políticas de escritura: se escribe solo con las funciones de abajo.

-- ---------- Palabras vetadas (alias y textos de retos) ----------
create table if not exists public.palabras_vetadas (palabra text primary key);
alter table public.palabras_vetadas enable row level security;  -- nadie la lee desde la web
insert into public.palabras_vetadas (palabra) values
  ('puta'),('puto'),('putas'),('putos'),('hijoputa'),('hdp'),('mierda'),('gilipollas'),('gilipolla'),
  ('cabron'),('cabrona'),('cabrones'),('coño'),('joder'),('jodete'),('polla'),('pollas'),('zorra'),('zorras'),
  ('maricon'),('marica'),('bollera'),('subnormal'),('retrasado'),('retrasada'),('mongolo'),('mongola'),
  ('follar'),('follo'),('folla'),('chupamela'),('pene'),('vagina'),('teta'),('tetas'),('culo'),('culos'),
  ('nazi'),('nazis'),('hitler'),('negrata'),('sudaca'),('panchito'),
  ('pendejo'),('pendeja'),('culero'),('verga'),('chinga'),('chingada'),('cojones'),('capullo'),('imbecil'),('idiota'),
  ('mamon'),('mamona'),('malparido'),('malparida'),('guarra'),('fuck'),('shit'),('bitch'),('dick'),('porno')
on conflict do nothing;

-- Normaliza para comparar: minúsculas, sin tildes, sin «leetspeak» (0→o, 1→i, 3→e, 4→a, 5→s, @→a).
create or replace function public.social_normalizar(t text) returns text
language sql immutable set search_path = public, pg_temp as $$
  select translate(lower(coalesce(t, '')), 'áéíóúàèìòùäëïöüâêîôû01345@$', 'aeiouaeiouaeiouaeiouoieasas')
$$;

-- true si el texto no contiene ninguna palabra vetada (como palabra entera; los plurales van en la lista).
create or replace function public.texto_limpio(t text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select not exists (
    select 1 from public.palabras_vetadas v
    where ' ' || regexp_replace(public.social_normalizar(t), '[^a-zñ ]+', ' ', 'g') || ' '
          like '% ' || public.social_normalizar(v.palabra) || ' %'
  )
$$;

-- Alias: 2-20 caracteres, letras (con tildes y ñ), números, espacio, guion, guion bajo o punto, y limpio.
create or replace function public.alias_valido(a text) returns boolean
language sql stable set search_path = public, pg_temp as $$
  select a is not null
     and char_length(btrim(a)) between 2 and 20
     and btrim(a) ~ '^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ._-]+$'
     and public.texto_limpio(a)
$$;

-- ---------- Reloj ----------
-- En pruebas se puede fijar la fecha (para cerrar semanas o caducar retos sin esperar)
-- con select public.fijar_reloj('2027-01-18 00:10+01'); y volver al real con fijar_reloj(null).
-- Solo lo puede usar quien entra al panel o la clave secreta, nunca la web.
create table if not exists public.reloj_pruebas (id int primary key default 1 check (id = 1), ahora timestamptz);
alter table public.reloj_pruebas enable row level security;

create or replace function public.social_ahora() returns timestamptz
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select ahora from public.reloj_pruebas where id = 1), now())
$$;

create or replace function public.fijar_reloj(t timestamptz) returns timestamptz
language sql security definer set search_path = public, pg_temp as $$
  insert into public.reloj_pruebas (id, ahora) values (1, t) on conflict (id) do update set ahora = excluded.ahora;
  select public.social_ahora();
$$;

-- ---------- Códigos sin caracteres que se confunden (sin 0/O ni 1/I/L): 31 símbolos ----------
create or replace function public.generar_codigo(largo int) returns text
language sql volatile set search_path = public, pg_temp as $$
  select string_agg(substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + floor(random() * 31)::int, 1), '')
  from generate_series(1, largo)
$$;

-- ---------- Límites de uso por usuario (anti abuso) ----------
create table if not exists public.limites (
  usuario uuid not null references auth.users(id) on delete cascade,
  accion  text not null,
  creado  timestamptz not null default now()
);
create index if not exists limites_idx on public.limites (usuario, accion, creado);
alter table public.limites enable row level security;

-- Cuenta un uso de «accion»; si ya hay «maximo» en la «ventana», falla con 'limite'.
create or replace function public.usar_limite(accion text, maximo int, ventana interval) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  select count(*) into n from public.limites l
   where l.usuario = auth.uid() and l.accion = usar_limite.accion and l.creado > now() - ventana;
  if n >= maximo then raise exception using message = 'limite', errcode = 'P0001'; end if;
  insert into public.limites (usuario, accion) values (auth.uid(), usar_limite.accion);
end $$;

-- ¿La sesión es de un usuario anónimo (sin correo vinculado)?
create or replace function public.es_anonimo() returns boolean
language sql stable set search_path = public, pg_temp as $$
  select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
$$;

-- Deja el pulpo solo con las claves conocidas y textos cortos.
create or replace function public.pulpo_limpio(p jsonb) returns jsonb
language sql immutable set search_path = public, pg_temp as $$
  select coalesce(jsonb_object_agg(k, left(v, 20)), '{}'::jsonb)
  from (select key k, value #>> '{}' v from jsonb_each(coalesce(p, '{}'::jsonb))
        where key in ('color', 'gorros', 'gafas', 'cuello') and jsonb_typeof(value) = 'string') x
$$;

-- ---------- Guardar alias y pulpo (se usa al aceptar el primer reto o al activar amigos) ----------
create or replace function public.guardar_alias(p_alias text, p_pulpo jsonb default '{}'::jsonb, p_edad_ok boolean default false)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.perfiles;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  if not coalesce(p_edad_ok, false) then raise exception using message = 'edad', errcode = 'P0001'; end if;
  if not public.alias_valido(p_alias) then raise exception using message = 'alias_no_valido', errcode = 'P0001'; end if;
  perform public.usar_limite('guardar_alias', 30, interval '1 hour');
  insert into public.perfiles (usuario, alias, pulpo, edad_ok)
  values (auth.uid(), btrim(p_alias), public.pulpo_limpio(p_pulpo), true)
  on conflict (usuario) do update set alias = excluded.alias, pulpo = excluded.pulpo, edad_ok = true, actualizado = now()
  returning * into r;
  return jsonb_build_object('alias', r.alias, 'pulpo', r.pulpo);
end $$;

-- ---------- Permisos ----------
-- Defensa doble: además de RLS, la web (anon y authenticated) no tiene ningún permiso directo sobre las tablas.
revoke all on table public.perfiles, public.palabras_vetadas, public.reloj_pruebas, public.limites from anon, authenticated;
-- Supabase concede por defecto ejecutar cualquier función a anon y authenticated: se quita
-- y se da solo lo que la web necesita.
revoke execute on function public.social_normalizar(text), public.texto_limpio(text), public.alias_valido(text),
  public.social_ahora(), public.fijar_reloj(timestamptz), public.generar_codigo(int),
  public.usar_limite(text, int, interval), public.es_anonimo(), public.pulpo_limpio(jsonb),
  public.guardar_alias(text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.guardar_alias(text, jsonb, boolean), public.alias_valido(text) to authenticated;
grant execute on function public.fijar_reloj(timestamptz), public.social_ahora() to service_role;

-- =====================================================================
-- PARA QUITARLO (borra todo lo de este archivo). Antes, quita 004, 003 y 002.
-- drop function if exists public.guardar_alias(text, jsonb, boolean), public.pulpo_limpio(jsonb), public.es_anonimo(),
--   public.usar_limite(text, int, interval), public.generar_codigo(int), public.fijar_reloj(timestamptz), public.social_ahora(),
--   public.alias_valido(text), public.texto_limpio(text), public.social_normalizar(text);
-- drop table if exists public.limites, public.reloj_pruebas, public.palabras_vetadas, public.perfiles;
-- =====================================================================
