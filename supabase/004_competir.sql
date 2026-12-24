-- =====================================================================
-- Mi mecanografía · apartado social · 004_competir.sql  (FASE 3: competir)
-- Liga semanal entre amigos (esfuerzo y velocidad), duelos asíncronos y
-- marcadores de minijuegos con semilla compartida.
-- Necesita 001, 002 y 003. Se puede ejecutar varias veces.
--
-- · Nadie aparece en ligas ni marcadores sin activar «Participar en competiciones».
-- · Los puntos los calcula el servidor. Los intentos de velocidad y las partidas
--   solo los escribe la Edge Function «validar-intento» (con la clave secreta,
--   dentro de Supabase), después de comprobar el registro de pulsaciones.
--   El registro NO se guarda: se comprueba y se descarta.
-- · Las semanas se crean y se cierran solas cuando alguien entra (no hace falta
--   pg_cron). Si pg_cron está activado, además se cierran el lunes a las 00:05.
-- · Hora de España (Europe/Madrid) para todo lo semanal.
-- =====================================================================

alter table public.perfiles add column if not exists compite boolean not null default false;
alter table public.perfiles add column if not exists marcador_general boolean not null default false;

-- Textos que rotan cada semana (los rellena 005_textos_semana.sql con textos de la web)
create table if not exists public.textos_semana (
  id    text primary key,
  texto text not null check (char_length(texto) between 20 and 2000),
  orden int not null default 0
);

create table if not exists public.semanas (
  id       text primary key,              -- '2027-W03'
  inicio   date not null,
  fin      date not null,
  texto_id text,
  texto    text not null,
  semilla  int not null,
  cerrada  boolean not null default false
);

create table if not exists public.puntos_semana (
  usuario        uuid not null references auth.users(id) on delete cascade,
  semana         text not null references public.semanas(id) on delete cascade,
  minutos        numeric not null default 0,
  obj_semana     boolean not null default false,
  mejora         numeric not null default 0,
  duelos_ganados int not null default 0,
  duelos_jugados int not null default 0,
  puntos         int not null default 0,
  ppm_semana     numeric,
  prec_semana    numeric,
  actualizado    timestamptz not null default now(),
  primary key (usuario, semana)
);

create table if not exists public.billetes (
  id      uuid primary key default gen_random_uuid(),
  usuario uuid not null references auth.users(id) on delete cascade,
  tipo    text not null check (tipo in ('semana', 'duelo', 'juego')),
  ref     text not null,
  creado  timestamptz not null default now(),
  usado   boolean not null default false
);
create index if not exists billetes_usuario_idx on public.billetes (usuario, creado);

create table if not exists public.intentos (
  id             uuid primary key default gen_random_uuid(),
  usuario        uuid not null references auth.users(id) on delete cascade,
  tipo           text not null check (tipo in ('semana', 'duelo')),
  ref            text not null,
  ppm            numeric,
  precision      numeric,
  segundos       numeric,
  validado       boolean not null,
  motivo_rechazo text,
  creado         timestamptz not null default now()
);

create table if not exists public.duelos (
  id              uuid primary key default gen_random_uuid(),
  retador         uuid not null references auth.users(id) on delete cascade,
  retado          uuid not null references auth.users(id) on delete cascade,
  texto_id        text,
  texto           text not null check (char_length(texto) between 20 and 600),
  modo            text not null default 'texto' check (modo in ('texto', 'tiempo')),
  segundos        int check (segundos is null or segundos between 15 and 300),
  estado          text not null default 'pendiente' check (estado in ('pendiente', 'aceptado', 'terminado', 'rechazado', 'caducado')),
  caduca          timestamptz not null,
  intento_retador uuid references public.intentos(id) on delete set null,
  intento_retado  uuid references public.intentos(id) on delete set null,
  ganador         uuid,
  empate          boolean not null default false,
  creado          timestamptz not null default now(),
  check (retador <> retado)
);
create index if not exists duelos_partes_idx on public.duelos (retador, retado, estado);

create table if not exists public.partidas (
  id       uuid primary key default gen_random_uuid(),
  usuario  uuid not null references auth.users(id) on delete cascade,
  juego    text not null,
  semana   text not null,
  semilla  int not null,
  puntos   int not null check (puntos between 0 and 100000),
  duracion numeric,
  validado boolean not null,
  motivo   text,
  creado   timestamptz not null default now()
);
create index if not exists partidas_juego_idx on public.partidas (juego, semana, usuario);

