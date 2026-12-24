-- =====================================================================
-- Mi mecanografía · pruebas de seguridad de las fases 4 y 5 (red social, carreras y moderación)
--
-- Úsalo SOLO en el proyecto de PRUEBAS (mi-mecanografia-pruebas), después de aplicar 001-008.
-- Todo va dentro de una transacción que termina en ROLLBACK: no deja nada guardado.
-- Si todo va bien, termina con «TODAS LAS PRUEBAS PASAN». Si algo falla, se para
-- con un error que dice qué prueba ha fallado.
--
-- Personas de prueba: A y B son amigos, C es una desconocida.
-- =====================================================================
begin;

create schema if not exists pruebas_meca;
create or replace function pruebas_meca.ok(c boolean, nombre text) returns void language plpgsql as $$
begin
  if c is distinct from true then raise exception 'FALLA: %', nombre; end if;
  raise notice 'ok · %', nombre;
end $$;
-- Ejecuta sql y comprueba que da error (si es_msg no es null, que el mensaje sea ese)
create or replace function pruebas_meca.falla(sql text, nombre text, es_msg text default null) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when others then
    if es_msg is not null and sqlerrm <> es_msg then raise exception 'FALLA: % (error «%», se esperaba «%»)', nombre, sqlerrm, es_msg; end if;
    raise notice 'ok · % (rechazado: %)', nombre, sqlerrm;
    return;
  end;
  raise exception 'FALLA: % (se esperaba un error y no lo hubo)', nombre;
end $$;
create or replace function pruebas_meca.como(u uuid, correo text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated', 'email', correo,
    'is_anonymous', correo is null)::text, true);
end $$;
grant usage on schema pruebas_meca to anon, authenticated, service_role;
grant execute on all functions in schema pruebas_meca to anon, authenticated, service_role;

insert into auth.users (id, email, is_anonymous) values
  ('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test', false),
  ('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test', false),
  ('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test', false),
  ('dddddddd-0000-4000-8000-00000000000d', 'd@prueba.test', false),
  ('eeeeeeee-0000-4000-8000-00000000000e', 'e@prueba.test', false),
  ('ffffffff-0000-4000-8000-00000000000f', 'f@prueba.test', false),
  ('99999999-0000-4000-8000-000000000009', 'g@prueba.test', false);
create temp table t (k text primary key, v text);
grant all on t to anon, authenticated, service_role;

-- Perfiles: A comparte logros, B no, C comparte logros; A y B son amigos
set local role authenticated;
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test'); select public.activar_amigos('Ana', '{}', true, '{"logros": true}');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test'); select public.activar_amigos('Bruno', '{}', true, '{}');
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test'); select public.activar_amigos('Cora', '{}', true, '{"logros": true}');
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', 'd@prueba.test'); select public.activar_amigos('Dario', '{}', true, '{}');
select pruebas_meca.como('eeeeeeee-0000-4000-8000-00000000000e', 'e@prueba.test'); select public.activar_amigos('Elena', '{}', true, '{}');
select pruebas_meca.como('ffffffff-0000-4000-8000-00000000000f', 'f@prueba.test'); select public.activar_amigos('Fede', '{}', true, '{}');
reset role;
insert into public.amistades (de, para, estado) values ('aaaaaaaa-0000-4000-8000-00000000000a', 'bbbbbbbb-0000-4000-8000-00000000000b', 'aceptada');
insert into t select 'amAB', id::text from public.amistades limit 1;

