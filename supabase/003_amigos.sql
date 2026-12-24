-- =====================================================================
-- Mi mecanografía · apartado social · 003_amigos.sql  (FASE 2: amigos y progreso)
-- Necesita 001_base.sql (y 002_retos.sql para borrar también los retos al borrar la cuenta).
-- Se puede ejecutar varias veces.
--
-- Privacidad:
--  · Cada persona solo lee su propia fila de perfiles y resumenes.
--  · Lo de los amigos se ve SOLO con mis_amigos(), que filtra en el servidor
--    los datos que cada amigo ha marcado para compartir.
--  · No hay buscador de personas: solo se añade con el código de amigo.
--  · Solo cuentas con correo vinculado (no anónimas) pueden usar amigos.
-- =====================================================================

alter table public.perfiles add column if not exists codigo_amigo text unique;
alter table public.perfiles add column if not exists comparte jsonb not null default '{}'::jsonb;

create table if not exists public.resumenes (
  usuario          uuid primary key references auth.users(id) on delete cascade,
  nivel            int  check (nivel between 1 and 500),
  xp               int  check (xp between 0 and 10000000),
  racha            int  check (racha between 0 and 5000),
  mejor_racha      int  check (mejor_racha between 0 and 5000),
  ppm_7d           numeric check (ppm_7d between 0 and 250),
  ppm_mejor        numeric check (ppm_mejor between 0 and 250),
  prec_7d          numeric check (prec_7d between 0 and 100),
  obj_semana_ok    int  check (obj_semana_ok between 0 and 5000),
  obj_mes_ok       int  check (obj_mes_ok between 0 and 5000),
  min_semana       numeric check (min_semana between 0 and 10080),
  obj_semana_esta  boolean not null default false,   -- objetivo semanal cumplido en la semana actual
  ultima_actividad date,
  actualizado      timestamptz not null default now()
);
alter table public.resumenes enable row level security;
drop policy if exists resumenes_leer_propio on public.resumenes;
create policy resumenes_leer_propio on public.resumenes for select to authenticated using (usuario = auth.uid());

create table if not exists public.amistades (
  id          uuid primary key default gen_random_uuid(),
  de          uuid not null references auth.users(id) on delete cascade,
  para        uuid not null references auth.users(id) on delete cascade,
  estado      text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'bloqueada')),
  bloqueador  uuid references auth.users(id) on delete cascade,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  check (de <> para)
);
-- Una sola fila por pareja, sea cual sea el orden
create unique index if not exists amistades_pareja_idx on public.amistades (least(de, para), greatest(de, para));
create index if not exists amistades_para_idx on public.amistades (para, estado);
alter table public.amistades enable row level security;
drop policy if exists amistades_leer_propias on public.amistades;
create policy amistades_leer_propias on public.amistades for select to authenticated using (auth.uid() in (de, para));

-- Claves que se pueden compartir (todas apagadas por defecto; alias y pulpo siempre)
create or replace function public.comparte_limpio(c jsonb) returns jsonb
language sql immutable set search_path = public, pg_temp as $$
  select coalesce(jsonb_object_agg(k, (v)::boolean), '{}'::jsonb)
  from (select key k, value #>> '{}' v from jsonb_each(coalesce(c, '{}'::jsonb))
        where key in ('nivel', 'racha', 'velocidad', 'precision', 'objetivos', 'actividad', 'logros')
          and jsonb_typeof(value) = 'boolean') x
$$;

create or replace function public.exigir_correo() returns void
language plpgsql stable set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  if public.es_anonimo() then raise exception using message = 'necesita_correo', errcode = 'P0001'; end if;
end $$;

