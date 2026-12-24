-- =====================================================================
-- Mi mecanografía · pruebas de seguridad (RLS y funciones) del apartado social
--
-- Úsalo SOLO en el proyecto de PRUEBAS (mi-mecanografia-pruebas), después de aplicar 001-005.
-- Todo va dentro de una transacción que termina en ROLLBACK: no deja nada guardado.
-- Si todo va bien, termina con «TODAS LAS PRUEBAS PASAN». Si algo falla, se para
-- con un error que dice qué prueba ha fallado.
--
-- Personas de prueba: A y B son amigos, C es una desconocida, D es anónima (sin correo).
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
  ('dddddddd-0000-4000-8000-00000000000d', null, true);

create temp table t (k text primary key, v text);
grant all on t to anon, authenticated, service_role;

-- ---------------- Sin sesión (anon) ----------------
set local role anon;
select pruebas_meca.falla('select * from public.perfiles', 'anon no lee perfiles');
select pruebas_meca.falla('select * from public.retos', 'anon no lee retos');
select pruebas_meca.falla($$select public.crear_reto('Pepe', repeat('hola ', 10))$$, 'anon no crea retos');
select pruebas_meca.falla($$select public.reto_por_codigo('ABCDEF')$$, 'anon no consulta retos');
reset role;

-- ---------------- Fase 1: retos ----------------
set local role authenticated;
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', null);
insert into t select 'reto', public.crear_reto('Delfín 7', 'El pulpo escribe despacio pero sin fallos, y así cada día un poco mejor.', null, 'texto', null, 7,
  '{"ppm": 30, "precision": 97, "segundos": 30, "errores": 1}') ->> 'codigo';
select pruebas_meca.ok((select v from t where k = 'reto') ~ '^[2-9A-HJKMNP-Z]{6}$', 'código de reto de 6 símbolos sin confusos');
select pruebas_meca.falla($$select public.crear_reto('Delfín 7', 'texto con una palabra fea: gilipollas y más relleno aquí')$$, 'filtro de palabras en retos', 'texto_no_valido');
select pruebas_meca.falla($$select public.crear_reto('x', 'texto normal suficientemente largo para pasar')$$, 'alias demasiado corto', 'alias_no_valido');
select pruebas_meca.falla('select count(*) from public.retos', 'usuaria anónima no lista retos (ni con sesión)');
select pruebas_meca.falla('select count(*) from public.resultados', 'nadie lee resultados directamente');
select pruebas_meca.falla($$insert into public.resultados (reto_id, usuario, alias, ppm, precision, segundos) select id, 'dddddddd-0000-4000-8000-00000000000d', 'Hola', 10, 90, 10 from public.retos$$, 'no se insertan resultados directamente');

select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select pruebas_meca.ok((public.reto_por_codigo((select v from t where k = 'reto')) ->> 'alias_creador') = 'Delfín 7', 'con el código se ve el reto');
select pruebas_meca.ok((public.reto_por_codigo((select v from t where k = 'reto')) -> 'marca_creador' ->> 'ppm')::numeric = 30, 'se ve la marca de quien reta');
select pruebas_meca.falla($$select public.reto_por_codigo('ZZZZZZ')$$, 'código inexistente', 'reto_no_existe');
select pruebas_meca.falla(format($$select public.enviar_resultado(%L, 'Cora', 400, 95, 30)$$, (select v from t where k = 'reto')), 'ppm imposible', 'datos_no_validos');
select pruebas_meca.falla(format($$select public.enviar_resultado(%L, 'Cora', 40, 95, 1)$$, (select v from t where k = 'reto')), 'tiempo imposible', 'datos_no_validos');
select pruebas_meca.ok((public.enviar_resultado((select v from t where k = 'reto'), 'Cora', 45, 96, 20) ->> 'puesto')::int = 1, 'resultado válido: primer puesto');
select pruebas_meca.ok((public.enviar_resultado((select v from t where k = 'reto'), 'Cora', 60, 80, 20) ->> 'en_marcador')::boolean = true, 'un intento con poca precisión no quita el mejor');
select pruebas_meca.ok((select count(*) from public.marcador((select v from t where k = 'reto'))) = 2, 'marcador con 2 personas');
select pruebas_meca.ok((select alias from public.marcador((select v from t where k = 'reto')) where puesto = 1) = 'Cora', 'marcador ordenado por ppm');
select pruebas_meca.ok((select mio from public.marcador((select v from t where k = 'reto')) where alias = 'Cora'), 'el marcador marca «mio»');
select pruebas_meca.ok(not exists (select 1 from public.marcador((select v from t where k = 'reto')) m where to_jsonb(m) ? 'usuario'), 'el marcador no da ids de usuario');
select pruebas_meca.ok((public.borrar_reto((select v from t where k = 'reto')) ->> 'borrado')::boolean = false, 'no se borra un reto ajeno');
reset role;

