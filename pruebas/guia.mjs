/* Pruebas del bocadillo de Octavio en Inicio (js/guia.js): dónde lo dejaste + un mini reto.
   Uso: NODE_PATH=$(npm root -g) node pruebas/guia.mjs  (servidor local en el puerto 8776) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8776/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8776', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.guia);
async function crear(aj) {
  await page.goto(URL); await listo();
  await page.evaluate(aj => { localStorage.clear(); MECA.alm.crear('Prueba', { ajustes: aj }); MECA.alm.set('alta', { saltado: true }); }, aj);
}
async function inicio(antes) {
  await page.goto(URL + '#/inicio'); await page.reload(); await listo();
  if (antes) await page.evaluate(antes);
  await page.evaluate(() => { location.hash = '#/x'; location.hash = '#/inicio'; }); await page.waitForSelector('.guia-b', { timeout: 5000 });
  return page.evaluate(() => { const b = document.querySelector('.guia-b'); return { tit: b.querySelector('.g-tit').textContent, que: b.querySelector('.g-que').textContent, seguir: b.querySelector('.g-que').title, href: b.querySelector('.g-ir').getAttribute('href'), anillo: (document.querySelector('.ini-bur .hoy-obj.junto .hoy-anillo span') || {}).textContent || '', rh: (b.querySelector('.g-reto') || { offsetHeight: 0 }).offsetHeight, retos: b.querySelectorAll('.g-reto').length, reto: b.querySelector('.g-rt') && b.querySelector('.g-rt').textContent, ok: !!b.querySelector('.g-ok'), ruta: !!document.querySelector('.g-ruta'), id: MECA.alm.get('miniReto').id }; });
}

await prueba('G1', 'Perfil nuevo: propone la primera lección, un único mini reto y sin etiquetas de ruta', async () => {
  await crear({ sabe: 'no' }); const b = await inicio();
  ok(b.href === '#/iniciacion/ini-01' && /F y J/.test(b.seguir), JSON.stringify(b)); ok(b.retos === 1 && !b.ruta, 'retos=' + b.retos); return b.seguir;
});
await prueba('G2', 'Recuerda la última lección: «Seguimos con la lección de D y K que dejamos ayer» y lleva allí', async () => {
  await crear({ sabe: 'no' });
  const b = await inicio(() => { const d = new Date(Date.now() - 864e5); MECA.alm.set('ultima', { r: 'iniciacion', id: 'ini-02', f: +d, dia: MECA.util.hoy ? new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : '' }); });
  ok(b.seguir === 'Seguimos con la lección de D y K que dejamos ayer.' && b.href === '#/iniciacion/ini-02', JSON.stringify(b)); return b.seguir;
});
await prueba('G3', 'Entrar en una lección la guarda como última del perfil', async () => {
  await crear({ sabe: 'no' }); await inicio();
  await page.evaluate(() => { location.hash = '#/iniciacion/ini-03'; }); await page.waitForTimeout(300);
  const u = await page.evaluate(() => MECA.alm.get('ultima')); ok(u && u.id === 'ini-03', JSON.stringify(u));
  const b = await inicio(); ok(/lección de S y L que dejamos hace un rato/.test(b.seguir), b.seguir);
});
await prueba('G4', 'Al cumplir el mini reto sale «¡Reto cumplido!» y otro reto distinto', async () => {
  await crear({ sabe: 'si', minutosDia: 9 }); const a = await inicio(); ok(a.retos === 1, 'retos');
  const b = await inicio(() => {
    const st = MECA.alm.get('miniReto'), id = st.id, U = MECA.util;
    const sec = id.startsWith('j-') ? 'juegos' : { tema: 'practica', precision: 'practica', fallos: 'fallos', ppm: 'examen', examen: 'examen', historia: 'historia', entrenar: 'entreno' }[id];
    MECA.alm.guardarSesiones([{ id: 'x', t: Date.now(), dia: U.hoy(), seccion: sec, modo: id.slice(2), ppm: 200, prec: 100, s: 300, chars: 1500 }]);
  });
  ok(b.ok && b.id !== a.id && b.retos === 1, JSON.stringify([a.id, b])); ok(b.anillo === '56%', 'rueda: ' + b.anillo); return `${a.id} → ${b.id} · rueda ${b.anillo}`;
});
await prueba('G5', 'El botón ↻ cambia el reto por otro, sin listarlos', async () => {
  const a = await page.evaluate(() => MECA.alm.get('miniReto').id);
  await page.click('.g-otro'); const b = await page.evaluate(() => ({ id: MECA.alm.get('miniReto').id, n: document.querySelectorAll('.g-reto').length }));
  ok(b.id !== a && b.n === 1, JSON.stringify([a, b])); return `${a} → ${b.id}`;
});
await prueba('G6', 'Con los consejos apagados vuelve el aspecto anterior sin bocadillo', async () => {
  await crear({ sabe: 'si', guia: false }); await page.goto(URL + '#/inicio'); await page.reload(); await listo();
  await page.evaluate(() => { location.hash = '#/x'; location.hash = '#/inicio'; }); await page.waitForSelector('.inicio .ini-bur');
  ok(!(await page.$('.guia-b')) && await page.$('.inicio .acts .btn'), 'sigue el bocadillo');
});
await prueba('G7', 'Perfil de antes del cambio (sin «última»): lo deduce del historial y de la lección a medias', async () => {
  await crear({ sabe: 'si' });
  const a = await inicio(() => { localStorage.removeItem(Object.keys(localStorage).find(k => k.endsWith('.ultima')) || 'x'); MECA.alm.guardarSesiones([{ id: 'h', t: Date.now() - 864e5, dia: '2026-01-01', seccion: 'practica', tema: 'perros', ppm: 30, prec: 95, s: 70, chars: 300 }]); });
  ok(/^Seguimos con los textos de Perros que dejamos /.test(a.seguir) && a.href.startsWith('#/practica/texto/'), JSON.stringify(a));
  await crear({ sabe: 'no' });
  const b = await inicio(() => { MECA.alm.set('progreso', { lecciones: { 'ini-01': { estrellas: 3 } } }); MECA.alm.set('enCurso', { 'ini-02': { n: 3, fecha: Date.now() - 864e5 } }); });
  ok(b.seguir === 'Seguimos con la lección de D y K que dejamos ayer.' && b.href === '#/iniciacion/ini-02', JSON.stringify(b));
  return a.seguir + ' / ' + b.seguir;
});

await prueba('G8', 'Letrero grande «Seguimos donde lo dejamos» con la lección concreta y botón Continuar; mini reto en una sola línea', async () => {
  await crear({ sabe: 'no' });
  const b = await inicio(() => { MECA.alm.set('ultima', { r: 'iniciacion', id: 'ini-02', f: Date.now(), dia: MECA.util.hoy() }); });
  const bt = await page.textContent('.g-ir');
  ok(b.tit === 'Seguimos donde lo dejamos' && /^La lección de D y K · la dejamos hace un rato$/.test(b.que.trim()) && /Continuar/.test(bt), JSON.stringify(b) + bt);
  ok(b.rh > 0 && b.rh < 30, 'alto del mini reto: ' + b.rh); return b.que.trim();
});
await prueba('G9', 'Rueda del objetivo de hoy a la derecha del bocadillo; sin objetivo no sale (no hay objetivo por defecto)', async () => {
  await crear({ sabe: 'si' }); const a = await inicio(); ok(!a.anillo, 'sale rueda sin objetivo');
  await crear({ sabe: 'si' });
  const b = await inicio(() => MECA.metas.crear('semana', 'medio', 30, 70, []));
  const pos = await page.evaluate(() => { const g = document.querySelector('.guia-b').getBoundingClientRect(), r = document.querySelector('.hoy-obj.junto').getBoundingClientRect(); return r.left >= g.right - 1; });
  ok(b.anillo === '0%' && pos, JSON.stringify([b.anillo, pos])); return 'rueda ' + b.anillo + ' a la derecha';
});
await prueba('G10', 'Perfil nuevo: «¡Empezamos!» con la primera lección y botón Empezar', async () => {
  await crear({ sabe: 'no' }); const b = await inicio();
  ok(b.tit === '¡Empezamos!' && /Tu primera lección: F y J/.test(b.que) && /Empezar/.test(await page.textContent('.g-ir')), JSON.stringify(b)); return b.que.trim();
});

console.log(errores.length ? 'Errores JS: ' + errores.join(' | ') : 'Sin errores de JavaScript');
const bien = resultados.filter(x => x[1]).length;
console.log(`\n${bien} de ${resultados.length} pruebas superadas`);
await nav.close(); srv.kill();
process.exit(bien === resultados.length && !errores.length ? 0 : 1);