-- ---------- Activar amigos: perfil con alias, pulpo y código de amigo ----------
create or replace function public.activar_amigos(p_alias text, p_pulpo jsonb, p_edad_ok boolean, p_comparte jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare c text; n int := 0;
begin
  perform public.exigir_correo();
  perform public.guardar_alias(p_alias, p_pulpo, p_edad_ok);
  update public.perfiles set comparte = public.comparte_limpio(p_comparte) where usuario = auth.uid();
  if (select codigo_amigo from public.perfiles where usuario = auth.uid()) is null then
    loop
      c := 'PULPO-' || public.generar_codigo(5);
      exit when not exists (select 1 from public.perfiles where codigo_amigo = c);
      n := n + 1; if n > 20 then raise exception using message = 'error', errcode = 'P0001'; end if;
    end loop;
    update public.perfiles set codigo_amigo = c where usuario = auth.uid();
  end if;
  return public.mi_perfil();
end $$;

create or replace function public.mi_perfil() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select case when p.usuario is null then null else jsonb_build_object(
    'alias', p.alias, 'pulpo', p.pulpo, 'codigo_amigo', p.codigo_amigo, 'comparte', p.comparte,
    'correo', auth.jwt() ->> 'email', 'anonimo', public.es_anonimo(),
    'compite', (to_jsonb(p) ->> 'compite')::boolean, 'marcador_general', (to_jsonb(p) ->> 'marcador_general')::boolean) end
  from (select auth.uid() u) x left join public.perfiles p on p.usuario = x.u
$$;

create or replace function public.guardar_comparte(p_comparte jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_correo();
  update public.perfiles set comparte = public.comparte_limpio(p_comparte), actualizado = now() where usuario = auth.uid();
  return public.mi_perfil();
end $$;

create or replace function public.nuevo_codigo_amigo() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare c text;
begin
  perform public.exigir_correo();
  perform public.usar_limite('nuevo_codigo', 5, interval '1 day');
  loop
    c := 'PULPO-' || public.generar_codigo(5);
    exit when not exists (select 1 from public.perfiles where codigo_amigo = c);
  end loop;
  update public.perfiles set codigo_amigo = c where usuario = auth.uid();
  return public.mi_perfil();
end $$;

-- ---------- Resumen público (lo calcula la web con sus datos locales) ----------
create or replace function public.guardar_resumen(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_correo();
  perform public.usar_limite('guardar_resumen', 20, interval '1 hour');
  insert into public.resumenes as r (usuario, nivel, xp, racha, mejor_racha, ppm_7d, ppm_mejor, prec_7d,
    obj_semana_ok, obj_mes_ok, min_semana, obj_semana_esta, ultima_actividad, actualizado)
  values (auth.uid(),
    least(greatest((p->>'nivel')::int, 1), 500), least(greatest((p->>'xp')::int, 0), 10000000),
    least(greatest((p->>'racha')::int, 0), 5000), least(greatest((p->>'mejor_racha')::int, 0), 5000),
    least(greatest((p->>'ppm_7d')::numeric, 0), 250), least(greatest((p->>'ppm_mejor')::numeric, 0), 250),
    least(greatest((p->>'prec_7d')::numeric, 0), 100),
    least(greatest((p->>'obj_semana_ok')::int, 0), 5000), least(greatest((p->>'obj_mes_ok')::int, 0), 5000),
    least(greatest((p->>'min_semana')::numeric, 0), 10080), coalesce((p->>'obj_semana_esta')::boolean, false),
    least((p->>'ultima_actividad')::date, (public.social_ahora() at time zone 'Europe/Madrid')::date + 1), now())
  on conflict (usuario) do update set
    nivel = excluded.nivel, xp = excluded.xp, racha = excluded.racha, mejor_racha = excluded.mejor_racha,
    ppm_7d = excluded.ppm_7d, ppm_mejor = excluded.ppm_mejor, prec_7d = excluded.prec_7d,
    obj_semana_ok = excluded.obj_semana_ok, obj_mes_ok = excluded.obj_mes_ok, min_semana = excluded.min_semana,
    obj_semana_esta = excluded.obj_semana_esta, ultima_actividad = excluded.ultima_actividad, actualizado = now();
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Solicitudes ----------
-- Responde siempre lo mismo, exista o no el código (para no poder rastrear códigos).
create or replace function public.solicitar_amistad(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare otro uuid; pend int;
begin
  perform public.exigir_correo();
  perform public.usar_limite('solicitar_amistad', 50, interval '1 day');
  if not exists (select 1 from public.perfiles where usuario = auth.uid() and codigo_amigo is not null) then
    raise exception using message = 'sin_perfil', errcode = 'P0001';
  end if;
  select count(*) into pend from public.amistades where de = auth.uid() and estado = 'pendiente';
  if pend >= 20 then raise exception using message = 'limite', errcode = 'P0001'; end if;
  if (select count(*) from public.amistades where auth.uid() in (de, para) and estado = 'aceptada') >= 100 then
    raise exception using message = 'limite_amigos', errcode = 'P0001';
  end if;
  select usuario into otro from public.perfiles where codigo_amigo = upper(btrim(p_codigo));
  if otro is not null and otro <> auth.uid() then
    -- Si el otro ya me había pedido amistad, se acepta directamente
    update public.amistades set estado = 'aceptada', actualizado = now()
     where de = otro and para = auth.uid() and estado = 'pendiente';
    if not found then
      insert into public.amistades (de, para) values (auth.uid(), otro) on conflict do nothing;  -- bloqueada o ya existe: nada
    end if;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.solicitudes() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'recibidas', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'alias', p.alias, 'pulpo', p.pulpo, 'creado', a.creado) order by a.creado desc)
       from public.amistades a join public.perfiles p on p.usuario = a.de
       where a.para = auth.uid() and a.estado = 'pendiente'), '[]'::jsonb),
    'enviadas', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'alias', p.alias, 'creado', a.creado) order by a.creado desc)
       from public.amistades a join public.perfiles p on p.usuario = a.para
       where a.de = auth.uid() and a.estado = 'pendiente'), '[]'::jsonb))