-- ---------------- Fase 4: logros, muro y reacciones ----------------
set local role authenticated;
select pruebas_meca.falla('select * from public.logros', 'la web no lee logros directamente');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok((public.publicar_logro('racha', 10) ->> 'publicado')::boolean = false, 'si no compartes logros, no se publican');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.falla($$select public.publicar_logro('racha', 99999)$$, 'logro con valor imposible', 'datos_no_validos');
select pruebas_meca.falla($$select public.publicar_logro('texto_libre', 5)$$, 'solo tipos de la lista cerrada');
select pruebas_meca.ok((public.publicar_logro('racha', 10) ->> 'publicado')::boolean, 'Ana publica su racha de 10');
select pruebas_meca.ok((public.publicar_logro('racha', 10) ->> 'publicado')::boolean = false, 'el mismo logro no se duplica');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok(jsonb_array_length(public.muro()) = 1 and (public.muro() -> 0 ->> 'alias') = 'Ana', 'Bruno (amigo) ve el logro de Ana en el muro');
insert into t select 'logro', (public.muro() -> 0 ->> 'id');
select pruebas_meca.falla(format($$select public.reaccionar(%L, 'x')$$, (select v from t where k = 'logro')), 'solo emojis de la lista');
select pruebas_meca.ok((public.reaccionar((select v from t where k = 'logro')::uuid, '🔥') ->> 'ok')::boolean, 'Bruno reacciona con 🔥');
select pruebas_meca.ok((public.muro() -> 0 -> 'reacciones' ->> '🔥')::int = 1 and (public.muro() -> 0 ->> 'mi_reaccion') = '🔥', 'la reacción se cuenta y se marca como mía');
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select pruebas_meca.ok(jsonb_array_length(public.muro()) = 0, 'Cora (desconocida) no ve el muro de Ana');
select pruebas_meca.falla(format($$select public.reaccionar(%L, '🔥')$$, (select v from t where k = 'logro')), 'Cora no puede reaccionar a un logro que no ve', 'logro_no_existe');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select public.reaccionar((select v from t where k = 'logro')::uuid, null);
select pruebas_meca.ok((public.muro() -> 0 -> 'reacciones') = '{}'::jsonb, 'quitar la reacción funciona');

-- ---------------- Grupos ----------------
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select pruebas_meca.falla($$select public.crear_grupo('x')$$, 'nombre de grupo demasiado corto', 'nombre_no_valido');
select pruebas_meca.falla($$select public.crear_grupo('Los gilipollas')$$, 'filtro de palabras en nombres de grupo', 'nombre_no_valido');
insert into t select 'grupo', (public.crear_grupo('Clase 3B') ->> 'id');
insert into t select 'codG', (public.mis_grupos() -> 0 ->> 'codigo');
select pruebas_meca.ok((select v from t where k = 'codG') ~ '^[2-9A-HJKMNP-Z]{6}$', 'el grupo tiene código de 6 símbolos');
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', 'd@prueba.test');
select pruebas_meca.falla($$select public.unirse_grupo('ZZZZZZ')$$, 'código de grupo inexistente', 'grupo_no_existe');
select pruebas_meca.ok((public.unirse_grupo((select v from t where k = 'codG')) ->> 'nombre') = 'Clase 3B', 'Darío se une con el código');
select pruebas_meca.ok((public.mis_grupos() -> 0 ->> 'codigo') is null, 'quien no administra no ve el código del grupo');
select pruebas_meca.como('eeeeeeee-0000-4000-8000-00000000000e', 'e@prueba.test');
select pruebas_meca.falla(format($$select public.ver_grupo(%L)$$, (select v from t where k = 'grupo')), 'quien no está no ve el grupo', 'no_en_grupo');
select pruebas_meca.falla(format($$select public.muro(%L)$$, (select v from t where k = 'grupo')), 'quien no está no ve el muro del grupo', 'no_en_grupo');
-- Logros dentro del grupo: Cora comparte; Darío (que no es amigo de Cora) la ve por el grupo solo si él comparte? No: ve los logros de quien comparte
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test'); select public.publicar_logro('nivel', 5);
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', 'd@prueba.test');
select pruebas_meca.ok(jsonb_array_length(public.muro()) = 1 and (public.muro() -> 0 ->> 'alias') = 'Cora', 'Darío ve el logro de Cora por estar en su grupo');
select pruebas_meca.ok(jsonb_array_length(public.muro((select v from t where k = 'grupo')::uuid)) = 1, 'muro del grupo');
select pruebas_meca.ok(jsonb_array_length(public.ver_grupo((select v from t where k = 'grupo')::uuid) -> 'miembros') = 2, 'ver_grupo lista a los 2 miembros');
reset role;
insert into t select 'miembroD', id::text from public.grupo_miembros where usuario = 'dddddddd-0000-4000-8000-00000000000d';
set local role authenticated;
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', 'd@prueba.test');
select pruebas_meca.ok((public.expulsar_de_grupo((select v from t where k = 'miembroD')::uuid) ->> 'ok')::boolean = false, 'un miembro normal no puede expulsar');
select pruebas_meca.falla(format($$select public.cambiar_codigo_grupo(%L)$$, (select v from t where k = 'grupo')), 'un miembro normal no cambia el código', 'no_admin');
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select pruebas_meca.ok((public.cambiar_codigo_grupo((select v from t where k = 'grupo')::uuid) ->> 'codigo') <> (select v from t where k = 'codG'), 'la persona administradora cambia el código');
select pruebas_meca.ok((public.expulsar_de_grupo((select v from t where k = 'miembroD')::uuid) ->> 'ok')::boolean, 'la persona administradora expulsa');
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', 'd@prueba.test');
select pruebas_meca.ok(jsonb_array_length(public.mis_grupos()) = 0, 'Darío ya no está en el grupo');

