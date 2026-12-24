-- =====================================================================
-- Mi mecanografía · apartado social · 006_red.sql  (FASE 4: red social sin texto libre)
-- Muro de logros de amigos, reacciones con emojis predefinidos y grupos (clases, equipos)
-- con un código. Necesita 001-003 (y 004 para el ranking semanal de los grupos).
-- Se puede ejecutar varias veces.
--
-- Principios:
--  · NADIE escribe texto libre: los logros salen de una lista cerrada de tipos con un
--    número, las reacciones son 8 emojis y lo único con texto es el nombre del grupo
--    (con filtro de palabras).
--  · Un logro solo lo ven tus amigos y tus compañeros de grupo, y solo si marcas
--    «Mis logros» en lo que compartes.
-- =====================================================================

create table if not exists public.logros (
  id      uuid primary key default gen_random_uuid(),
  usuario uuid not null references auth.users(id) on delete cascade,
  tipo    text not null check (tipo in ('racha', 'nivel', 'obj_semana', 'obj_mes', 'record_ppm', 'medalla_oro', 'duelo_ganado')),
  dato    int not null check (dato between 0 and 100000),
  creado  timestamptz not null default now()
);
create unique index if not exists logros_unico_idx on public.logros (usuario, tipo, dato);
create index if not exists logros_creado_idx on public.logros (usuario, creado desc);

create table if not exists public.reacciones (
  logro_id uuid not null references public.logros(id) on delete cascade,
  usuario  uuid not null references auth.users(id) on delete cascade,
  emoji    text not null check (emoji in ('👏', '🔥', '🐙', '💪', '🎉', '⭐', '😮', '❤️')),
  creado   timestamptz not null default now(),
  primary key (logro_id, usuario)
);

create table if not exists public.grupos (
  id      uuid primary key default gen_random_uuid(),
  codigo  text not null unique check (codigo ~ '^[2-9A-HJKMNP-Z]{6}$'),
  nombre  text not null check (char_length(nombre) between 2 and 30),
  creador uuid not null references auth.users(id) on delete cascade,
  creado  timestamptz not null default now()
);
create table if not exists public.grupo_miembros (
  id      uuid primary key default gen_random_uuid(),
  grupo   uuid not null references public.grupos(id) on delete cascade,
  usuario uuid not null references auth.users(id) on delete cascade,
  rol     text not null default 'miembro' check (rol in ('admin', 'miembro')),
  unido   timestamptz not null default now(),
  unique (grupo, usuario)
);
create index if not exists grupo_miembros_usuario_idx on public.grupo_miembros (usuario);

alter table public.logros enable row level security;
alter table public.reacciones enable row level security;
alter table public.grupos enable row level security;
alter table public.grupo_miembros enable row level security;
revoke all on table public.logros, public.reacciones, public.grupos, public.grupo_miembros from anon, authenticated;

