/* Pruebas de la fase 2. Uso: NODE_PATH=$(npm root -g) node pruebas/fase2.mjs  (servidor local en el puerto 8769) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8769/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8769', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 720 } });
const page = await ctx.newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = p => p.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.vistas.practica);
async function preparar(aj = {}) {
  await page.goto(URL); await listo(page);
  await page.evaluate(aj => { localStorage.clear(); MECA.alm.crear('Prueba', { ajustes: aj }); MECA.alm.set('alta', { saltado: true }); }, aj);
  await page.goto(URL + '#/practica'); await page.reload(); await listo(page);
}
async function motor(op, p = page) {
  await p.evaluate(op => {
    window.__res = null; document.querySelector('main').innerHTML = '';
    let d = document.getElementById('pz'); if (d) d.remove(); d = document.createElement('div'); d.id = 'pz'; document.body.prepend(d);
    if (op.gen) { op.generador = MECA.gen.flujo(op.gen, MECA.alm.ajustes(), op.extra || {}); delete op.gen; }
    window.__m = MECA.Motor(d, Object.assign({ modo: 'texto', onFin: r => window.__res = r }, op)); window.__m.foco();
  }, op);
}
await preparar();

/* ================= Incremento 1: análisis ================= */
await prueba('M03', 'Regularidad: constante = 100; alternar 20/60 < constante 40; <6 tramos = sin dato', async () => {
  const r = await page.evaluate(() => { const R = MECA.analisis.regularidad; return [R(Array(6).fill(40)), R([20, 60, 20, 60, 20, 60]), R([40, 40, 40]), R(Array(6).fill(0))]; });
  ok(r[0] === 100 && r[1] < 100 && r[2] === null && r[3] === null, JSON.stringify(r));
});
await prueba('M08', '«casa» frente a «caxa»: sustitución s → x y botón para practicar esas palabras', async () => {
  await motor({ texto: 'casa mesa', fallo: 'seguir' });
  await page.keyboard.type('caxa mesa'); await page.waitForFunction(() => window.__res);
  const r = await page.evaluate(() => { const d = __res.desglose; const h = MECA.motorUI.htmlResultado(__res); return { d, h: /s → x en «casa»/.test(h), b: /data-a="intento"/.test(h) }; });
  ok(r.d.sustituidos === 1 && r.d.lista[0].palabra === 'casa' && r.d.escritos === 9 && r.d.omitidos === 0 && r.h && r.b, JSON.stringify(r));
});
await prueba('T01', 'La repetición reconstruye el mismo resultado sin guardar otra sesión', async () => {
  await motor({ texto: 'el perro corre por la playa', fallo: 'segundo' });
  for (const k of 'el perrx'.split('')) { await page.keyboard.type(k); await page.waitForTimeout(25); }
  await page.keyboard.press('Backspace'); await page.waitForTimeout(40);
  await page.keyboard.type('o corre por la plaxya', { delay: 20 }); await page.waitForFunction(() => window.__res);
  const n0 = await page.evaluate(() => MECA.alm.sesiones().length);
  await page.evaluate(() => { MECA.repeticion.abrir(__res.rep); MECA.repeticion.instantaneo(); });
  const r = await page.evaluate(() => ({ u: MECA.repeticion.ultimoResultado, o: __res.rep.original, n: MECA.alm.sesiones().length, ctrl: ['pausa', 'vel', 'err'].every(a => document.querySelector(`dialog.repeticion [data-a=${a}]`)) }));
  await page.evaluate(() => document.querySelector('dialog.repeticion [data-a=cerrar]').click());
  ok(r.u && r.u.igual && r.n === n0 && r.ctrl, JSON.stringify(r));
});
await prueba('T01', 'Se puede desactivar la grabación', async () => {
  await page.evaluate(() => { const S = MECA.alm.ajustes(); S.repeticion = false; MECA.alm.guardarAjustes(S); });
  await motor({ texto: 'hola' }); await page.keyboard.type('hola'); await page.waitForFunction(() => window.__res);
  const r = await page.evaluate(() => !!__res.rep);
  await page.evaluate(() => { const S = MECA.alm.ajustes(); S.repeticion = true; MECA.alm.guardarAjustes(S); });
  ok(!r, 'sigue grabando');
});
await prueba('M02', 'Cursor de ritmo a 40 ppm: 100 caracteres en 30 s y se detiene en pausa', async () => {
  const c2 = await nav.newContext(); const p2 = await c2.newPage();
  await p2.clock.install({ time: new Date('2026-12-15T10:00:00') });
  await p2.goto(URL); await listo(p2); await p2.clock.runFor(1000);
  await p2.evaluate(() => { localStorage.clear(); MECA.alm.crear('R', {}); });
  await motor({ texto: 'palabra '.repeat(80).trim(), ritmoPpm: 40, inactividad: 0 }, p2);
  await p2.keyboard.press('p'); await p2.clock.runFor(30000);
  const i1 = await p2.evaluate(() => [...document.querySelectorAll('#pz .c')].findIndex(s => s.classList.contains('ritmo')));
  await p2.keyboard.press('Escape'); await p2.clock.runFor(10000);
  const i2 = await p2.evaluate(() => [...document.querySelectorAll('#pz .c')].findIndex(s => s.classList.contains('ritmo')));
  const real = await p2.evaluate(() => __m.estado().pos); await c2.close();
  ok(Math.abs(i1 - 100) <= 1 && i2 === i1 && real === 1, `a los 30 s: ${i1}; tras pausa: ${i2}; cursor real: ${real}`);
});

/* ===== (aquí siguen los incrementos 2 y 3) ===== */

await prueba('REG', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.slice(0, 3).join(' | ')); });
await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal} de ${resultados.length} pruebas superadas.`);
process.exit(mal ? 1 : 0);