-- ---------------- Fase 5a: carreras ----------------
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.falla($$select public.crear_carrera('corto')$$, 'texto de carrera demasiado corto', 'texto_largo');
insert into t select 'carrera', (public.crear_carrera('El pulpo escribe una frase pequeña para la carrera.') ->> 'codigo');
select pruebas_meca.falla(format($$select public.iniciar_carrera(%L)$$, (select v from t where k = 'carrera')), 'hacen falta 2 jugadores', 'faltan_jugadores');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test'); select public.unirse_carrera((select v from t where k = 'carrera'));
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test'); select public.unirse_carrera((select v from t where k = 'carrera'));
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', 'd@prueba.test'); select public.unirse_carrera((select v from t where k = 'carrera'));
select pruebas_meca.como('eeeeeeee-0000-4000-8000-00000000000e', 'e@prueba.test'); select public.unirse_carrera((select v from t where k = 'carrera'));
select pruebas_meca.como('ffffffff-0000-4000-8000-00000000000f', 'f@prueba.test');
select pruebas_meca.falla(format($$select public.unirse_carrera(%L)$$, (select v from t where k = 'carrera')), 'máximo 5 en una carrera', 'carrera_llena');
select pruebas_meca.falla(format($$select public.estado_carrera(%L)$$, (select v from t where k = 'carrera')), 'quien no está no ve la carrera', 'carrera_no_existe');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.falla(format($$select public.iniciar_carrera(%L)$$, (select v from t where k = 'carrera')), 'solo la persona anfitriona inicia', 'carrera_no_existe');
select pruebas_meca.ok((public.estado_carrera((select v from t where k = 'carrera')) -> 'texto') = 'null'::jsonb, 'antes de salir nadie ve el texto');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test'); select public.iniciar_carrera((select v from t where k = 'carrera'));
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok((public.estado_carrera((select v from t where k = 'carrera')) ->> 'segundos_para_salir')::numeric between 3 and 5.1, 'cuenta atrás de 5 s en el reloj del servidor');
select pruebas_meca.ok((public.progreso_carrera((select v from t where k = 'carrera'), 5) ->> 'ok')::boolean = false, 'antes de la salida el progreso no cuenta');
reset role;
update public.carreras set empieza = clock_timestamp() - interval '2 seconds';   -- como si ya hubieran pasado 2 s
set local role authenticated;
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.falla(format($$select public.progreso_carrera(%L, 400)$$, (select v from t where k = 'carrera')), 'progreso imposible (más de 250 ppm)', 'datos_no_validos');
reset role;
update public.carreras set empieza = clock_timestamp() - interval '60 seconds';
set local role authenticated;
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok((public.progreso_carrera((select v from t where k = 'carrera'), 10, 1) ->> 'ok')::boolean, 'progreso válido');
select pruebas_meca.ok((public.estado_carrera((select v from t where k = 'carrera')) ->> 'texto') like 'El pulpo escribe%', 'tras la salida se ve el texto');
select pruebas_meca.ok((public.progreso_carrera((select v from t where k = 'carrera'), 52) ->> 'ok')::boolean, 'Bruno llega al final');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select public.progreso_carrera((select v from t where k = 'carrera'), 20);
select pruebas_meca.ok((public.estado_carrera((select v from t where k = 'carrera')) -> 'jugadores' -> 0 ->> 'alias') = 'Bruno' and (public.estado_carrera((select v from t where k = 'carrera')) -> 'jugadores' -> 0 ->> 'puesto') = '1', 'Bruno queda primero');
select pruebas_meca.ok(not (public.estado_carrera((select v from t where k = 'carrera')) -> 'jugadores' -> 0 ? 'usuario'), 'nunca se ven ids de usuario');

