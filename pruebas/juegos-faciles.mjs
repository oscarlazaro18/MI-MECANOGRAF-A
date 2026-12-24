/* Pruebas del 18/12/2026: minijuegos fáciles al principio de Iniciación y los difíciles más adelante.
   Uso: NODE_PATH=$(npm root -g) node pruebas/juegos-faciles.mjs  (servidor local en el puerto 8785) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8785/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8785', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = () => page.waitForFunction(() => window.MECA && MECA.iniciacion && MECA.alm && MECA.vistas);
await page.goto(URL); await listo();
await page.evaluate(() => { localStorage.clear(); MECA.alm.crear('Novata', { gustos: ['perros'] }); MECA.alm.set('alta', { saltado: true }); const S = MECA.alm.ajustes(); S.sabe = 'no'; MECA.alm.set('ajustes', S); });
await page.reload(); await listo();
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = h; }, h); await page.waitForSelector(sel, { timeout: 5000 }); };

/* minijuegos de cada lección (las escritas a mano y las generadas) */
const reparto = () => page.evaluate(() => {
  const I = MECA.iniciacion, JUEGO = t => t in I.DIFICULTAD;
  return I.lista().map((l, i) => {
    const ps = (MECA.datos.lecciones[l.id] && MECA.datos.lecciones[l.id].pantallas) || I.generar(l);
    return { i, id: l.id, juegos: ps.map(p => p.tipo).filter(JUEGO), ej: ps.filter(p => !['intro', 'presenta', 'cierre'].includes(p.tipo)).length };
  });
});

await prueba('J1', 'Lecciones 1-3 solo con minijuegos fáciles; 4-6 sin palabras ni reloj; difíciles desde la 7.ª', async () => {
  const r = await reparto(), dif = await page.evaluate(() => MECA.iniciacion.DIFICULTAD);
  for (const l of r) {
    const max = l.i < 3 ? 1 : l.i < 6 ? 2 : 3;
    ok(l.juegos.every(t => dif[t] <= max), `${l.id}: ${l.juegos}`);
  }
  ok(r.slice(6).some(l => l.juegos.includes('rocas')) && r.slice(6).some(l => l.juegos.includes('pesca')) && r.slice(6).some(l => l.juegos.includes('sprint')), 'faltan difíciles después');
  return r.slice(0, 7).map(l => `${l.i + 1}: ${l.juegos.join('+')}`).join(' · ');
});
await prueba('J2', 'Todas las lecciones siguen con 6 ejercicios (tildes 4)', async () => {
  const r = await reparto();
  const malas = r.filter(l => l.ej !== (l.id === 'ini-20' ? 4 : 6));
  ok(!malas.length, malas.map(l => l.id + '=' + l.ej).join(' '));
});
await prueba('J3', 'Velocidad más suave al principio: 0,6 en la 1.ª, 0,95 en la 6.ª, tope 1,5', async () => {
  const v = await page.evaluate(() => [0, 5, 6, 25].map(MECA.iniciacion.velLeccion));
  ok(Math.abs(v[0] - 0.6) < 1e-9 && Math.abs(v[1] - 0.95) < 1e-9 && v[2] > v[1] && v[3] <= 1.5, v.join());
  return v.map(x => x.toFixed(2)).join(' / ');
});
await prueba('J4', 'La lección 1 abre y el 1.er minijuego es Carriles y luego Escalada', async () => {
  await ir('#/iniciacion/ini-01', '.lec-zona');
  const tipos = await page.evaluate(() => MECA.datos.lecciones['ini-01'].pantallas.map(p => p.tipo).filter(t => t in MECA.iniciacion.DIFICULTAD));
  ok(tipos.join() === 'carriles,escalada,memoria,burbujas', tipos.join());
  return tipos.join(' → ');
});
await prueba('J5', 'Sala: de fácil a difícil, con etiqueta, y en «Tranquilo» para quien empieza', async () => {
  await ir('#/juegos', '.jg-tarjetas');
  const r = await page.evaluate(() => ({ etiquetas: [...document.querySelectorAll('.jg-dif')].map(e => e.textContent), vel: document.querySelector('#jVel [aria-pressed=true]').textContent }));
  const orden = { 'Fácil': 1, 'Medio': 2, 'Difícil': 3 };
  ok(r.etiquetas.length >= 9 && r.etiquetas.every((e, i, a) => !i || orden[a[i - 1]] <= orden[e]), r.etiquetas.join());
  ok(r.vel === 'Tranquilo', r.vel);
  await page.screenshot({ path: '/tmp/sala-novata.png' });
  return r.etiquetas.join(', ');
});
await prueba('J6', 'Reto del día de minijuego: a quien empieza solo le tocan fáciles', async () => {
  const js = await page.evaluate(() => { const out = new Set(); const d = new Date(2026, 0, 1); for (let k = 0; k < 400; k++) { d.setDate(d.getDate() + 1); const r = MECA.retos.reto(d.toISOString().slice(0, 10)); if (r.t === 'juego') out.add(r.href.split('/').pop()); } return [...out]; });
  ok(js.length && js.every(j => ['burbujas', 'memoria'].includes(j)), js.join());
  return js.join(', ');
});
await prueba('J7', 'Con 6 lecciones hechas ya no es principiante y la sala vuelve a «Normal»', async () => {
  await page.evaluate(() => { const p = MECA.progreso.get(); ['ini-01', 'ini-02', 'ini-03', 'ini-04', 'ini-05', 'ini-06'].forEach(id => p.lecciones[id] = { estrellas: 3 }); MECA.progreso.guardar(p); });
  await ir('#/inicio', 'main'); await ir('#/juegos', '.jg-tarjetas');
  const r = await page.evaluate(() => [MECA.iniciacion.principiante(), document.querySelector('#jVel [aria-pressed=true]').textContent]);
  ok(r[0] === false && r[1] === 'Normal', r.join());
});
await prueba('J8', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const bien = resultados.filter(r => r[1]).length;
console.log(`\n${bien}/${resultados.length} pruebas superadas`);
process.exit(bien === resultados.length ? 0 : 1);
