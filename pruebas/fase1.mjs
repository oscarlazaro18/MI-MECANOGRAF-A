/* Pruebas de la fase 1 (entrenador K01–K06, «Entrenar hoy», M01, M04 y O01).
   Uso: NODE_PATH=$(npm root -g) node pruebas/fase1.mjs   (Playwright con Chromium; servidor local en el puerto 8767) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8767/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8767', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
let ctx = await nav.newContext({ viewport: { width: 1280, height: 720 } });
let page = await ctx.newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.practica && MECA.vistas.inicio);
async function preparar(nombre = 'Prueba') {
  await page.goto(URL); await listo();
  await page.evaluate(n => { localStorage.clear(); MECA.alm.crear(n, {}); MECA.alm.set('alta', { pruebas: 2, objetivos: true, saltado: true }); }, nombre);
  await page.goto(URL + '#/practica'); await page.reload(); await listo();
}
/* observaciones sintéticas: n tiempos de ms para la letra c, con aciertos */
const sembrar = (obs) => page.evaluate(obs => {
  const R = {}; obs.forEach(([c, ms, n, fallos = 0]) => { R[c] = { t: Array(n).fill(ms), a: Array(n).fill(1).concat(Array(fallos).fill(0)), b: [] }; });
  MECA.alm.set('ritmo', R);
}, obs);

await preparar();