-- Denuncias: tres avisos ocultan el reto
set local role authenticated;
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test'); select public.denunciar_reto((select v from t where k = 'reto'), 'raro');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test'); select public.denunciar_reto((select v from t where k = 'reto'), 'raro');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test'); select public.denunciar_reto((select v from t where k = 'reto'), 'otra vez');
select pruebas_meca.ok((public.reto_por_codigo((select v from t where k = 'reto')) ->> 'codigo') is not null, 'dos personas (una repite) no ocultan el reto: cada persona cuenta una vez');
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test'); select public.denunciar_reto((select v from t where k = 'reto'), 'raro');
select pruebas_meca.falla(format($$select public.reto_por_codigo(%L)$$, (select v from t where k = 'reto')), 'con 3 avisos el reto se oculta', 'reto_no_existe');
reset role;

-- ---------------- Fase 2: amigos ----------------
set local role authenticated;
select pruebas_meca.como('dddddddd-0000-4000-8000-00000000000d', null);
select pruebas_meca.falla($$select public.activar_amigos('Delfín', '{}', true)$$, 'una cuenta anónima no usa amigos', 'necesita_correo');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.falla($$select public.activar_amigos('Ana', '{}', false)$$, 'sin confirmar la edad no se activa', 'edad');
insert into t select 'codA', public.activar_amigos('Ana', '{"color":"azul","malicioso":"x"}', true, '{"racha": true, "velocidad": false, "inventado": true}') ->> 'codigo_amigo';
select pruebas_meca.ok((select v from t where k = 'codA') ~ '^PULPO-[2-9A-HJKMNP-Z]{5}$', 'código de amigo');
select pruebas_meca.ok((public.mi_perfil() -> 'pulpo') = '{"color":"azul"}'::jsonb, 'el pulpo solo guarda claves conocidas');
select pruebas_meca.ok((public.mi_perfil() -> 'comparte') = '{"racha": true, "velocidad": false}'::jsonb, 'comparte solo guarda claves conocidas');
select public.guardar_resumen('{"nivel": 4, "xp": 900, "racha": 12, "mejor_racha": 20, "ppm_7d": 41, "ppm_mejor": 55, "prec_7d": 95, "obj_semana_ok": 2, "obj_mes_ok": 1, "min_semana": 80, "ultima_actividad": "2020-01-01"}');
select pruebas_meca.falla('select count(*) from public.perfiles', 'la web no lee la tabla de perfiles (ni la propia: todo va por funciones)');
select pruebas_meca.falla('select count(*) from public.resumenes', 'la web no lee la tabla de resúmenes');

select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
insert into t select 'codB', public.activar_amigos('Bruno', '{}', true, '{"nivel": true, "racha": true, "velocidad": true, "precision": true, "objetivos": true, "actividad": true}') ->> 'codigo_amigo';
select public.guardar_resumen('{"nivel": 2, "racha": 3, "ppm_7d": 25, "ppm_mejor": 30, "prec_7d": 92, "min_semana": 40}');
select pruebas_meca.falla('select count(*) from public.perfiles', 'B no lee perfiles ajenos');
select pruebas_meca.ok(jsonb_array_length(public.mis_amigos()) = 0, 'antes de ser amigos, B no ve a nadie');
select public.solicitar_amistad((select v from t where k = 'codA'));
select pruebas_meca.ok((public.solicitar_amistad('PULPO-ZZZZZ') ->> 'ok')::boolean, 'un código inexistente responde igual (no se puede rastrear)');
select pruebas_meca.ok((public.solicitar_amistad((select v from t where k = 'codB')) ->> 'ok')::boolean, 'pedirse a uno mismo no hace nada');
select pruebas_meca.ok(jsonb_array_length(public.solicitudes() -> 'enviadas') = 1, 'B tiene 1 solicitud enviada');