$$;

create or replace function public.responder_solicitud(p_id uuid, p_aceptar boolean) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_correo();
  if p_aceptar then
    update public.amistades set estado = 'aceptada', actualizado = now() where id = p_id and para = auth.uid() and estado = 'pendiente';
  else
    delete from public.amistades where id = p_id and para = auth.uid() and estado = 'pendiente';
  end if;
  return jsonb_build_object('ok', found);
end $$;

-- Eliminar amigo o cancelar una solicitud enviada
create or replace function public.eliminar_amigo(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  delete from public.amistades where id = p_id and auth.uid() in (de, para) and estado <> 'bloqueada';
  return jsonb_build_object('ok', found);
end $$;

-- Bloquear: la otra persona deja de verte y no puede volver a pedirte amistad
create or replace function public.bloquear(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update public.amistades set estado = 'bloqueada', bloqueador = auth.uid(), actualizado = now()
   where id = p_id and auth.uid() in (de, para) and estado <> 'bloqueada';
  return jsonb_build_object('ok', found);
end $$;

create or replace function public.desbloquear(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  delete from public.amistades where id = p_id and estado = 'bloqueada' and bloqueador = auth.uid();
  return jsonb_build_object('ok', found);
end $$;

-- ---------- Lo que ves de tus amigos (filtrado aquí, nunca en la web) ----------
create or replace function public.mis_amigos() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(f order by f->>'alias'), '[]'::jsonb) from (
    select jsonb_strip_nulls(jsonb_build_object(
      'id', a.id, 'alias', p.alias, 'pulpo', p.pulpo, 'desde', a.actualizado,
      'nivel',       case when (p.comparte->>'nivel')::boolean then r.nivel end,
      'xp',          case when (p.comparte->>'nivel')::boolean then r.xp end,
      'racha',       case when (p.comparte->>'racha')::boolean then r.racha end,
      'mejor_racha', case when (p.comparte->>'racha')::boolean then r.mejor_racha end,
      'ppm_7d',      case when (p.comparte->>'velocidad')::boolean then r.ppm_7d end,
      'ppm_mejor',   case when (p.comparte->>'velocidad')::boolean then r.ppm_mejor end,
      'prec_7d',     case when (p.comparte->>'precision')::boolean then r.prec_7d end,
      'obj_semana_ok', case when (p.comparte->>'objetivos')::boolean then r.obj_semana_ok end,
      'obj_mes_ok',  case when (p.comparte->>'objetivos')::boolean then r.obj_mes_ok end,
      'min_semana',  case when (p.comparte->>'objetivos')::boolean then r.min_semana end,
      'actividad',   case when (p.comparte->>'actividad')::boolean and r.ultima_actividad is not null then
                       case when r.ultima_actividad >= (public.social_ahora() at time zone 'Europe/Madrid')::date then 'hoy'
                            when r.ultima_actividad >= (public.social_ahora() at time zone 'Europe/Madrid')::date - 6 then 'semana'
                            else 'mas' end end,
      'compite',     (to_jsonb(p) ->> 'compite')::boolean
    )) f
    from public.amistades a
    join public.perfiles p on p.usuario = case when a.de = auth.uid() then a.para else a.de end
    left join public.resumenes r on r.usuario = p.usuario
    where auth.uid() in (a.de, a.para) and a.estado = 'aceptada' and not public.es_anonimo()
    limit 100
  ) x
$$;

-- Bloqueos que hice yo (para poder deshacerlos)
create or replace function public.mis_bloqueos() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'alias', p.alias)), '[]'::jsonb)
  from public.amistades a join public.perfiles p on p.usuario = case when a.de = auth.uid() then a.para else a.de end
  where a.estado = 'bloqueada' and a.bloqueador = auth.uid()
$$;

