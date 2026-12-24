-- =====================================================================
-- Mi mecanografía · apartado social · 008_moderacion.sql  (FASE 5b: moderación)
-- Avisos de personas, suspensión de cuentas y panel para Oscar. Necesita 001-003
-- (y opcionalmente 002, 006 y 007 para poder avisar de retos, grupos y carreras).
-- Se puede ejecutar varias veces.
--
-- Cómo se usa (Oscar, desde Supabase › SQL Editor, que entra con permisos de administrador):
--   select * from public.moderacion_pendientes;              -- avisos sin revisar, agrupados por persona
--   select public.suspender('<id de usuario>', 7, 'motivo');  -- suspende 7 días (0 = sin fecha de fin)
--   select public.levantar_suspension('<id de usuario>');
--   select public.marcar_revisado('<id de usuario>');         -- cierra los avisos de esa persona
-- Una cuenta suspendida no puede escribir nada (retos, amigos, liga, duelos, carreras…): la web
-- recibe el error «cuenta_suspendida» y enseña un aviso amable. Lo local sigue funcionando.
-- Además, si 5 personas distintas avisan de la misma en 7 días, se suspende sola 3 días
-- hasta que Oscar lo revise.
-- =====================================================================

create table if not exists public.reportes (
  id         uuid primary key default gen_random_uuid(),
  usuario    uuid not null references auth.users(id) on delete cascade,   -- quien avisa
  reportado  uuid references auth.users(id) on delete cascade,
  tipo       text not null check (tipo in ('amigo', 'grupo', 'reto', 'carrera', 'logro')),
  ref        text,
  motivo     text not null check (motivo in ('ofensivo', 'acoso', 'trampas', 'otro')),
  nota       text check (nota is null or char_length(nota) <= 200),
  creado     timestamptz not null default now(),
  revisado   boolean not null default false
);
create index if not exists reportes_reportado_idx on public.reportes (reportado, creado);
create table if not exists public.suspensiones (
  usuario uuid primary key references auth.users(id) on delete cascade,
  hasta   timestamptz,                 -- null = hasta que se levante a mano
  motivo  text,
  auto    boolean not null default false,
  creado  timestamptz not null default now()
);
alter table public.reportes enable row level security;
alter table public.suspensiones enable row level security;
revoke all on table public.reportes, public.suspensiones from anon, authenticated;

create or replace function public.esta_suspendido(u uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.suspensiones s where s.usuario = u and (s.hasta is null or s.hasta > now()))
$$;

-- Toda acción que escribe pasa por usar_limite(): se añade ahí la comprobación.
create or replace function public.usar_limite(accion text, maximo int, ventana interval) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  if public.esta_suspendido(auth.uid()) then raise exception using message = 'cuenta_suspendida', errcode = 'P0001'; end if;
  select count(*) into n from public.limites l
   where l.usuario = auth.uid() and l.accion = usar_limite.accion and l.creado > now() - ventana;
  if n >= maximo then raise exception using message = 'limite', errcode = 'P0001'; end if;
  insert into public.limites (usuario, accion) values (auth.uid(), usar_limite.accion);
end $$;

-- También exigir_correo (lo usan las funciones de solo lectura): una cuenta suspendida no entra en lo social
create or replace function public.exigir_correo() returns void
language plpgsql stable set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  if public.es_anonimo() then raise exception using message = 'necesita_correo', errcode = 'P0001'; end if;
  if public.esta_suspendido(auth.uid()) then raise exception using message = 'cuenta_suspendida', errcode = 'P0001'; end if;
end $$;