select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
insert into t select 'codC', public.activar_amigos('Cora', '{}', true) ->> 'codigo_amigo';
select pruebas_meca.falla('select count(*) from public.amistades', 'C no lee la tabla de amistades');
reset role;
insert into t select 'amAB', id::text from public.amistades where de = 'bbbbbbbb-0000-4000-8000-00000000000b' and para = 'aaaaaaaa-0000-4000-8000-00000000000a';
set local role authenticated;
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select pruebas_meca.ok((public.responder_solicitud((select v from t where k = 'amAB')::uuid, true) ->> 'ok')::boolean = false, 'C no puede aceptar la solicitud de B a A');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok((public.responder_solicitud((select v from t where k = 'amAB')::uuid, true) ->> 'ok')::boolean = false, 'quien envía no puede aceptarse a sí mismo');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.ok(jsonb_array_length(public.solicitudes() -> 'recibidas') = 1, 'A ve la solicitud recibida');
select pruebas_meca.ok((public.responder_solicitud((select v from t where k = 'amAB')::uuid, true) ->> 'ok')::boolean, 'A acepta');
select pruebas_meca.ok((public.mis_amigos() -> 0 ->> 'alias') = 'Bruno' and (public.mis_amigos() -> 0 ->> 'ppm_7d')::numeric = 25, 'A ve lo que B comparte');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok((public.mis_amigos() -> 0 ->> 'racha')::int = 12, 'B ve la racha de A (la comparte)');
select pruebas_meca.ok(not (public.mis_amigos() -> 0 ? 'ppm_7d'), 'B NO ve la velocidad de A (no la comparte)');
select pruebas_meca.ok(not (public.mis_amigos() -> 0 ? 'ppm_mejor') and not (public.mis_amigos() -> 0 ? 'nivel'), 'B no ve nada más de A');
select pruebas_meca.ok(not (public.mis_amigos() -> 0 ? 'correo') and not (public.mis_amigos() -> 0 ? 'usuario'), 'nunca se ve el correo ni el id');
select pruebas_meca.falla('select * from public.resumenes', 'B no puede leer el resumen de A directamente');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select public.guardar_comparte('{"racha": false}');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok(not (public.mis_amigos() -> 0 ? 'racha'), 'si A desmarca la racha, B deja de verla al momento');
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select pruebas_meca.ok(jsonb_array_length(public.mis_amigos()) = 0, 'C no ve nada de A ni de B');
select pruebas_meca.falla($$update public.perfiles set alias = 'Hack' where true$$, 'nadie edita perfiles directamente');
select pruebas_meca.falla($$update public.amistades set estado = 'aceptada' where true$$, 'nadie edita amistades directamente');

-- Bloqueo
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select public.solicitar_amistad((select v from t where k = 'codC'));
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select public.bloquear((public.solicitudes() -> 'recibidas' -> 0 ->> 'id')::uuid);
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select public.solicitar_amistad((select v from t where k = 'codC'));
select pruebas_meca.ok(jsonb_array_length(public.solicitudes() -> 'enviadas') = 0, 'tras el bloqueo A no puede volver a pedir amistad a C');
reset role;
insert into t select 'bloq', id::text from public.amistades where estado = 'bloqueada';
set local role authenticated;
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.ok((public.eliminar_amigo((select v from t where k = 'bloq')::uuid) ->> 'ok')::boolean = false, 'A no puede quitar el bloqueo de C');
select pruebas_meca.ok((public.desbloquear((select v from t where k = 'bloq')::uuid) ->> 'ok')::boolean = false, 'A no puede desbloquearse');
reset role;

-- ---------------- Fase 3: competir ----------------
set local role authenticated;
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.falla($$select public.liga('esfuerzo')$$, 'sin activar competir no hay liga', 'no_compite');
select public.ajustes_competir(true, false);
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select public.ajustes_competir(true, false);
select public.guardar_resumen('{"nivel": 2, "racha": 3, "min_semana": 40, "obj_semana_esta": true}');
select pruebas_meca.ok(jsonb_array_length(public.liga('esfuerzo') -> 'filas') = 2, 'la liga de B tiene a B y a A');
select pruebas_meca.ok((public.liga('esfuerzo') -> 'desglose' ->> 'puntos')::int = 60, 'puntos de B: 40 min + 20 por objetivo');
select pruebas_meca.falla($$select public.billete_para_validar(gen_random_uuid(), auth.uid())$$, 'la web no puede validar intentos');
select pruebas_meca.falla($$select public.guardar_intento(gen_random_uuid(), auth.uid(), 100, 100, 60, true)$$, 'la web no puede guardar intentos');
select pruebas_meca.falla($$select public.cerrar_semana('2020-W01')$$, 'la web no puede cerrar semanas');
select pruebas_meca.falla('select * from public.puntos_semana', 'nadie lee puntos directamente');
insert into t select 'billB', public.pedir_billete('semana') ->> 'billete';
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select pruebas_meca.falla($$select public.pedir_billete('semana')$$, 'C no compite: no pide billetes', 'no_compite');
select public.ajustes_competir(true, false);
select pruebas_meca.ok(jsonb_array_length(public.liga('esfuerzo') -> 'filas') = 1, 'C compite, pero sin amigos su liga solo la tiene a ella');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
insert into t select 'duelo', public.crear_duelo((select v from t where k = 'amAB')::uuid, 'Un texto corto para el duelo entre amigos que compiten.', null, 'texto', null, 24) ->> 'id';
select pruebas_meca.como('cccccccc-0000-4000-8000-00000000000c', 'c@prueba.test');
select pruebas_meca.falla(format($$select public.pedir_billete('duelo', %L)$$, (select v from t where k = 'duelo')), 'C no puede jugar un duelo ajeno', 'duelo_no_disponible');
select pruebas_meca.ok(jsonb_array_length(public.mis_duelos()) = 0, 'C no ve duelos ajenos');
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.falla(format($$select public.pedir_billete('duelo', %L)$$, (select v from t where k = 'duelo')), 'el retado no juega antes de aceptar', 'duelo_no_disponible');
select pruebas_meca.ok((public.mis_duelos() -> 0 ->> 'puedo_responder')::boolean, 'B puede aceptar el duelo');
reset role;