-- ---------------- Fase 5b: moderación ----------------
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.falla($$select public.reportar('amigo', 'x', 'otro')$$, 'ref no válida');
select pruebas_meca.falla($$select public.reportar('amigo', gen_random_uuid()::text, 'cualquiera')$$, 'motivo fuera de lista');
select public.reportar('amigo', (select v from t where k = 'amAB'), 'acoso', 'prueba');
select pruebas_meca.ok(true, 'avisar de un amigo');
select pruebas_meca.falla('select * from public.moderacion_pendientes', 'la web no ve el panel de moderación');
select pruebas_meca.falla('select * from public.reportes', 'la web no lee avisos');
select pruebas_meca.falla($$select public.suspender('bbbbbbbb-0000-4000-8000-00000000000b', 3)$$, 'la web no puede suspender');
reset role;
select pruebas_meca.ok((select avisos from public.moderacion_pendientes where alias = 'Bruno') = 1, 'Oscar ve el aviso en el panel');
-- 4 avisos más de personas distintas → suspensión automática
insert into public.amistades (de, para, estado) values
  ('cccccccc-0000-4000-8000-00000000000c', 'bbbbbbbb-0000-4000-8000-00000000000b', 'aceptada'),
  ('dddddddd-0000-4000-8000-00000000000d', 'bbbbbbbb-0000-4000-8000-00000000000b', 'aceptada'),
  ('eeeeeeee-0000-4000-8000-00000000000e', 'bbbbbbbb-0000-4000-8000-00000000000b', 'aceptada'),
  ('ffffffff-0000-4000-8000-00000000000f', 'bbbbbbbb-0000-4000-8000-00000000000b', 'aceptada');
insert into t select 'am' || upper(left(de::text,1)), id::text from public.amistades where para = 'bbbbbbbb-0000-4000-8000-00000000000b' and de <> 'aaaaaaaa-0000-4000-8000-00000000000a';
set local role authenticated;
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test'); select public.reportar('amigo', (select v from t where k = 'amC'), 'ofensivo');
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', 'd@prueba.test'); select public.reportar('amigo', (select v from t where k = 'amD'), 'ofensivo');
select pruebas_meca.como('eeeeeeee-0000-4000-8000-00000000000e', 'e@prueba.test'); select public.reportar('amigo', (select v from t where k = 'amE'), 'ofensivo');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok(public.mi_suspension() = 'null'::jsonb, 'con 4 avisos todavía no está suspendido');
select pruebas_meca.como('ffffffff-0000-4000-8000-00000000000f', 'f@prueba.test'); select public.reportar('amigo', (select v from t where k = 'amF'), 'trampas');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok(public.mi_suspension() <> 'null'::jsonb, 'con 5 personas distintas se suspende solo');
select pruebas_meca.falla($$select public.crear_carrera('El pulpo escribe una frase pequeña para la carrera.')$$, 'una cuenta suspendida no puede escribir', 'cuenta_suspendida');
select pruebas_meca.falla($$select public.muro()$$, 'ni entrar en lo social', 'cuenta_suspendida');
reset role;
select public.levantar_suspension('bbbbbbbb-0000-4000-8000-00000000000b');
set local role authenticated;
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok(public.mi_suspension() = 'null'::jsonb and jsonb_typeof(public.muro()) = 'array', 'Oscar levanta la suspensión y vuelve a funcionar');
reset role;
select public.suspender('bbbbbbbb-0000-4000-8000-00000000000b', 1, 'prueba');
select public.marcar_revisado('bbbbbbbb-0000-4000-8000-00000000000b');
select pruebas_meca.ok(not exists (select 1 from public.moderacion_pendientes where alias = 'Bruno'), 'marcar revisado vacía el panel');

-- ---------------- Borrar cuenta ----------------
select public.levantar_suspension('bbbbbbbb-0000-4000-8000-00000000000b');
set local role authenticated;
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select public.borrar_mis_datos();
reset role;
select pruebas_meca.ok(not exists (select 1 from public.grupos) and not exists (select 1 from public.logros where usuario = 'cccccccc-0000-4000-8000-00000000000c'), 'al borrar la cuenta se van sus grupos y logros');

select pruebas_meca.ok(true, '================ TODAS LAS PRUEBAS PASAN ================');
rollback;
