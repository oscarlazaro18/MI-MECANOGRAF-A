// Mi mecanografía · Edge Function «borrar-cuenta» (fase 2)
// «Borrar mi cuenta y mis datos»: borra todas las filas de la persona (borrar_mis_datos)
// y después su usuario de acceso. Para borrar el usuario hace falta la clave secreta,
// que solo existe aquí dentro de Supabase. Los datos locales del navegador no se tocan.
//
// Publicarla: Supabase › Edge Functions › Deploy a new function › «Via Editor», nombre
// borrar-cuenta, y pegar este archivo (ver supabase/LEEME.md).
import { createClient } from 'npm:@supabase/supabase-js@2';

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
    const comoUsuario = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }
    });
    const { data: u, error: eu } = await comoUsuario.auth.getUser();
    if (eu || !u?.user) return responder({ error: 'sin_sesion' }, 401);
    // 1) Filas de la persona (con su propia sesión: la función solo borra lo suyo)
    const { error: ed } = await comoUsuario.rpc('borrar_mis_datos');
    if (ed) return responder({ error: ed.message }, 400);
    // 2) Usuario de acceso (lo que quede en tablas con «on delete cascade» se va con él)
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const { error: ea } = await admin.auth.admin.deleteUser(u.user.id);
    if (ea) return responder({ error: 'no_se_pudo_borrar_usuario' }, 500);
    return responder({ ok: true });
  } catch (_e) {
    return responder({ error: 'error' }, 500);
  }
});