-- ¿Puede la persona u ver los logros de la persona v? (amigos aceptados o mismo grupo)
create or replace function public.ve_a(u uuid, v uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select u = v
      or exists (select 1 from public.amistades a where a.estado = 'aceptada'
                 and least(a.de, a.para) = least(u, v) and greatest(a.de, a.para) = greatest(u, v))
      or exists (select 1 from public.grupo_miembros x join public.grupo_miembros y on y.grupo = x.grupo
                 where x.usuario = u and y.usuario = v)
$$;

-- ---------- Publicar un logro (la web lo llama cuando consigues algo) ----------
create or replace function public.publicar_logro(p_tipo text, p_dato int) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_correo();
  perform public.usar_limite('publicar_logro', 20, interval '1 day');
  if not coalesce((select (comparte->>'logros')::boolean from public.perfiles where usuario = auth.uid()), false) then
    return jsonb_build_object('publicado', false, 'motivo', 'no_comparte');
  end if;
  -- Valores razonables por tipo
  if (p_tipo = 'racha' and p_dato not between 3 and 5000) or (p_tipo = 'nivel' and p_dato not between 2 and 500)
     or (p_tipo in ('obj_semana', 'obj_mes') and p_dato not between 1 and 5000) or (p_tipo = 'record_ppm' and p_dato not between 10 and 250)
     or (p_tipo = 'medalla_oro' and p_dato < 1) or (p_tipo = 'duelo_ganado' and p_dato not between 1 and 100000) then
    raise exception using message = 'datos_no_validos', errcode = 'P0001';
  end if;
  insert into public.logros (usuario, tipo, dato) values (auth.uid(), p_tipo, p_dato) on conflict do nothing;
  return jsonb_build_object('publicado', found);
end $$;

-- ---------- Muro: logros de amigos y compañeros de grupo (últimos 30 días) ----------
create or replace function public.muro(p_grupo uuid default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare j jsonb;
begin
  perform public.exigir_correo();
  if p_grupo is not null and not exists (select 1 from public.grupo_miembros where grupo = p_grupo and usuario = auth.uid()) then
    raise exception using message = 'no_en_grupo', errcode = 'P0001';
  end if;
  select coalesce(jsonb_agg(f order by f->>'creado' desc), '[]'::jsonb) into j from (
    select jsonb_build_object(
      'id', l.id, 'alias', p.alias, 'pulpo', p.pulpo, 'tipo', l.tipo, 'dato', l.dato, 'creado', l.creado, 'mio', l.usuario = auth.uid(),
      'reacciones', coalesce((select jsonb_object_agg(e, n) from (select emoji e, count(*) n from public.reacciones r where r.logro_id = l.id group by emoji) t), '{}'::jsonb),
      'mi_reaccion', (select emoji from public.reacciones r where r.logro_id = l.id and r.usuario = auth.uid())) f
    from public.logros l join public.perfiles p on p.usuario = l.usuario
    where l.creado > now() - interval '30 days'
      and coalesce((p.comparte->>'logros')::boolean, false)
      and (case when p_grupo is null then public.ve_a(auth.uid(), l.usuario)
                else exists (select 1 from public.grupo_miembros g where g.grupo = p_grupo and g.usuario = l.usuario) end)
      and not exists (select 1 from public.amistades b where b.estado = 'bloqueada'
                      and least(b.de, b.para) = least(auth.uid(), l.usuario) and greatest(b.de, b.para) = greatest(auth.uid(), l.usuario))
    order by l.creado desc limit 60) x;
  return j;
end $$;

-- ---------- Reaccionar (p_emoji null = quitar la reacción) ----------
create or replace function public.reaccionar(p_logro uuid, p_emoji text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare dueno uuid;
begin
  perform public.exigir_correo();
  select usuario into dueno from public.logros where id = p_logro;
  if dueno is null or not public.ve_a(auth.uid(), dueno) then raise exception using message = 'logro_no_existe', errcode = 'P0001'; end if;
  if p_emoji is null then
    delete from public.reacciones where logro_id = p_logro and usuario = auth.uid();
  else
    perform public.usar_limite('reaccionar', 200, interval '1 day');
    insert into public.reacciones (logro_id, usuario, emoji) values (p_logro, auth.uid(), p_emoji)
    on conflict (logro_id, usuario) do update set emoji = excluded.emoji, creado = now();
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Grupos ----------
create or replace function public.crear_grupo(p_nombre text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare c text; g public.grupos; n int := 0;
begin
  perform public.exigir_correo();
  if not exists (select 1 from public.perfiles where usuario = auth.uid() and edad_ok) then raise exception using message = 'sin_perfil', errcode = 'P0001'; end if;
  if char_length(btrim(coalesce(p_nombre, ''))) not between 2 and 30 or not public.texto_limpio(p_nombre) then
    raise exception using message = 'nombre_no_valido', errcode = 'P0001';
  end if;
  perform public.usar_limite('crear_grupo', 5, interval '1 day');
  if (select count(*) from public.grupo_miembros where usuario = auth.uid()) >= 10 then raise exception using message = 'limite_grupos', errcode = 'P0001'; end if;
  loop
    c := public.generar_codigo(6);
    exit when not exists (select 1 from public.grupos where codigo = c);
    n := n + 1; if n > 20 then raise exception using message = 'error', errcode = 'P0001'; end if;
  end loop;
  insert into public.grupos (codigo, nombre, creador) values (c, btrim(p_nombre), auth.uid()) returning * into g;
  insert into public.grupo_miembros (grupo, usuario, rol) values (g.id, auth.uid(), 'admin');
  return jsonb_build_object('id', g.id, 'codigo', g.codigo, 'nombre', g.nombre);
end $$;

create or replace function public.unirse_grupo(p_codigo text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare g public.grupos;
begin
  perform public.exigir_correo();
  if not exists (select 1 from public.perfiles where usuario = auth.uid() and edad_ok) then raise exception using message = 'sin_perfil', errcode = 'P0001'; end if;
  perform public.usar_limite('unirse_grupo', 20, interval '1 hour');
  select * into g from public.grupos where codigo = upper(btrim(p_codigo));
  if g.id is null then raise exception using message = 'grupo_no_existe', errcode = 'P0001'; end if;
  if exists (select 1 from public.grupo_miembros where grupo = g.id and usuario = auth.uid()) then
    return jsonb_build_object('id', g.id, 'nombre', g.nombre, 'ya_estaba', true);
  end if;
  if (select count(*) from public.grupo_miembros where grupo = g.id) >= 40 then raise exception using message = 'grupo_lleno', errcode = 'P0001'; end if;
  if (select count(*) from public.grupo_miembros where usuario = auth.uid()) >= 10 then raise exception using message = 'limite_grupos', errcode = 'P0001'; end if;
  insert into public.grupo_miembros (grupo, usuario) values (g.id, auth.uid());
  return jsonb_build_object('id', g.id, 'nombre', g.nombre, 'ya_estaba', false);
end $$;

create or replace function public.mis_grupos() returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_correo();
  return coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'nombre', g.nombre, 'rol', m.rol,
      'codigo', case when m.rol = 'admin' then g.codigo end,
      'miembros', (select count(*) from public.grupo_miembros x where x.grupo = g.id)) order by g.nombre)
    from public.grupo_miembros m join public.grupos g on g.id = m.grupo where m.usuario = auth.uid()), '[]'::jsonb);
end $$;

-- Miembros y, si compiten, sus puntos de la semana (el mismo ranking de esfuerzo de la fase 3)
create or replace function public.ver_grupo(p_grupo uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare g public.grupos; sid text; soy_admin boolean; lista jsonb;
begin
  perform public.exigir_correo();
  select * into g from public.grupos where id = p_grupo;
  if g.id is null or not exists (select 1 from public.grupo_miembros where grupo = p_grupo and usuario = auth.uid()) then
    raise exception using message = 'no_en_grupo', errcode = 'P0001';
  end if;
  select rol = 'admin' into soy_admin from public.grupo_miembros where grupo = p_grupo and usuario = auth.uid();
  sid := public.id_semana(public.hoy_es());
  select coalesce(jsonb_agg(f order by (f->>'puntos')::int desc nulls last, f->>'alias'), '[]'::jsonb) into lista from (
    select jsonb_build_object('miembro', m.id, 'alias', p.alias, 'pulpo', p.pulpo, 'rol', m.rol, 'yo', m.usuario = auth.uid(),
      'puntos', case when p.compite then coalesce((select x.puntos from public.puntos_semana x where x.usuario = m.usuario and x.semana = sid), 0) end) f
    from public.grupo_miembros m join public.perfiles p on p.usuario = m.usuario where m.grupo = p_grupo) t;
  return jsonb_build_object('id', g.id, 'nombre', g.nombre, 'codigo', case when soy_admin then g.codigo end, 'soy_admin', soy_admin,
    'semana', sid, 'miembros', lista);
end $$;

create or replace function public.salir_grupo(p_grupo uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare rol_ text; quedan int;
begin
  perform public.exigir_correo();
  select rol into rol_ from public.grupo_miembros where grupo = p_grupo and usuario = auth.uid();
  if rol_ is null then return jsonb_build_object('ok', false); end if;
  delete from public.grupo_miembros where grupo = p_grupo and usuario = auth.uid();
  select count(*) into quedan from public.grupo_miembros where grupo = p_grupo;
  if quedan = 0 then delete from public.grupos where id = p_grupo;
  elsif rol_ = 'admin' and not exists (select 1 from public.grupo_miembros where grupo = p_grupo and rol = 'admin') then
    update public.grupo_miembros set rol = 'admin' where id = (select id from public.grupo_miembros where grupo = p_grupo order by unido limit 1);
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Solo una persona administradora puede expulsar (por el id de miembro que da ver_grupo)
create or replace function public.expulsar_de_grupo(p_miembro uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_correo();
  delete from public.grupo_miembros m where m.id = p_miembro and m.usuario <> auth.uid()
    and exists (select 1 from public.grupo_miembros a where a.grupo = m.grupo and a.usuario = auth.uid() and a.rol = 'admin');
  return jsonb_build_object('ok', found);
end $$;

create or replace function public.cambiar_codigo_grupo(p_grupo uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare c text;
begin
  perform public.exigir_correo();
  if not exists (select 1 from public.grupo_miembros where grupo = p_grupo and usuario = auth.uid() and rol = 'admin') then raise exception using message = 'no_admin', errcode = 'P0001'; end if;
  loop c := public.generar_codigo(6); exit when not exists (select 1 from public.grupos where codigo = c); end loop;
  update public.grupos set codigo = c where id = p_grupo;
  return jsonb_build_object('codigo', c);
end $$;

revoke execute on function public.ve_a(uuid, uuid), public.publicar_logro(text, int), public.muro(uuid), public.reaccionar(uuid, text),
  public.crear_grupo(text), public.unirse_grupo(text), public.mis_grupos(), public.ver_grupo(uuid), public.salir_grupo(uuid),
  public.expulsar_de_grupo(uuid), public.cambiar_codigo_grupo(uuid) from public, anon, authenticated;
grant execute on function public.publicar_logro(text, int), public.muro(uuid), public.reaccionar(uuid, text), public.crear_grupo(text),
  public.unirse_grupo(text), public.mis_grupos(), public.ver_grupo(uuid), public.salir_grupo(uuid), public.expulsar_de_grupo(uuid),
  public.cambiar_codigo_grupo(uuid) to authenticated;

-- =====================================================================
-- PARA QUITARLO:
-- drop function if exists public.cambiar_codigo_grupo(uuid), public.expulsar_de_grupo(uuid), public.salir_grupo(uuid), public.ver_grupo(uuid),
--   public.mis_grupos(), public.unirse_grupo(text), public.crear_grupo(text), public.reaccionar(uuid, text), public.muro(uuid),
--   public.publicar_logro(text, int), public.ve_a(uuid, uuid);
-- drop table if exists public.reacciones, public.logros, public.grupo_miembros, public.grupos;
-- =====================================================================