-- ---------- Descargar y borrar mis datos ----------
create or replace function public.mis_datos() returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare j jsonb; extra jsonb;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  j := jsonb_build_object(
    'exportado', now(), 'correo', auth.jwt() ->> 'email',
    'perfil', (select to_jsonb(p) - 'usuario' from public.perfiles p where usuario = auth.uid()),
    'resumen', (select to_jsonb(r) - 'usuario' from public.resumenes r where usuario = auth.uid()),
    'amigos', public.mis_amigos(), 'solicitudes', public.solicitudes());
  -- Retos de la fase 1, si están instalados
  if to_regclass('public.retos') is not null then
    execute $q$ select jsonb_build_object(
      'retos_creados', coalesce((select jsonb_agg(jsonb_build_object('codigo', codigo, 'texto', texto, 'creado', creado, 'caduca', caduca)) from public.retos where creador = $1), '[]'::jsonb),
      'resultados_retos', coalesce((select jsonb_agg(jsonb_build_object('alias', alias, 'ppm', ppm, 'precision', precision, 'segundos', segundos, 'creado', creado)) from public.resultados where usuario = $1), '[]'::jsonb)) $q$
    into extra using auth.uid();
    j := j || extra;
  end if;
  return j;
end $$;

create or replace function public.borrar_mis_datos() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare t text;
begin
  if auth.uid() is null then raise exception using message = 'sin_sesion', errcode = 'P0001'; end if;
  -- Tablas de las fases 1 y 3 si existen (en orden para respetar referencias)
  foreach t in array array['reacciones', 'logros', 'carrera_jugadores', 'grupo_miembros', 'reportes', 'partidas', 'intentos', 'billetes', 'medallas', 'puntos_semana'] loop
    if to_regclass('public.' || t) is not null then execute format('delete from public.%I where usuario = $1', t) using auth.uid(); end if;
  end loop;
  if to_regclass('public.grupos') is not null then execute 'delete from public.grupos where creador = $1' using auth.uid(); end if;
  if to_regclass('public.carreras') is not null then execute 'delete from public.carreras where anfitrion = $1' using auth.uid(); end if;
  if to_regclass('public.duelos') is not null then execute 'delete from public.duelos where retador = $1 or retado = $1' using auth.uid(); end if;
  if to_regclass('public.retos') is not null then
    execute 'delete from public.denuncias where usuario = $1' using auth.uid();
    execute 'delete from public.resultados where usuario = $1' using auth.uid();
    execute 'delete from public.retos where creador = $1' using auth.uid();
  end if;
  delete from public.amistades where auth.uid() in (de, para);
  delete from public.resumenes where usuario = auth.uid();
  delete from public.perfiles where usuario = auth.uid();
  delete from public.limites where usuario = auth.uid();
  return jsonb_build_object('ok', true);
end $$;

revoke all on table public.resumenes, public.amistades from anon, authenticated;
revoke execute on function public.comparte_limpio(jsonb), public.exigir_correo(), public.activar_amigos(text, jsonb, boolean, jsonb),
  public.mi_perfil(), public.guardar_comparte(jsonb), public.nuevo_codigo_amigo(), public.guardar_resumen(jsonb),
  public.solicitar_amistad(text), public.solicitudes(), public.responder_solicitud(uuid, boolean), public.eliminar_amigo(uuid),
  public.bloquear(uuid), public.desbloquear(uuid), public.mis_amigos(), public.mis_bloqueos(), public.mis_datos(), public.borrar_mis_datos()
  from public, anon, authenticated;
grant execute on function public.activar_amigos(text, jsonb, boolean, jsonb), public.mi_perfil(), public.guardar_comparte(jsonb),
  public.nuevo_codigo_amigo(), public.guardar_resumen(jsonb), public.solicitar_amistad(text), public.solicitudes(),
  public.responder_solicitud(uuid, boolean), public.eliminar_amigo(uuid), public.bloquear(uuid), public.desbloquear(uuid),
  public.mis_amigos(), public.mis_bloqueos(), public.mis_datos(), public.borrar_mis_datos() to authenticated;

-- =====================================================================
-- PARA QUITARLO (antes quita 004 si lo aplicaste):
-- drop function if exists public.borrar_mis_datos(), public.mis_datos(), public.mis_bloqueos(), public.mis_amigos(),
--   public.desbloquear(uuid), public.bloquear(uuid), public.eliminar_amigo(uuid), public.responder_solicitud(uuid, boolean),
--   public.solicitudes(), public.solicitar_amistad(text), public.guardar_resumen(jsonb), public.nuevo_codigo_amigo(),
--   public.guardar_comparte(jsonb), public.mi_perfil(), public.activar_amigos(text, jsonb, boolean, jsonb),
--   public.exigir_correo(), public.comparte_limpio(jsonb);
-- drop table if exists public.amistades, public.resumenes;
-- alter table public.perfiles drop column if exists comparte, drop column if exists codigo_amigo;
-- =====================================================================
