/* Mi mecanografía · apartado social · SERVIDOR SIMULADO (solo para pruebas)
   Imita lo que usa la web de Supabase, pero con un Postgres local y los MISMOS archivos SQL
   de supabase/ (001-005), así que las pruebas ejercitan las funciones y reglas de verdad:
     · /auth/v1/…       usuarios anónimos, correo con código (el código se lee en /__pruebas/codigo)
     · /rest/v1/rpc/…   llama a las funciones SQL con el rol y el usuario de la sesión
     · /functions/v1/…  validar-intento (con validar.mjs, igual que la Edge Function) y borrar-cuenta
     · /__pruebas/…     utilidades: código de correo, reloj, apagar (simula la nube caída)
   Uso:  node servidor-simulado.mjs  [puerto] [cadena de conexión de Postgres]
   Necesita el paquete «pg» (npm i pg) y un Postgres vacío al que pueda crear una base de datos. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { validarIntento, validarPartida } from '../../supabase/functions/validar-intento/validar.mjs';

const require = createRequire(process.env.PG_MODULO ? path.join(process.env.PG_MODULO, 'x.js') : import.meta.url);
const pg = require('pg');
pg.types.setTypeParser(1700, v => v === null ? null : parseFloat(v));   // numeric → número, como PostgREST

const aqui = path.dirname(fileURLToPath(import.meta.url));
const SUPA = path.join(aqui, '..', '..', 'supabase');
const PUERTO = +(process.argv[2] || 54321);
const CONEXION = process.argv[3] || 'postgres://postgres@localhost:5432/postgres';
export const CLAVE = 'sb_publishable_PRUEBAS';

const tokens = new Map();      // access_token → uid
const refrescos = new Map();   // refresh_token → uid
const codigos = new Map();     // correo → { codigo, tipo, uid }
let apagado = false;

/* ---------- base de datos ---------- */
const admin = new pg.Client({ connectionString: CONEXION });
await admin.connect();
const BD = 'meca_simulada';
await admin.query(`drop database if exists ${BD} with (force)`);
await admin.query(`create database ${BD}`);
const url = new URL(CONEXION); url.pathname = '/' + BD;
const pool = new pg.Pool({ connectionString: url.toString(), max: 8 });
for (const f of ['pruebas/simular-supabase.sql', '001_base.sql', '002_retos.sql', '003_amigos.sql', '004_competir.sql', '005_textos_semana.sql', '006_red.sql', '007_carreras.sql', '008_moderacion.sql']) {
  await pool.query(fs.readFileSync(path.join(SUPA, f), 'utf8'));
}
const funcs = new Map((await pool.query(`select p.proname, p.proretset, pg_get_function_identity_arguments(p.oid) args
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)).rows.map(r => [r.proname, r]));

async function comoRol(rol, claims, f) {
  const c = await pool.connect();
  try {
    await c.query('begin');
    await c.query(`set local role ${rol}`);
    if (claims) await c.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)]);
    const r = await f(c);
    await c.query('commit');
    return r;
  } catch (e) { await c.query('rollback').catch(() => { }); throw e; }
  finally { c.release(); }
}
async function usuario(uid) { return (await pool.query('select id, email, is_anonymous from auth.users where id = $1', [uid])).rows[0] || null; }
const claimsDe = u => ({ sub: u.id, role: 'authenticated', email: u.email || '', is_anonymous: u.is_anonymous });

async function llamar(c, fn, args) {
  const info = funcs.get(fn);
  if (!info) { const e = new Error('Could not find the function public.' + fn); e.code = 'PGRST202'; throw e; }
  const nombres = Object.keys(args || {});
  const vals = nombres.map(k => { const v = args[k]; return v !== null && typeof v === 'object' ? JSON.stringify(v) : v; });
  const lista = nombres.map((k, i) => `${k} => $${i + 1}`).join(', ');
  if (info.proretset) return (await c.query(`select * from public.${fn}(${lista})`, vals)).rows;
  const r = (await c.query(`select public.${fn}(${lista}) as r`, vals)).rows[0].r;
  return r;
}

/* ---------- sesiones ---------- */
function sesion(u) {
  const at = 'at_' + crypto.randomBytes(16).toString('hex'), rt = 'rt_' + crypto.randomBytes(16).toString('hex');
  tokens.set(at, u.id); refrescos.set(rt, u.id);
  return { access_token: at, refresh_token: rt, token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: u.id, email: u.email || '', is_anonymous: u.is_anonymous } };
}
async function quien(req) {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const uid = tokens.get(t);
  return uid ? usuario(uid) : null;
}

/* ---------- HTTP ---------- */
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS' };
function enviar(res, estado, cuerpo) {
  res.writeHead(estado, Object.assign({ 'Content-Type': 'application/json' }, CORS));
  res.end(cuerpo === undefined ? '' : JSON.stringify(cuerpo));
}
const leer = req => new Promise(r => { let b = ''; req.on('data', d => b += d); req.on('end', () => { try { r(b ? JSON.parse(b) : {}); } catch (e) { r({}); } }); });
const errorPg = e => ({ code: e.code, message: e.message, details: null, hint: null });

const servidor = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); res.end(); return; }
  /* utilidades de prueba */
  if (u.pathname.startsWith('/__pruebas/')) {
    if (u.pathname === '/__pruebas/codigo') return enviar(res, 200, codigos.get(u.searchParams.get('correo')) || null);
    if (u.pathname === '/__pruebas/apagar') { apagado = u.searchParams.get('si') === '1'; return enviar(res, 200, { apagado }); }
    if (u.pathname === '/__pruebas/reloj') { const t = u.searchParams.get('t'); const r = (await pool.query('select public.fijar_reloj($1) r', [t || null])).rows[0].r; return enviar(res, 200, { ahora: r }); }
    if (u.pathname === '/__pruebas/sql') { const b = await leer(req); return enviar(res, 200, (await pool.query(b.sql, b.params || [])).rows); }
    return enviar(res, 404, {});
  }
  /* Nube «caída» o «pausada»: responde como un proyecto pausado */
  if (apagado) { res.writeHead(540, CORS); res.end('Project paused'); return; }
  if (req.headers.apikey !== CLAVE) return enviar(res, 401, { message: 'Invalid API key' });
  try {
    const b = await leer(req);
    /* --- auth --- */
    if (u.pathname === '/auth/v1/signup' && req.method === 'POST') {
      if (b.email) return enviar(res, 400, { error_code: 'no_implementado', msg: 'solo anónimos en el simulador' });
      const nu = (await pool.query('insert into auth.users (is_anonymous) values (true) returning id, email, is_anonymous')).rows[0];
      return enviar(res, 200, sesion(nu));
    }
    if (u.pathname === '/auth/v1/token' && u.searchParams.get('grant_type') === 'refresh_token') {
      const uid = refrescos.get(b.refresh_token); if (!uid) return enviar(res, 400, { error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' });
      refrescos.delete(b.refresh_token);
      const us = await usuario(uid); if (!us) return enviar(res, 400, { error_code: 'user_not_found', msg: 'User not found' });
      return enviar(res, 200, sesion(us));
    }
    if (u.pathname === '/auth/v1/user' && req.method === 'PUT') {
      const us = await quien(req); if (!us) return enviar(res, 401, { msg: 'invalid JWT' });
      const otro = (await pool.query('select id from auth.users where email = $1', [b.email])).rows[0];
      if (otro && otro.id !== us.id) return enviar(res, 422, { error_code: 'email_exists', msg: 'A user with this email address has already been registered' });
      codigos.set(b.email, { codigo: String(crypto.randomInt(100000, 999999)), tipo: 'email_change', uid: us.id });
      return enviar(res, 200, { id: us.id, email: us.email, new_email: b.email, is_anonymous: us.is_anonymous });
    }
    if (u.pathname === '/auth/v1/otp') {
      codigos.set(b.email, { codigo: String(crypto.randomInt(100000, 999999)), tipo: 'email' });
      return enviar(res, 200, {});
    }
    if (u.pathname === '/auth/v1/verify') {
      const c = codigos.get(b.email);
      if (!c || c.codigo !== b.token || c.tipo !== b.type) return enviar(res, 403, { error_code: 'otp_expired', msg: 'Token has expired or is invalid' });
      codigos.delete(b.email);
      let us;
      if (c.tipo === 'email_change') us = (await pool.query('update auth.users set email = $1, is_anonymous = false where id = $2 returning id, email, is_anonymous', [b.email, c.uid])).rows[0];
      else us = (await pool.query('select id, email, is_anonymous from auth.users where email = $1', [b.email])).rows[0]
        || (await pool.query('insert into auth.users (email, is_anonymous) values ($1, false) returning id, email, is_anonymous', [b.email])).rows[0];
      return enviar(res, 200, sesion(us));
    }
    if (u.pathname === '/auth/v1/logout') { tokens.delete((req.headers.authorization || '').replace(/^Bearer\s+/i, '')); res.writeHead(204, CORS); res.end(); return; }
    /* --- rpc --- */
    const m = u.pathname.match(/^\/rest\/v1\/rpc\/([a-z_]+)$/);
    if (m && req.method === 'POST') {
      const us = await quien(req);
      if (req.headers.authorization && !us) return enviar(res, 401, { code: 'PGRST301', message: 'JWT expired' });
      try {
        const r = await comoRol(us ? 'authenticated' : 'anon', us ? claimsDe(us) : { role: 'anon' }, c => llamar(c, m[1], b));
        return enviar(res, 200, r);
      } catch (e) {
        const estado = e.code === '42501' ? (us ? 403 : 401) : e.code === 'PGRST202' ? 404 : 400;
        return enviar(res, estado, errorPg(e));
      }
    }
    /* --- Edge Functions --- */
    if (u.pathname === '/functions/v1/validar-intento') {
      const us = await quien(req); if (!us) return enviar(res, 401, { error: 'sin_sesion' });
      if (us.is_anonymous) return enviar(res, 403, { error: 'necesita_correo' });
      try {
        const r = await comoRol('service_role', { role: 'service_role' }, async c => {
          const bi = await llamar(c, 'billete_para_validar', { p_billete: b.billete, p_usuario: us.id });
          if (bi.tipo === 'juego') {
            const v = validarPartida({ juego: bi.ref, puntos: b.puntos, registro: b.registro, emitido: bi.emitido, ahora: bi.ahora });
            const g = await llamar(c, 'guardar_partida', { p_billete: b.billete, p_usuario: us.id, p_puntos: v.puntos, p_duracion: v.duracion ?? null, p_validado: v.ok, p_motivo: v.motivo });
            return Object.assign({}, g, { puntos: v.puntos });
          }
          const v = validarIntento({ texto: bi.texto, modo: bi.modo, segundos: bi.segundos, registro: b.registro, declarado: b.declarado, emitido: bi.emitido, ahora: bi.ahora });
          const g = await llamar(c, 'guardar_intento', { p_billete: b.billete, p_usuario: us.id, p_ppm: v.ppm, p_precision: v.precision, p_segundos: v.segundos, p_validado: v.ok, p_motivo: v.motivo });
          return Object.assign({}, g, { ppm: v.ppm, precision: v.precision, segundos: v.segundos });
        });
        return enviar(res, 200, r);
      } catch (e) { return enviar(res, 400, { error: e.message }); }
    }
    if (u.pathname === '/functions/v1/borrar-cuenta') {
      const us = await quien(req); if (!us) return enviar(res, 401, { error: 'sin_sesion' });
      await comoRol('authenticated', claimsDe(us), c => llamar(c, 'borrar_mis_datos', {}));
      await pool.query('delete from auth.users where id = $1', [us.id]);
      return enviar(res, 200, { ok: true });
    }
    return enviar(res, 404, { message: 'no encontrado' });
  } catch (e) {
    console.error(e);
    return enviar(res, 500, { message: 'error interno' });
  }
});
servidor.listen(PUERTO, () => console.log(`Servidor simulado en http://localhost:${PUERTO} (clave ${CLAVE})`));