create table if not exists public.medallas (
  usuario uuid not null references auth.users(id) on delete cascade,
  semana  text not null,
  liga    text not null check (liga in ('esfuerzo', 'velocidad', 'participacion')),
  puesto  int not null check (puesto between 0 and 3),     -- 0 = participación
  grupo   int not null default 1,
  visto   boolean not null default false,
  primary key (usuario, semana, liga)
);

alter table public.textos_semana enable row level security;
alter table public.semanas enable row level security;
alter table public.puntos_semana enable row level security;
alter table public.billetes enable row level security;
alter table public.intentos enable row level security;
alter table public.duelos enable row level security;
alter table public.partidas enable row level security;
alter table public.medallas enable row level security;
-- Sin políticas: todo con funciones.

-- Juegos que admiten marcador (los de la sala de minijuegos)
create or replace function public.juego_valido(j text) returns boolean
language sql immutable as $$ select j in ('rocas', 'burbujas', 'cangrejos', 'pesca', 'memoria', 'eco', 'ritmo', 'sprint', 'carriles', 'escalada') $$;

create or replace function public.hoy_es() returns date
language sql stable security definer set search_path = public, pg_temp as $$
  select (public.social_ahora() at time zone 'Europe/Madrid')::date
$$;

create or replace function public.id_semana(d date) returns text
language sql immutable as $$ select to_char(d, 'IYYY-"W"IW') $$;

-- Yo y mis amigos aceptados que compiten (mi grupo de liga)
create or replace function public.grupo_de(u uuid) returns table (usuario uuid)
language sql stable security definer set search_path = public, pg_temp as $$
  select u where exists (select 1 from public.perfiles where usuario = u and compite)
  union
  select case when a.de = u then a.para else a.de end
  from public.amistades a join public.perfiles p on p.usuario = case when a.de = u then a.para else a.de end
  where u in (a.de, a.para) and a.estado = 'aceptada' and p.compite
$$;

