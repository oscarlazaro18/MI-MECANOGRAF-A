/* Pruebas del 18/12/2026: Pase de retos con dificultades (js/pase.js, PLAN.md §31).
   Uso: NODE_PATH=$(npm root -g) node pruebas/pase.mjs  (servidor local en el puerto 8786, ~45 s) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8786/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8786', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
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
const listo = () => page.waitForFunction(() => window.MECA && MECA.pase && MECA.alm && MECA.vistas && MECA.vistas.pase);
await page.goto(URL); await listo();
await page.evaluate(() => { localStorage.clear(); MECA.alm.crear('Ana', { gustos: ['perros'] }); MECA.alm.set('alta', { saltado: true }); const S = MECA.alm.ajustes(); S.sabe = 'si'; MECA.alm.set('ajustes', S); });
await page.reload(); await listo();
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = h; }, h); await page.waitForSelector(sel, { timeout: 5000 }); };
/* sesión falsa guardada por el camino normal (pasa por MECA.estad.registrar) */
const sesion = (meta, ppm, prec, s) => page.evaluate(([meta, ppm, prec, s]) => {
  const ks = Math.round(ppm * 5 * s / 60);
  return !!MECA.estad.registrar(meta, { chars: ks, s, sReal: s, ppm, bruto: ppm, prec, err: 0, ks, teclas: {}, tiempos: {} });
}, [meta, ppm, prec, s]);

