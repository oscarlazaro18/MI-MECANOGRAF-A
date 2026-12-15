// Mi mecanografía · Edge Function «validar-intento» (fase 3: competir)
// Recibe un intento que compite (texto de la semana, duelo o partida de minijuego) con su
// registro de pulsaciones, lo comprueba con validar.mjs y lo guarda con la clave secreta.
// La clave secreta solo existe aquí dentro de Supabase (variable SUPABASE_SERVICE_ROLE_KEY,
// que Supabase pone sola). Nunca va en la web.
//
// Publicarla: Supabase › Edge Functions › Deploy a new function › «Via Editor», nombre
// validar-intento, y pegar este archivo y validar.mjs (ver supabase/LEEME.md).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { validarIntento, validarPartida } from './validar.mjs';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const responder = (cuerpo: unknown, estado = 200) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return responder({ error: 'metodo' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const auth = req.headers.get('Authorization') ?? '';
    // 1) ¿Quién es? (con su propia sesión)
    const comoUsuario = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const { data: u, error: eu } = await comoUsuario.auth.getUser();
    if (eu || !u?.user) return responder({ error: 'sin_sesion' }, 401);
    if (u.user.is_anonymous) return responder({ error: 'necesita_correo' }, 403);

    const cuerpo = await req.json();
    if (JSON.stringify(cuerpo).length > 400_000) return responder({ error: 'registro_no_valido' }, 413);
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

    // 2) El billete dice qué se jugaba y desde cuándo (y el texto real)
    const { data: b, error: eb } = await admin.rpc('billete_para_validar', { p_billete: cuerpo.billete, p_usuario: u.user.id });
    if (eb) return responder({ error: eb.message }, 400);

    // 3) Comprobar y guardar
    if (b.tipo === 'juego') {
      const v = validarPartida({ juego: b.ref, puntos: cuerpo.puntos, registro: cuerpo.registro, emitido: b.emitido, ahora: b.ahora });
      const { data, error } = await admin.rpc('guardar_partida', {
        p_billete: cuerpo.billete, p_usuario: u.user.id, p_puntos: v.puntos, p_duracion: v.duracion ?? null, p_validado: v.ok, p_motivo: v.motivo
      });
      if (error) return responder({ error: error.message }, 400);
      return responder({ ...data, puntos: v.puntos });
    }
    const v = validarIntento({ texto: b.texto, modo: b.modo, segundos: b.segundos, registro: cuerpo.registro,
      declarado: cuerpo.declarado, emitido: b.emitido, ahora: b.ahora });
    const { data, error } = await admin.rpc('guardar_intento', {
      p_billete: cuerpo.billete, p_usuario: u.user.id, p_ppm: v.ppm, p_precision: v.precision, p_segundos: v.segundos,
      p_validado: v.ok, p_motivo: v.motivo
    });
    if (error) return responder({ error: error.message }, 400);
    return responder({ ...data, ppm: v.ppm, precision: v.precision, segundos: v.segundos });
  } catch (_e) {
    return responder({ error: 'error' }, 500);
  }
});