-- Recalcula los puntos de esfuerzo de una persona en una semana
create or replace function public.recalcular_puntos(u uuid, s text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare ps public.puntos_semana; previa numeric; mej numeric := 0;
begin
  select * into ps from public.puntos_semana where usuario = u and semana = s;
  if ps.usuario is null then return; end if;
  select avg(ppm_semana) into previa from (
    select ppm_semana from public.puntos_semana
    where usuario = u and semana < s and ppm_semana is not null order by semana desc limit 4) x;
  if previa is not null and ps.ppm_semana is not null then mej := greatest(0, ps.ppm_semana - previa); end if;
  update public.puntos_semana set
    mejora = round(mej, 1),
    puntos = least(150, floor(minutos))::int
           + case when obj_semana then 20 else 0 end
           + least(40, floor(mej * 2))::int
           + duelos_ganados * 10 + duelos_jugados * 3,
    actualizado = now()
  where usuario = u and semana = s;
end $$;

-- Crea la semana actual si falta y cierra las anteriores que sigan abiertas
create or replace function public.asegurar_semana() returns public.semanas
language plpgsql security definer set search_path = public, pg_temp as $$
declare d date := public.hoy_es(); sid text := public.id_semana(d); w public.semanas; n int; t record; viejas text;
begin
  select * into w from public.semanas where id = sid;
  if w.id is null then
    select count(*) into n from public.textos_semana;
    if n > 0 then
      select id, texto into t from public.textos_semana order by orden, id
        offset ((extract(isoyear from d)::int * 53 + extract(week from d)::int) % n) limit 1;
    end if;
    insert into public.semanas (id, inicio, fin, texto_id, texto, semilla)
    values (sid, date_trunc('week', d)::date, date_trunc('week', d)::date + 6, t.id,
            coalesce(t.texto, 'El pulpo practica cada semana un poco y nota que sus ocho brazos escriben cada vez con más soltura y menos fallos.'),
            floor(random() * 2147483646)::int + 1)
    on conflict (id) do nothing;
    select * into w from public.semanas where id = sid;
  end if;
  for viejas in select id from public.semanas where not cerrada and fin < d order by id loop
    perform public.cerrar_semana(viejas);
  end loop;
  return w;
end $$;

-- Cierra una semana: medallas para cada persona dentro de su propio grupo
create or replace function public.cerrar_semana(s text) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare u uuid; tam int; pe int; pv int; n int := 0; mio public.puntos_semana;
begin
  if (select cerrada from public.semanas where id = s) then return 0; end if;
  for u in select ps.usuario from public.puntos_semana ps join public.perfiles p on p.usuario = ps.usuario where ps.semana = s and p.compite loop
    perform public.recalcular_puntos(u, s);
  end loop;
  for u in select ps.usuario from public.puntos_semana ps join public.perfiles p on p.usuario = ps.usuario where ps.semana = s and p.compite loop
    select * into mio from public.puntos_semana where usuario = u and semana = s;
    select count(*) into tam from public.grupo_de(u);
    if tam >= 2 and mio.puntos > 0 then
      select 1 + count(*) into pe from public.puntos_semana x join public.grupo_de(u) g on g.usuario = x.usuario
       where x.semana = s and x.puntos > mio.puntos;
      if pe <= 3 then insert into public.medallas (usuario, semana, liga, puesto, grupo) values (u, s, 'esfuerzo', pe, tam) on conflict do nothing; n := n + 1; end if;
    end if;
    if tam >= 2 and mio.ppm_semana is not null and coalesce(mio.prec_semana, 0) >= 90 then
      select 1 + count(*) into pv from public.puntos_semana x join public.grupo_de(u) g on g.usuario = x.usuario
       where x.semana = s and x.prec_semana >= 90 and x.ppm_semana > mio.ppm_semana;
      if pv <= 3 then insert into public.medallas (usuario, semana, liga, puesto, grupo) values (u, s, 'velocidad', pv, tam) on conflict do nothing; n := n + 1; end if;
    end if;
    if mio.puntos >= 30 then
      insert into public.medallas (usuario, semana, liga, puesto, grupo) values (u, s, 'participacion', 0, tam) on conflict do nothing;
    end if;
  end loop;
  update public.semanas set cerrada = true where id = s;
  return n;
end $$;

-- Al guardar el resumen (fase 2), los minutos y el objetivo de la semana pasan a la liga
create or replace function public.resumen_a_liga() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare w public.semanas;
begin
  if not exists (select 1 from public.perfiles where usuario = new.usuario and compite) then return new; end if;
  w := public.asegurar_semana();
  insert into public.puntos_semana as x (usuario, semana, minutos, obj_semana)
  values (new.usuario, w.id, least(coalesce(new.min_semana, 0), 150), new.obj_semana_esta)
  on conflict (usuario, semana) do update set minutos = excluded.minutos, obj_semana = excluded.obj_semana;
  perform public.recalcular_puntos(new.usuario, w.id);
  return new;
end $$;
drop trigger if exists resumen_a_liga on public.resumenes;
create trigger resumen_a_liga after insert or update on public.resumenes for each row execute function public.resumen_a_liga();

create or replace function public.exigir_competir() returns void
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_correo();
  if not exists (select 1 from public.perfiles where usuario = auth.uid() and compite) then
    raise exception using message = 'no_compite', errcode = 'P0001';
  end if;
end $$;

-- ---------- Interruptores de Perfil › Social ----------
create or replace function public.ajustes_competir(p_compite boolean, p_general boolean default false) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_correo();
  update public.perfiles set compite = coalesce(p_compite, false), marcador_general = coalesce(p_compite, false) and coalesce(p_general, false),
         actualizado = now() where usuario = auth.uid();
  if not found then raise exception using message = 'sin_perfil', errcode = 'P0001'; end if;
  return public.mi_perfil();
end $$;

-- ---------- Semana actual ----------
create or replace function public.semana_actual() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare w public.semanas;
begin
  perform public.exigir_competir();
  w := public.asegurar_semana();
  return jsonb_build_object('id', w.id, 'inicio', w.inicio, 'fin', w.fin, 'texto_id', w.texto_id, 'texto', w.texto,
    'semilla', w.semilla, 'quedan_dias', w.fin - public.hoy_es() + 1);
end $$;

-- ---------- Liga ----------
create or replace function public.liga(p_tipo text default 'esfuerzo') returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare w public.semanas; filas jsonb; yo jsonb;
begin
  perform public.exigir_competir();
  w := public.asegurar_semana();
  if p_tipo = 'velocidad' then
    select coalesce(jsonb_agg(f order by (f->>'orden')::int), '[]'::jsonb) into filas from (
      select jsonb_build_object('orden', row_number() over (order by (x.prec_semana >= 90 and x.ppm_semana is not null) desc nulls last, x.ppm_semana desc nulls last, p.alias),
        'puesto', case when x.prec_semana >= 90 then rank() over (order by (x.prec_semana >= 90) desc nulls last, x.ppm_semana desc nulls last) end,
        'alias', p.alias, 'pulpo', p.pulpo, 'valor', case when x.prec_semana >= 90 then x.ppm_semana end,
        'precision', x.prec_semana, 'yo', p.usuario = auth.uid()) f
      from public.grupo_de(auth.uid()) g join public.perfiles p on p.usuario = g.usuario
      left join public.puntos_semana x on x.usuario = g.usuario and x.semana = w.id) z;
  else
    select coalesce(jsonb_agg(f order by (f->>'orden')::int), '[]'::jsonb) into filas from (
      select jsonb_build_object('orden', row_number() over (order by coalesce(x.puntos, 0) desc, p.alias),
        'puesto', rank() over (order by coalesce(x.puntos, 0) desc),
        'alias', p.alias, 'pulpo', p.pulpo, 'valor', coalesce(x.puntos, 0), 'yo', p.usuario = auth.uid()) f
      from public.grupo_de(auth.uid()) g join public.perfiles p on p.usuario = g.usuario
      left join public.puntos_semana x on x.usuario = g.usuario and x.semana = w.id) z;
  end if;
  select to_jsonb(x) - 'usuario' - 'semana' into yo from public.puntos_semana x where usuario = auth.uid() and semana = w.id;
  return jsonb_build_object('semana', jsonb_build_object('id', w.id, 'inicio', w.inicio, 'fin', w.fin, 'texto_id', w.texto_id,
      'quedan_dias', w.fin - public.hoy_es() + 1),
    'tipo', coalesce(p_tipo, 'esfuerzo'), 'filas', filas, 'desglose', coalesce(yo, '{}'::jsonb));
end $$;

create or replace function public.mis_medallas(p_marcar_vistas boolean default false) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare j jsonb;
begin
  perform public.exigir_correo();
  perform public.asegurar_semana();
  select jsonb_build_object(
    'nuevas', coalesce((select jsonb_agg(jsonb_build_object('semana', semana, 'liga', liga, 'puesto', puesto, 'grupo', grupo) order by semana) from public.medallas where usuario = auth.uid() and not visto), '[]'::jsonb),
    'total', (select jsonb_object_agg(k, n) from (select liga || '_' || puesto k, count(*) n from public.medallas where usuario = auth.uid() group by 1) t)
  ) into j;
  if p_marcar_vistas then update public.medallas set visto = true where usuario = auth.uid() and not visto; end if;
  return j;
end $$;

-- ---------- Duelos ----------
create or replace function public.caducar_duelos() returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  update public.duelos set estado = 'caducado' where estado in ('pendiente', 'aceptado') and caduca < public.social_ahora();
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.crear_duelo(p_amistad uuid, p_texto text, p_texto_id text default null,
  p_modo text default 'texto', p_segundos int default null, p_horas int default 24) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare otro uuid; t text; d public.duelos;
begin
  perform public.exigir_competir();
  select case when a.de = auth.uid() then a.para else a.de end into otro
    from public.amistades a where a.id = p_amistad and auth.uid() in (a.de, a.para) and a.estado = 'aceptada';
  if otro is null then raise exception using message = 'no_amigo', errcode = 'P0001'; end if;
  if not exists (select 1 from public.perfiles where usuario = otro and compite) then raise exception using message = 'amigo_no_compite', errcode = 'P0001'; end if;
  if p_horas not in (24, 48) then raise exception using message = 'datos_no_validos', errcode = 'P0001'; end if;
  if p_modo not in ('texto', 'tiempo') or (p_modo = 'tiempo' and (p_segundos is null or p_segundos not between 15 and 300)) then
    raise exception using message = 'datos_no_validos', errcode = 'P0001';
  end if;
  t := regexp_replace(btrim(coalesce(p_texto, '')), '\s+', ' ', 'g');
  if char_length(t) not between 20 and 600 then raise exception using message = 'texto_largo', errcode = 'P0001'; end if;
  if not public.texto_limpio(t) then raise exception using message = 'texto_no_valido', errcode = 'P0001'; end if;
  perform public.caducar_duelos();
  if (select count(*) from public.duelos where retador = auth.uid() and estado in ('pendiente', 'aceptado')) >= 5 then
    raise exception using message = 'limite_duelos', errcode = 'P0001';
  end if;
  if (select count(*) from public.duelos where retador = auth.uid() and retado = otro and creado > public.social_ahora() - interval '1 day') >= 3 then
    raise exception using message = 'limite_duelos', errcode = 'P0001';
  end if;
  insert into public.duelos (retador, retado, texto_id, texto, modo, segundos, caduca)
  values (auth.uid(), otro, left(p_texto_id, 60), t, p_modo, case when p_modo = 'tiempo' then p_segundos end,
          public.social_ahora() + make_interval(hours => p_horas))
  returning * into d;
  return jsonb_build_object('id', d.id, 'caduca', d.caduca);
end $$;

create or replace function public.responder_duelo(p_id uuid, p_aceptar boolean) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.exigir_competir();
  perform public.caducar_duelos();
  update public.duelos set estado = case when p_aceptar then 'aceptado' else 'rechazado' end
   where id = p_id and retado = auth.uid() and estado = 'pendiente';
  return jsonb_build_object('ok', found);
end $$;

create or replace function public.mis_duelos() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare j jsonb;
begin
  perform public.exigir_correo();
  perform public.caducar_duelos();
  select coalesce(jsonb_agg(f order by (f->>'abierto')::boolean desc, f->>'creado' desc), '[]'::jsonb) into j from (
    select jsonb_build_object(
      'id', d.id, 'soy', case when d.retador = auth.uid() then 'retador' else 'retado' end,
      'rival', p.alias, 'rival_pulpo', p.pulpo, 'texto_id', d.texto_id, 'modo', d.modo, 'segundos', d.segundos,
      'estado', d.estado, 'caduca', d.caduca, 'creado', d.creado, 'abierto', d.estado in ('pendiente', 'aceptado'),
      'mi_marca', (select jsonb_build_object('ppm', i.ppm, 'precision', i.precision, 'validado', i.validado) from public.intentos i
                   where i.id = case when d.retador = auth.uid() then d.intento_retador else d.intento_retado end),
      -- La marca del retador no se enseña al retado hasta que juega
      'su_marca', case when d.retado = auth.uid() and d.intento_retado is null then null else
                  (select jsonb_build_object('ppm', i.ppm, 'precision', i.precision, 'validado', i.validado) from public.intentos i
                   where i.id = case when d.retador = auth.uid() then d.intento_retado else d.intento_retador end) end,
      'rival_ha_jugado', (case when d.retador = auth.uid() then d.intento_retado else d.intento_retador end) is not null,
      'resultado', case when d.estado <> 'terminado' then null when d.empate then 'empate' when d.ganador = auth.uid() then 'ganado' else 'perdido' end,
      'puedo_jugar', (d.retador = auth.uid() and d.intento_retador is null and d.estado in ('pendiente', 'aceptado'))
                  or (d.retado = auth.uid() and d.intento_retado is null and d.estado = 'aceptado'),
      'puedo_responder', d.retado = auth.uid() and d.estado = 'pendiente',
      'amistad', (select a.id from public.amistades a where a.estado = 'aceptada'
                  and least(a.de, a.para) = least(d.retador, d.retado) and greatest(a.de, a.para) = greatest(d.retador, d.retado))) f
    from public.duelos d
    join public.perfiles p on p.usuario = case when d.retador = auth.uid() then d.retado else d.retador end
    where auth.uid() in (d.retador, d.retado)
      and (d.estado in ('pendiente', 'aceptado') or d.creado > public.social_ahora() - interval '60 days')
    order by d.creado desc limit 60) x;
  return j;
end $$;

-- ---------- Billetes (antes de jugar algo que compite) ----------
create or replace function public.pedir_billete(p_tipo text, p_ref text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare w public.semanas; d public.duelos; b uuid; r text;
begin
  perform public.exigir_competir();
  perform public.usar_limite('pedir_billete', 60, interval '1 hour');
  w := public.asegurar_semana();
  if p_tipo = 'semana' then
    insert into public.billetes (usuario, tipo, ref) values (auth.uid(), 'semana', w.id) returning id into b;
    return jsonb_build_object('billete', b, 'texto', w.texto, 'texto_id', w.texto_id, 'modo', 'tiempo', 'segundos', 60);
  elsif p_tipo = 'duelo' then
    perform public.caducar_duelos();
    select * into d from public.duelos where id = p_ref::uuid
      and ((retador = auth.uid() and intento_retador is null and estado in ('pendiente', 'aceptado'))
        or (retado = auth.uid() and intento_retado is null and estado = 'aceptado'));
    if d.id is null then raise exception using message = 'duelo_no_disponible', errcode = 'P0001'; end if;
    insert into public.billetes (usuario, tipo, ref) values (auth.uid(), 'duelo', d.id::text) returning id into b;
    return jsonb_build_object('billete', b, 'texto', d.texto, 'texto_id', d.texto_id, 'modo', d.modo, 'segundos', d.segundos);
  elsif p_tipo = 'juego' and public.juego_valido(p_ref) then
    insert into public.billetes (usuario, tipo, ref) values (auth.uid(), 'juego', p_ref) returning id into b;
    return jsonb_build_object('billete', b, 'juego', p_ref, 'semilla', w.semilla, 'semana', w.id);
  end if;
  raise exception using message = 'datos_no_validos', errcode = 'P0001';
end $$;

-- ---------- Marcadores de minijuegos ----------
create or replace function public.marcador_juego(p_juego text, p_ambito text default 'semana') returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare w public.semanas; j jsonb;
begin
  perform public.exigir_competir();
  if not public.juego_valido(p_juego) then raise exception using message = 'datos_no_validos', errcode = 'P0001'; end if;
  w := public.asegurar_semana();
  if p_ambito = 'general' then
    if not (select marcador_general from public.perfiles where usuario = auth.uid()) then raise exception using message = 'no_general', errcode = 'P0001'; end if;
    select coalesce(jsonb_agg(f order by (f->>'puntos')::int desc), '[]'::jsonb) into j from (
      select jsonb_build_object('alias', p.alias, 'pulpo', p.pulpo, 'puntos', max(x.puntos), 'yo', p.usuario = auth.uid()) f
      from public.partidas x join public.perfiles p on p.usuario = x.usuario
      where x.juego = p_juego and x.semana = w.id and x.validado and p.marcador_general and p.compite
      group by p.usuario, p.alias, p.pulpo order by max(x.puntos) desc limit 50) z;
  else
    select coalesce(jsonb_agg(f order by (f->>'puntos')::int desc nulls last), '[]'::jsonb) into j from (
      select jsonb_build_object('alias', p.alias, 'pulpo', p.pulpo, 'yo', p.usuario = auth.uid(),
        'puntos', (select max(x.puntos) from public.partidas x where x.usuario = g.usuario and x.juego = p_juego and x.validado
                    and (p_ambito = 'siempre' or x.semana = w.id))) f
      from public.grupo_de(auth.uid()) g join public.perfiles p on p.usuario = g.usuario) z;
  end if;
  return jsonb_build_object('juego', p_juego, 'ambito', p_ambito, 'semana', w.id, 'filas', j);
end $$;

-- =====================================================================
-- Funciones SOLO para la Edge Function validar-intento (clave secreta, dentro de Supabase)
-- =====================================================================

-- Datos del billete para validar (y comprueba que es de ese usuario y no se ha usado)
create or replace function public.billete_para_validar(p_billete uuid, p_usuario uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare b public.billetes; w public.semanas; d public.duelos;
begin
  select * into b from public.billetes where id = p_billete and usuario = p_usuario;
  if b.id is null then raise exception using message = 'billete_no_valido', errcode = 'P0001'; end if;
  if b.usado then raise exception using message = 'billete_usado', errcode = 'P0001'; end if;
  if b.creado < public.social_ahora() - interval '2 hours' then raise exception using message = 'billete_caducado', errcode = 'P0001'; end if;
  if b.tipo = 'semana' then
    select * into w from public.semanas where id = b.ref;
    return jsonb_build_object('tipo', b.tipo, 'ref', b.ref, 'texto', w.texto, 'modo', 'tiempo', 'segundos', 60,
      'emitido', b.creado, 'ahora', public.social_ahora());
  elsif b.tipo = 'duelo' then
    select * into d from public.duelos where id = b.ref::uuid;
    return jsonb_build_object('tipo', b.tipo, 'ref', b.ref, 'texto', d.texto, 'modo', d.modo, 'segundos', d.segundos,
      'emitido', b.creado, 'ahora', public.social_ahora());
  else
    w := public.asegurar_semana();
    return jsonb_build_object('tipo', b.tipo, 'ref', b.ref, 'semilla', w.semilla, 'semana', w.id,
      'emitido', b.creado, 'ahora', public.social_ahora());
  end if;
end $$;

-- Guarda un intento ya comprobado (semana o duelo) y actualiza liga y duelos
create or replace function public.guardar_intento(p_billete uuid, p_usuario uuid, p_ppm numeric, p_precision numeric,
  p_segundos numeric, p_validado boolean, p_motivo text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare b public.billetes; i uuid; d public.duelos; w public.semanas; mr public.intentos; ma public.intentos;
        gan uuid; emp boolean := false; okr boolean; oka boolean;
begin
  update public.billetes set usado = true where id = p_billete and usuario = p_usuario and not usado returning * into b;
  if b.id is null then raise exception using message = 'billete_no_valido', errcode = 'P0001'; end if;
  insert into public.intentos (usuario, tipo, ref, ppm, precision, segundos, validado, motivo_rechazo)
  values (p_usuario, b.tipo, b.ref, round(p_ppm, 1), round(p_precision, 1), round(p_segundos, 1), p_validado, left(p_motivo, 200))
  returning id into i;
  w := public.asegurar_semana();
  if b.tipo = 'semana' and p_validado and b.ref = w.id then
    insert into public.puntos_semana (usuario, semana) values (p_usuario, w.id) on conflict do nothing;
    update public.puntos_semana set
      ppm_semana = case when p_precision >= 90 and (ppm_semana is null or p_ppm > ppm_semana or coalesce(prec_semana, 0) < 90) then round(p_ppm, 1) else ppm_semana end,
      prec_semana = case when p_precision >= 90 and (ppm_semana is null or p_ppm > ppm_semana or coalesce(prec_semana, 0) < 90) then round(p_precision, 1)
                         when ppm_semana is null then round(p_precision, 1) else prec_semana end
    where usuario = p_usuario and semana = w.id;
    perform public.recalcular_puntos(p_usuario, w.id);
  elsif b.tipo = 'duelo' then
    update public.duelos set
      intento_retador = case when retador = p_usuario then i else intento_retador end,
      intento_retado  = case when retado  = p_usuario then i else intento_retado end
    where id = b.ref::uuid returning * into d;
    if d.intento_retador is not null and d.intento_retado is not null then
      select * into mr from public.intentos where id = d.intento_retador;
      select * into ma from public.intentos where id = d.intento_retado;
      -- Un intento no validado cuenta como 0
      okr := mr.validado and mr.precision >= 90; oka := ma.validado and ma.precision >= 90;
      if okr and oka then
        if abs(mr.ppm - ma.ppm) < 1 then emp := true; elsif mr.ppm > ma.ppm then gan := d.retador; else gan := d.retado; end if;
      elsif okr then gan := d.retador;
      elsif oka then gan := d.retado;
      else
        if not mr.validado and not ma.validado then emp := true;
        elsif not ma.validado then gan := d.retador;
        elsif not mr.validado then gan := d.retado;
        elsif abs(mr.precision - ma.precision) < 0.5 then emp := true;
        elsif mr.precision > ma.precision then gan := d.retador; else gan := d.retado; end if;
      end if;
      update public.duelos set estado = 'terminado', ganador = gan, empate = emp where id = d.id;
      -- Puntos de la semana en curso para los dos
      insert into public.puntos_semana (usuario, semana) values (d.retador, w.id), (d.retado, w.id) on conflict do nothing;
      update public.puntos_semana set duelos_jugados = duelos_jugados + 1,
             duelos_ganados = duelos_ganados + case when usuario = gan then 1 else 0 end
       where semana = w.id and usuario in (d.retador, d.retado);
      perform public.recalcular_puntos(d.retador, w.id);
      perform public.recalcular_puntos(d.retado, w.id);
    end if;
  end if;
  return jsonb_build_object('id', i, 'validado', p_validado, 'motivo', p_motivo);
end $$;

create or replace function public.guardar_partida(p_billete uuid, p_usuario uuid, p_puntos int, p_duracion numeric,
  p_validado boolean, p_motivo text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare b public.billetes; w public.semanas;
begin
  update public.billetes set usado = true where id = p_billete and usuario = p_usuario and not usado and tipo = 'juego' returning * into b;
  if b.id is null then raise exception using message = 'billete_no_valido', errcode = 'P0001'; end if;
  w := public.asegurar_semana();
  insert into public.partidas (usuario, juego, semana, semilla, puntos, duracion, validado, motivo)
  values (p_usuario, b.ref, w.id, w.semilla, greatest(0, least(p_puntos, 100000)), p_duracion, p_validado, left(p_motivo, 200));
  return jsonb_build_object('validado', p_validado, 'motivo', p_motivo);
end $$;

-- Tarea programada (lunes 00:05 y cada hora): semana nueva, cierre de la anterior y duelos caducados
create or replace function public.tarea_competir() returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.asegurar_semana();
  perform public.caducar_duelos();
  delete from public.billetes where creado < now() - interval '2 days';
end $$;

revoke all on table public.textos_semana, public.semanas, public.puntos_semana, public.billetes, public.intentos,
  public.duelos, public.partidas, public.medallas from anon, authenticated;
revoke execute on function public.juego_valido(text), public.hoy_es(), public.id_semana(date), public.grupo_de(uuid),
  public.recalcular_puntos(uuid, text), public.asegurar_semana(), public.cerrar_semana(text), public.resumen_a_liga(),
  public.exigir_competir(), public.ajustes_competir(boolean, boolean), public.semana_actual(), public.liga(text),
  public.mis_medallas(boolean), public.caducar_duelos(), public.crear_duelo(uuid, text, text, text, int, int),
  public.responder_duelo(uuid, boolean), public.mis_duelos(), public.pedir_billete(text, text), public.marcador_juego(text, text),
  public.billete_para_validar(uuid, uuid), public.guardar_intento(uuid, uuid, numeric, numeric, numeric, boolean, text),
  public.guardar_partida(uuid, uuid, int, numeric, boolean, text), public.tarea_competir()
  from public, anon, authenticated;
grant execute on function public.ajustes_competir(boolean, boolean), public.semana_actual(), public.liga(text),
  public.mis_medallas(boolean), public.crear_duelo(uuid, text, text, text, int, int), public.responder_duelo(uuid, boolean),
  public.mis_duelos(), public.pedir_billete(text, text), public.marcador_juego(text, text) to authenticated;
grant execute on function public.billete_para_validar(uuid, uuid), public.guardar_intento(uuid, uuid, numeric, numeric, numeric, boolean, text),
  public.guardar_partida(uuid, uuid, int, numeric, boolean, text), public.tarea_competir(), public.cerrar_semana(text) to service_role;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('mecanografia-competir', '5 * * * *', 'select public.tarea_competir()');
  end if;
end $$;

-- =====================================================================
-- PARA QUITARLO:
-- do $$ begin if exists (select 1 from pg_extension where extname = 'pg_cron') then perform cron.unschedule('mecanografia-competir'); end if; end $$;
-- drop trigger if exists resumen_a_liga on public.resumenes;
-- drop function if exists public.tarea_competir(), public.guardar_partida(uuid, uuid, int, numeric, boolean, text),
--   public.guardar_intento(uuid, uuid, numeric, numeric, numeric, boolean, text), public.billete_para_validar(uuid, uuid),
--   public.marcador_juego(text, text), public.pedir_billete(text, text), public.mis_duelos(), public.responder_duelo(uuid, boolean),
--   public.crear_duelo(uuid, text, text, text, int, int), public.caducar_duelos(), public.mis_medallas(boolean), public.liga(text),
--   public.semana_actual(), public.ajustes_competir(boolean, boolean), public.exigir_competir(), public.resumen_a_liga(),
--   public.cerrar_semana(text), public.asegurar_semana(), public.recalcular_puntos(uuid, text), public.grupo_de(uuid),
--   public.id_semana(date), public.hoy_es(), public.juego_valido(text);
-- drop table if exists public.medallas, public.partidas, public.duelos, public.intentos, public.billetes,
--   public.puntos_semana, public.semanas, public.textos_semana;
-- alter table public.perfiles drop column if exists compite, drop column if exists marcador_general;
-- =====================================================================