await prueba('P1', 'Tres pistas de 15 retos que suben de velocidad y precisión', async () => {
  const r = await page.evaluate(() => ['facil', 'medio', 'dificil'].map(p => [MECA.pase.reto(p, 1), MECA.pase.reto(p, 15)]));
  ok(r[0][0].ppm === 10 && r[0][0].prec === 88 && r[0][0].seg === 30, JSON.stringify(r[0][0]));
  ok(r[2][1].ppm === 80 && r[2][1].prec === 98 && r[2][1].seg === 60, JSON.stringify(r[2][1]));
  return r.map(([a, b]) => `${a.ppm}→${b.ppm} ppm, ${a.prec}→${b.prec} %`).join(' · ');
});
await prueba('P2', 'Sin historial recomienda Fácil', async () => {
  const a = await page.evaluate(() => MECA.pase.recomendada());
  ok(a === 'facil', a);
  return a;
});
await prueba('P3', '#/pase: 3 pistas, 15 retos en una fila, el 1.º en marcha y 3 premios por pista', async () => {
  await ir('#/pase', '.ps-camino');
  const d = await page.evaluate(() => ({ chips: document.querySelectorAll('.ps-pistas .chip').length, nodos: document.querySelectorAll('.ps-nodo').length, actual: [...document.querySelectorAll('.ps-nodo')].findIndex(n => n.classList.contains('actual')), premios: document.querySelectorAll('.ps-nodo.premio').length, prox: !!document.querySelector('.ps-prox svg'), fila: document.querySelector('#navLinks').offsetHeight, alto: document.documentElement.scrollHeight, vent: innerHeight }));
  ok(d.chips === 3 && d.nodos === 15 && d.actual === 0 && d.premios === 3 && d.prox && d.fila < 60, JSON.stringify(d));
  ok(d.alto <= d.vent + 80, 'demasiado scroll: ' + d.alto);
  await page.screenshot({ path: '/tmp/pase-pc.png' });
  return `alto ${d.alto}px`;
});
await prueba('P4', 'Una práctica normal que cumple el reto lo supera (aviso) y suma XP; solo uno por sesión', async () => {
  const xp0 = await page.evaluate(() => MECA.avatar.estado().nv.xp);
  await sesion({ seccion: 'practica', modo: 'texto', titulo: 'x' }, 60, 99, 40);
  const d = await page.evaluate(() => ({ p: MECA.pase.pasos('facil'), xp: MECA.avatar.estado().nv.xp, aviso: (document.querySelector('#aviso') || {}).textContent || '' }));
  ok(d.p === 1, 'pasos ' + d.p);
  ok(d.xp - xp0 >= 20, 'xp ' + (d.xp - xp0));
  return `+${d.xp - xp0} XP (incluye las letras)`;
});
await prueba('P5', 'Las prácticas cortas o flojas no cuentan; un reto del pase fallido dice qué faltó', async () => {
  await sesion({ seccion: 'practica', modo: 'texto', titulo: 'x' }, 60, 99, 25); /* menos de 30 s */
  await sesion({ seccion: 'practica', modo: 'texto', titulo: 'x' }, 8, 99, 40); /* lenta */
  const p = await page.evaluate(() => MECA.pase.pasos('facil'));
  ok(p === 1, 'pasos ' + p);
  await sesion({ seccion: 'practica', modo: 'pase', pistaPase: 'facil', titulo: 'x' }, 9, 85, 30);
  const u = await page.evaluate(() => MECA.pase.ultimo);
  ok(u && !u.ok && u.faltas.length === 2, JSON.stringify(u));
  return u.faltas.join(' | ');
});
await prueba('P6', 'Al superar el reto 5 de Fácil se desbloquea la Insignia de hoja', async () => {
  for (let i = 0; i < 4; i++) await sesion({ seccion: 'practica', modo: 'pase', pistaPase: 'facil', titulo: 'x' }, 60, 99, 31);
  const d = await page.evaluate(() => ({ p: MECA.pase.pasos('facil'), hoja: MECA.avatar.estado().libres.has('cuello:hoja'), brote: MECA.avatar.estado().libres.has('gorros:brote') }));
  ok(d.p === 5 && d.hoja && !d.brote, JSON.stringify(d));
});
await prueba('P7', 'Cambiar de pista guarda la elección y cada pista lleva su progreso', async () => {
  await ir('#/pase', '.ps-camino');
  await page.click('.ps-pistas .chip[data-p=dificil]');
  const d = await page.evaluate(() => ({ act: MECA.pase.activa(), h: document.querySelector('.ps-actual h2').textContent, f: MECA.pase.pasos('facil') }));
  ok(d.act === 'dificil' && /Reto 1 de 15/.test(d.h) && d.f === 5, JSON.stringify(d));
  await page.click('.ps-pistas .chip[data-p=facil]');
  const h = await page.textContent('.ps-actual h2'); ok(/Reto 6/.test(h), h);
});
await prueba('P8', 'Jugar el reto 6 de verdad: 30 s escribiendo, «¡Reto superado!» y pasa al 7', async () => {
  await ir('#/pase', '.ps-ir .btn'); await page.click('.ps-ir .btn');
  await page.waitForSelector('#psEsc .txt');
  const t = await page.evaluate(() => document.querySelector('#psEsc .txt').textContent);
  for (const c of t) { if (await page.$('.resz .res')) break; await page.keyboard.type(c); await page.waitForTimeout(70); }
  await page.waitForSelector('.resz .res', { timeout: 40000 });
  const d = await page.evaluate(() => ({ txt: document.querySelector('.resz').textContent, p: MECA.pase.pasos('facil') }));
  await page.screenshot({ path: '/tmp/pase-res.png' });
  ok(d.p === 6 && /Reto 6 superado/.test(d.txt), d.txt.slice(0, 160));
  await page.click('[data-a=sig]'); await page.waitForSelector('.ps-titulo');
  const tt = await page.textContent('.ps-titulo'); ok(/Reto 7/.test(tt), tt);
});
await prueba('P9', 'Objetivos enseña la línea del pase; móvil sin desbordar', async () => {
  await ir('#/objetivos', '.ps-linea');
  await page.setViewportSize({ width: 390, height: 844 });
  await ir('#/pase', '.ps-camino');
  const d = await page.evaluate(() => ({ ancho: document.documentElement.scrollWidth, cols: getComputedStyle(document.querySelector('.ps-camino')).gridTemplateColumns.split(' ').length }));
  await page.screenshot({ path: '/tmp/pase-movil.png', fullPage: true });
  ok(d.ancho <= 390 && d.cols === 5, JSON.stringify(d));
});
await prueba('P10', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} pruebas superadas`);
process.exit(mal ? 1 : 0);