-- ---------- Avisar ----------
-- p_ref: para 'amigo', el id de la amistad; para 'grupo', el id del grupo; para 'reto' y 'carrera', el código;
-- para 'logro', el id del logro.
create or replace function public.reportar(p_tipo text, p_ref text, p_motivo text, p_nota text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare otro uuid; n int;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  perform public.usar_limite('reportar', 20, interval '1 day');
  if p_motivo not in ('ofensivo', 'acoso', 'trampas', 'otro') or p_tipo not in ('amigo', 'grupo', 'reto', 'carrera', 'logro') then
    raise exception using message = 'datos_no_validos', errcode = 'P0001';
  end if;
  if p_tipo = 'amigo' then
    select case when a.de = auth.uid() then a.para else a.de end into otro from public.amistades a where a.id = p_ref::uuid and auth.uid() in (a.de, a.para);
  elsif p_tipo = 'grupo' then
    select creador into otro from public.grupos g where g.id = p_ref::uuid and exists (select 1 from public.grupo_miembros m where m.grupo = g.id and m.usuario = auth.uid());
  elsif p_tipo = 'reto' then
    select creador into otro from public.retos where codigo = upper(btrim(p_ref));
  elsif p_tipo = 'carrera' then
    select anfitrion into otro from public.carreras where codigo = upper(btrim(p_ref));
  elsif p_tipo = 'logro' then
    select l.usuario into otro from public.logros l where l.id = p_ref::uuid and public.ve_a(auth.uid(), l.usuario);
  else raise exception using message = 'datos_no_validos', errcode = 'P0001';
  end if;
  if otro is null or otro = auth.uid() then return jsonb_build_object('ok', true); end if;   -- no se dice si existía
  insert into public.reportes (usuario, reportado, tipo, ref, motivo, nota) values (auth.uid(), otro, p_tipo, left(p_ref, 60), p_motivo, left(p_nota, 200));
  select count(distinct usuario) into n from public.reportes where reportado = otro and creado > now() - interval '7 days';
  if n >= 5 and not public.esta_suspendido(otro) then
    insert into public.suspensiones (usuario, hasta, motivo, auto) values (otro, now() + interval '3 days', 'automática: 5 avisos en 7 días', true)
    on conflict (usuario) do update set hasta = excluded.hasta, motivo = excluded.motivo, auto = true, creado = now();
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.mi_suspension() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select jsonb_build_object('hasta', s.hasta) from public.suspensiones s
                   where s.usuario = auth.uid() and (s.hasta is null or s.hasta > now())), 'null'::jsonb)
$$;

-- ---------- Panel de Oscar (solo con permisos de administrador del panel de Supabase) ----------
create or replace view public.moderacion_pendientes as
  select r.reportado as usuario, p.alias, count(*) as avisos, count(distinct r.usuario) as personas,
         array_agg(distinct r.motivo) as motivos, max(r.creado) as ultimo,
         exists (select 1 from public.suspensiones s where s.usuario = r.reportado and (s.hasta is null or s.hasta > now())) as suspendido
  from public.reportes r left join public.perfiles p on p.usuario = r.reportado
  where not r.revisado and r.reportado is not null
  group by r.reportado, p.alias order by count(*) desc;
revoke all on public.moderacion_pendientes from public, anon, authenticated;

create or replace function public.suspender(p_usuario uuid, p_dias int, p_motivo text default null) returns void
language sql security definer set search_path = public, pg_temp as $$
  insert into public.suspensiones (usuario, hasta, motivo, auto) values (p_usuario, case when p_dias > 0 then now() + make_interval(days => p_dias) end, p_motivo, false)
  on conflict (usuario) do update set hasta = excluded.hasta, motivo = excluded.motivo, auto = false, creado = now();
$$;
create or replace function public.levantar_suspension(p_usuario uuid) returns void
language sql security definer set search_path = public, pg_temp as $$ delete from public.suspensiones where usuario = p_usuario $$;
create or replace function public.marcar_revisado(p_usuario uuid) returns void
language sql security definer set search_path = public, pg_temp as $$ update public.reportes set revisado = true where reportado = p_usuario $$;

revoke execute on function public.esta_suspendido(uuid), public.reportar(text, text, text, text), public.mi_suspension(),
  public.suspender(uuid, int, text), public.levantar_suspension(uuid), public.marcar_revisado(uuid), public.usar_limite(text, int, interval),
  public.exigir_correo() from public, anon, authenticated;
grant execute on function public.reportar(text, text, text, text), public.mi_suspension() to authenticated;
grant execute on function public.suspender(uuid, int, text), public.levantar_suspension(uuid), public.marcar_revisado(uuid) to service_role;
grant select on public.moderacion_pendientes to service_role;

-- =====================================================================
-- PARA QUITARLO (deja usar_limite y exigir_correo como en 001 y 003: vuelve a ejecutar esos dos trozos):
-- drop view if exists public.moderacion_pendientes;
-- drop function if exists public.marcar_revisado(uuid), public.levantar_suspension(uuid), public.suspender(uuid, int, text),
--   public.mi_suspension(), public.reportar(text, text, text, text), public.esta_suspendido(uuid);
-- drop table if exists public.suspensiones, public.reportes;
-- =====================================================================