/* ---------- K01 · medir el tiempo entre caracteres correctos ---------- */
await prueba('K01', 'Tiempos por tecla: sin el primer carácter, sin pausas largas ni tras corregir', async () => {
  const c2 = await nav.newContext(); const p2 = await c2.newPage();
  await p2.clock.install({ time: new Date('2026-12-15T10:00:00') });
  await p2.goto(URL); await p2.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.Motor && MECA.alm); await p2.clock.runFor(1000);
  await p2.evaluate(() => { localStorage.clear(); MECA.alm.crear('Reloj', {}); const d = document.createElement('div'); document.body.prepend(d); window.__m = MECA.Motor(d, { modo: 'texto', texto: 'abcdef', fallo: 'seguir', onFin: r => window.__r = r }); __m.foco(); });
  const k = async (t, ms) => { await p2.clock.runFor(ms); await p2.keyboard.press(t); };
  await k('a', 100); await k('b', 220); await k('c', 20000); await k('x', 200); await k('Backspace', 200); await k('d', 300); await k('e', 250); await k('f', 260);
  const r = await p2.evaluate(() => window.__r ? window.__r.ritmo : { estado: JSON.stringify(__m.estado().pos), foco: document.activeElement.className }); await c2.close();
  /* a: primera, excluida; b: 220; c: tras 20 s, excluida; d: tras corregir, excluida; e: 250; f: 260 */
  const cerca = (v, x) => Math.abs(v - x) <= 10; /* el reloj simulado suma unos ms por pulsación */
  ok(!r.a.t.length && cerca(r.b.t[0], 220) && !r.c.t.length && !r.d.t.length && cerca(r.e.t[0], 250) && cerca(r.f.t[0], 260), JSON.stringify(r));
  ok(r.d.a.join('') === '01', 'precisión de d mal registrada: ' + r.d.a);
});
await prueba('K01', 'Se guardan las últimas 50 observaciones válidas por carácter, con mediana', async () => {
  const r = await page.evaluate(() => { MECA.alm.set('ritmo', {}); for (let i = 0; i < 3; i++) MECA.ritmo.observar({ q: { t: Array(30).fill(100 + i * 100), a: Array(30).fill(1) } }); const R = MECA.alm.get('ritmo'); return [R.q.t.length, MECA.ritmo.info('q', R, 300).med]; });
  ok(r[0] === 50 && r[1] === 300, JSON.stringify(r));
});
/* ---------- K02 · estado por tecla ---------- */
await prueba('K02', 'Estados: datos insuficientes, en aprendizaje y dominada; sin datos nunca en rojo', async () => {
  const r = await page.evaluate(() => {
    const R = { a: { t: Array(20).fill(220), a: Array(20).fill(1), b: [{ m: 220, p: 100 }, { m: 210, p: 98 }] }, s: { t: Array(20).fill(500), a: Array(20).fill(1), b: [] }, k: { t: [200], a: [1], b: [] } };
    return ['a', 's', 'k', 'w'].map(c => MECA.ritmo.info(c, R, 300).estado);
  });
  ok(r.join() === 'dominada,aprende,sin,sin', r.join());
});
/* ---------- K03 · tecla prioritaria ---------- */
await prueba('K03', '20 «a» a 220 ms y 20 «ñ» a 490 ms, meta 40: recomienda la ñ y lo explica', async () => {
  await sembrar([['a', 220, 20], ['ñ', 490, 20]]);
  const r = await page.evaluate(() => MECA.ritmo.prioridad(MECA.alm.get('ritmo'), MECA.ritmo.ref(40)));
  ok(r.c === 'ñ' && /ñ/.test(r.motivo) && /mediana/.test(r.motivo), JSON.stringify(r));
});
await prueba('K03', 'Con solo 2 muestras de «ñ» pide más información', async () => {
  await sembrar([['a', 220, 20], ['ñ', 490, 2]]);
  const r = await page.evaluate(() => MECA.ritmo.prioridad(MECA.alm.get('ritmo'), MECA.ritmo.ref(40)));
  ok(r.falta && !r.c, JSON.stringify(r));
});
await prueba('K03', 'Al mejorar la tecla, cambia la recomendación', async () => {
  await sembrar([['a', 220, 20], ['ñ', 490, 20], ['p', 400, 20]]);
  const r1 = await page.evaluate(() => MECA.ritmo.prioridad(MECA.alm.get('ritmo'), 300).c);
  await page.evaluate(() => MECA.ritmo.observar({ ñ: { t: Array(50).fill(230), a: Array(50).fill(1) } }));
  const r2 = await page.evaluate(() => MECA.ritmo.prioridad(MECA.alm.get('ritmo'), 300).c);
  ok(r1 === 'ñ' && r2 === 'p', r1 + ' → ' + r2);
});
await prueba('K03', 'Los perfiles no se mezclan', async () => {
  const r = await page.evaluate(() => { const A = MECA.alm, p1 = A.activoId(); A.crear('Otro'); const v = Object.keys(A.get('ritmo', {})).length; A.cambiar(p1); return [v, Object.keys(A.get('ritmo', {})).length]; });
  ok(r[0] === 0 && r[1] === 3, JSON.stringify(r));
});
/* ---------- K04 · series centradas ---------- */
await prueba('K04', 'Modo intensivo: cada palabra contiene la letra objetivo', async () => {
  const r = await page.evaluate(() => { const g = MECA.ritmo.serie('ñ', { intensivo: true }); const w = Array.from({ length: 60 }, g); return w.filter(x => !x.includes('ñ')); });
  ok(!r.length, 'sin ñ: ' + r.slice(0, 5).join(' '));
});
/* ---------- K05 · apertura de letras ---------- */
await prueba('K05', 'Criterio flexible y acumulativo dan resultados distintos con una tecla antigua rezagada', async () => {
  const r = await page.evaluate(() => {
    const dom = { t: Array(20).fill(200), a: Array(20).fill(1), b: [{ m: 200, p: 100 }, { m: 200, p: 100 }] };
    const lento = { t: Array(20).fill(600), a: Array(20).fill(1), b: [{ m: 600, p: 100 }, { m: 600, p: 100 }] };
    const L = MECA.ritmo.ITINERARIOS.frecuencia; const R = {}; [...L.slice(0, 6)].forEach(c => R[c] = dom); R[L[0]] = lento;
    const cfg = { itinerario: 'frecuencia', abiertas: 6 };
    return [MECA.ritmo.puedeAbrir(Object.assign({ criterio: 'flexible' }, cfg), R, 300), MECA.ritmo.puedeAbrir(Object.assign({ criterio: 'acumulativo' }, cfg), R, 300)];
  });
  ok(r[0] === true && r[1] === false, JSON.stringify(r));
});
/* ---------- K06 · itinerarios ---------- */
await prueba('K06', 'Frecuencia o filas; cambiar conserva el historial; abrir a mano no marca dominio', async () => {
  const r = await page.evaluate(() => {
    const Rt = MECA.ritmo, antes = JSON.stringify(MECA.alm.get('ritmo'));
    Rt.guardarCfg({ itinerario: 'filas' }); const f = Rt.letras(Rt.cfg()).slice(0, 4);
    Rt.abrirMano(); const cfg = Rt.cfg();
    return { f, n: cfg.abiertas, igual: antes === JSON.stringify(MECA.alm.get('ritmo')), docs: Rt.ITINERARIOS.frecuencia.length };
  });
  ok(r.f === 'fjdk' && r.n === 7 && r.igual && r.docs === 27, JSON.stringify(r));
});
/* ---------- Entrenar hoy ---------- */
await prueba('ENT', 'Sin datos: Inicio lleva a «Entrenar hoy», que ofrece calibración o la lección', async () => {
  await preparar();
  await page.goto(URL + '#/inicio'); await page.waitForTimeout(200);
  ok(await page.$('a[href="#/entrenar"]'), 'no hay acceso en Inicio');
  await page.goto(URL + '#/entrenar'); await page.waitForTimeout(200);
  ok(await page.$('#eCalibrar') && await page.$('a[href^="#/iniciacion"]'), 'faltan calibración o lección');
});
await prueba('ENT', 'Con datos: recomendación, motivo, cambio y plan de 15 min (2+4+3+4+2) acortable', async () => {
  await sembrar([['a', 220, 20], ['ñ', 490, 20], ['e', 230, 20]]);
  await page.goto(URL + '#/inicio'); await page.goto(URL + '#/entrenar'); await page.waitForTimeout(200);
  const r = await page.evaluate(() => ({ rec: document.querySelector('#eTecla')?.textContent, motivo: document.querySelector('#eMotivo')?.textContent, cambiar: !!document.querySelector('#eCambiar'), bloques: [...document.querySelectorAll('[data-bloque]')].map(b => +b.dataset.min), corto: !!document.querySelector('#eCorto') }));
  ok(/ñ/.test(r.rec) && r.motivo && r.cambiar && r.bloques.join() === '2,4,3,4,2' && r.corto, JSON.stringify(r));
});
await prueba('ENT', 'La evaluación usa un texto distinto del entrenamiento', async () => {
  const r = await page.evaluate(() => { const p = MECA.entreno.plan('ñ'); const ev = p.find(b => b.id === 'evaluacion'); const otros = p.filter(b => b.id !== 'evaluacion').map(b => b.muestra()).join(' '); return { ev: ev.texto && !otros.includes(ev.texto.slice(0, 40)), n: p.length }; });
  ok(r.ev && r.n === 5, JSON.stringify(r));
});
/* ---------- M04 · ppm / cpm ---------- */
await prueba('M04', 'Cambiar a caracteres/min: se guarda y 40 ppm = 200 cpm sin otra marca', async () => {
  await page.goto(URL + '#/practica/rapidos'); await page.waitForTimeout(200);
  await page.click('.live .unidad'); await page.waitForTimeout(50);
  const r = await page.evaluate(() => ({ u: MECA.alm.ajustes().unidad, lbl: document.querySelector('.live .unidad').textContent, h: MECA.motorUI.htmlResultado({ ppm: 40, cpm: 200, bruto: 41, prec: 98, err: 1, s: 60, miss: {}, ks: 210 }) }));
  ok(r.u === 'cpm' && /cpm|car/.test(r.lbl) && /200/.test(r.h) && /caracteres por minuto/.test(r.h), JSON.stringify(r).slice(0, 200));
  await page.click('.live .unidad');
});
/* ---------- M01 · concentración ---------- */
await prueba('M01', 'Modo concentración oculta el menú y el teclado; salida visible por teclado; se restaura', async () => {
  await page.goto(URL + '#/practica/rapidos'); await page.waitForTimeout(200);
  await page.click('.live .concentra-btn'); await page.evaluate(() => MECA.motorActivo.foco()); await page.keyboard.type('a');
  const dentro = await page.evaluate(() => ({ c: document.body.classList.contains('concentra'), cab: getComputedStyle(document.querySelector('#cabecera')).display, kb: getComputedStyle(document.querySelector('.kbwrap')).display, salir: !!document.querySelector('#salirConcentra') }));
  ok(dentro.c && dentro.cab === 'none' && dentro.kb === 'none' && dentro.salir, JSON.stringify(dentro));
  await page.focus('#salirConcentra'); await page.keyboard.press('Enter');
  const fuera = await page.evaluate(() => ({ c: document.body.classList.contains('concentra'), cab: getComputedStyle(document.querySelector('#cabecera')).display }));
  ok(!fuera.c && fuera.cab !== 'none', JSON.stringify(fuera));
});
/* ---------- O01 · invitado ---------- */
await prueba('O01', 'Invitado: en un clic desde la bienvenida, sin crear perfil ni guardar historial', async () => {
  await page.goto(URL); await listo();
  await page.evaluate(() => localStorage.clear()); await page.goto(URL + '#/bienvenida'); await page.reload(); await listo();
  await page.click('#bInvitado'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => !!MECA.motorActivo), 'no arranca la práctica');
  await page.evaluate(() => MECA.motorActivo.foco()); await page.keyboard.type('hola que tal estas hoy amigo');
  await page.evaluate(() => MECA.motorActivo.terminar()); await page.waitForTimeout(200);
  const r = await page.evaluate(() => ({ perfiles: MECA.alm.perfiles().lista.length, claves: Object.keys(localStorage).filter(k => k.includes('.p.')), crear: !!document.querySelector('a[href^="#/bienvenida"]') }));
  ok(r.perfiles === 0 && !r.claves.length && r.crear, JSON.stringify(r));
});
await prueba('REG', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.slice(0, 3).join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal} de ${resultados.length} pruebas superadas.`);
process.exit(mal ? 1 : 0);