-- La Edge Function (clave secreta) guarda los intentos: A juega a 50 ppm y B a 44
set local role authenticated;
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
insert into t select 'billA', public.pedir_billete('duelo', (select v from t where k = 'duelo')) ->> 'billete';
reset role;
set local role service_role;
select pruebas_meca.ok((public.billete_para_validar((select v from t where k = 'billA')::uuid, 'aaaaaaaa-0000-4000-8000-00000000000a') ->> 'texto') like 'Un texto corto%', 'el servidor conoce el texto del duelo');
select pruebas_meca.falla(format($$select public.billete_para_validar(%L, 'bbbbbbbb-0000-4000-8000-00000000000b')$$, (select v from t where k = 'billA')), 'un billete no vale para otra persona', 'billete_no_valido');
select public.guardar_intento((select v from t where k = 'billA')::uuid, 'aaaaaaaa-0000-4000-8000-00000000000a', 50, 96, 20, true);
select pruebas_meca.falla(format($$select public.guardar_intento(%L, 'aaaaaaaa-0000-4000-8000-00000000000a', 90, 99, 20, true)$$, (select v from t where k = 'billA')), 'un billete solo se usa una vez', 'billete_no_valido');
reset role;
set local role authenticated;
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok((public.mis_duelos() -> 0 -> 'su_marca') = 'null'::jsonb, 'B no ve la marca de A antes de jugar');
select public.responder_duelo((select v from t where k = 'duelo')::uuid, true);
insert into t select 'billB2', public.pedir_billete('duelo', (select v from t where k = 'duelo')) ->> 'billete';
reset role;
set local role service_role;
select public.guardar_intento((select v from t where k = 'billB2')::uuid, 'bbbbbbbb-0000-4000-8000-00000000000b', 44, 95, 22, true);
reset role;
set local role authenticated;
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok((public.mis_duelos() -> 0 ->> 'resultado') = 'perdido' and (public.mis_duelos() -> 0 -> 'su_marca' ->> 'ppm')::numeric = 50, 'duelo terminado: gana A, B ya ve su marca');
select pruebas_meca.ok((public.liga('esfuerzo') -> 'desglose' ->> 'puntos')::int = 63, 'B suma 3 por duelo jugado');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.ok((public.liga('esfuerzo') -> 'desglose' ->> 'puntos')::int = 13, 'A suma 10 + 3 por duelo ganado');
reset role;

-- Cierre de semana con reloj simulado: se adelanta 8 días
select public.fijar_reloj(now() + interval '8 days');
set local role authenticated;
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok(jsonb_array_length(public.mis_medallas(true) -> 'nuevas') >= 2, 'al cambiar de semana B recibe medalla de esfuerzo y de participación');
select pruebas_meca.ok(jsonb_array_length(public.mis_medallas() -> 'nuevas') = 0, 'las medallas vistas no se repiten');
select pruebas_meca.ok((public.liga('esfuerzo') -> 'desglose') = '{}'::jsonb, 'la semana nueva empieza a 0');
reset role;
select public.fijar_reloj(null);

-- ---------------- Borrar la cuenta ----------------
set local role authenticated;
select pruebas_meca.como('bbbbbbbb-0000-4000-8000-00000000000b', 'b@prueba.test');
select pruebas_meca.ok((public.mis_datos() -> 'perfil' ->> 'alias') = 'Bruno', 'descargar mis datos');
select public.borrar_mis_datos();
select pruebas_meca.ok(public.mi_perfil() is null, 'tras borrar, B no tiene perfil');
select pruebas_meca.como('aaaaaaaa-0000-4000-8000-00000000000a', 'a@prueba.test');
select pruebas_meca.ok(jsonb_array_length(public.mis_amigos()) = 0, 'tras borrar B, A ya no la ve');
reset role;

select pruebas_meca.ok(true, '================ TODAS LAS PRUEBAS PASAN ================');
rollback;
