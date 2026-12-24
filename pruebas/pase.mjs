/* Pruebas del 18/12/2026: Pase de retos SEMANAL con dificultad fija (js/pase.js, PLAN.md §31 y §35).
   Uso: NODE_PATH=$(npm root -g) node pruebas/pase.mjs  (servidor local en el puerto 8786, ~1 min 30 s)
   Capturas en /tmp/pase-*.png */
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
await page.evaluate(() => { localStorage.clear(); localStorage.setItem('meca2.tema', JSON.stringify('claro')); MECA.alm.crear('Ana', { gustos: ['perros'] }); MECA.alm.set('alta', { saltado: true }); const S = MECA.alm.ajustes(); S.sabe = 'si'; MECA.alm.set('ajustes', S); });
await page.reload(); await listo();
await page.evaluate(() => { MECA.pase.avisoEnPruebas = true; });
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = h; }, h); await page.waitForSelector(sel, { timeout: 5000 }); };
/* sesión falsa guardada por el camino normal (pasa por MECA.estad.registrar) */
const sesion = (meta, ppm, prec, s) => page.evaluate(([meta, ppm, prec, s]) => {
  const ks = Math.round(ppm * 5 * s / 60);
  return !!MECA.estad.registrar(meta, { chars: ks, s, sReal: s, ppm, bruto: ppm, prec, err: 0, ks, teclas: {}, tiempos: {} });
}, [meta, ppm, prec, s]);

const dlg = () => page.evaluate(() => { const d = document.querySelector('dialog.ps-dlg[open]'); return d ? { ops: d.querySelectorAll('.ps-op').length, no: !!d.querySelector('.ps-no'), txt: d.textContent } : null; });
const sinPremio = () => page.evaluate(() => { const e = document.getElementById('premio'); if (e) e.classList.remove('on'); MECA.avatar.celebrar.cola.length = 0; });
const tema = t => page.evaluate(t => { localStorage.setItem('meca2.tema', JSON.stringify(t)); MECA.tema && MECA.tema.aplicar ? MECA.tema.aplicar(t) : document.documentElement.dataset.theme = t === 'oscuro' ? 'dark' : 'light'; }, t);
/* mover el reloj del pase N días */
const dias = n => page.evaluate(n => { const base = Date.now() + n * 864e5; MECA.pase.ahora = () => new Date(base); }, n);

await prueba('P1', 'Semanas de 10 retos que suben de velocidad y precisión, sin pasarse', async () => {
  const r = await page.evaluate(() => ['facil', 'medio', 'dificil'].map(p => [MECA.pase.reto(p, 1), MECA.pase.reto(p, MECA.pase.N)]));
  ok(await page.evaluate(() => MECA.pase.N) === 10, 'N');
  ok(r[0][0].ppm === 10 && r[0][0].prec === 88 && r[0][0].seg === 30, JSON.stringify(r[0][0]));
  ok(r[2][1].ppm === 68 && r[2][1].prec === 97 && r[2][1].seg === 60, JSON.stringify(r[2][1]));
  return r.map(([a, b]) => `${a.ppm}→${b.ppm} ppm, ${a.prec}→${b.prec} %`).join(' · ');
});
await prueba('P2', 'Perfil sin decidir: aviso grande al entrar en Inicio, no se cierra con Esc, y no cuenta nada', async () => {
  await ir('#/inicio', '#app section');
  await page.waitForSelector('dialog.ps-dlg[open]', { timeout: 4000 });
  const d = await dlg();
  ok(d && d.ops === 3 && d.no && /Nueva semana/.test(d.txt) && /para ti/.test(d.txt), JSON.stringify(d && d.ops));
  await page.screenshot({ path: '/tmp/pase-aviso-pc-claro.png' });
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  ok(await dlg(), 'se cerró con Esc');
  ok(await page.evaluate(() => MECA.pase.decidido() === false && MECA.pase.juega() === null), 'decidido');
  ok(await page.$eval('dialog.ps-dlg .ps-ok', b => b.disabled), 'botón activo sin elegir');
});
await prueba('P3', 'Elegir Fácil la fija: no se puede cambiar hasta el lunes y #/pase no deja elegir otra', async () => {
  await page.click('dialog.ps-dlg .ps-op[data-p=facil]');
  const t = await page.textContent('dialog.ps-dlg .ps-ok'); ok(/Fácil/.test(t), t);
  await page.click('dialog.ps-dlg .ps-ok');
  await page.waitForTimeout(300);
  ok(!(await dlg()), 'el aviso sigue abierto');
  const d = await page.evaluate(() => ({ p: MECA.pase.juega(), cambia: MECA.pase.elegir('dificil'), no: MECA.pase.elegir('no'), p2: MECA.pase.juega() }));
  ok(d.p === 'facil' && !d.cambia && !d.no && d.p2 === 'facil', JSON.stringify(d));
  await ir('#/pase', '.ps-camino');
  const v = await page.evaluate(() => ({ nodos: document.querySelectorAll('.ps-nodo').length, actual: [...document.querySelectorAll('.ps-nodo')].findIndex(n => n.classList.contains('actual')), opciones: document.querySelectorAll('.ps-op, .ps-pistas').length, fija: (document.querySelector('.ps-fija') || {}).textContent || '', premios: document.querySelectorAll('.ps-nodo.premio').length, alto: document.documentElement.scrollHeight, vent: innerHeight }));
  ok(v.nodos === 10 && v.actual === 0 && v.opciones === 0 && /fija hasta el lunes/.test(v.fija) && v.premios === 2, JSON.stringify(v));
  ok(v.alto <= v.vent + 80, 'demasiado scroll: ' + v.alto);
  await page.waitForTimeout(1200); ok(!(await dlg()), 'el aviso sale otra vez');
  return `alto ${v.alto}px`;
});
await prueba('P4', 'Una práctica normal que cumple el reto lo supera y suma XP; solo uno por sesión', async () => {
  const xp0 = await page.evaluate(() => MECA.avatar.estado().nv.xp);
  await sesion({ seccion: 'practica', modo: 'texto', titulo: 'x' }, 60, 99, 40);
  const d = await page.evaluate(() => ({ h: MECA.pase.hechosSemana(), t: MECA.pase.pasos('facil'), xp: MECA.avatar.estado().nv.xp }));
  ok(d.h === 1 && d.t === 1, JSON.stringify(d));
  ok(d.xp - xp0 >= 20, 'xp ' + (d.xp - xp0));
  return `+${d.xp - xp0} XP (incluye las letras)`;
});
await prueba('P5', 'Las prácticas cortas o flojas no cuentan; un reto del pase fallido dice qué faltó', async () => {
  await sesion({ seccion: 'practica', modo: 'texto', titulo: 'x' }, 60, 99, 25);
  await sesion({ seccion: 'practica', modo: 'texto', titulo: 'x' }, 8, 99, 40);
  ok(await page.evaluate(() => MECA.pase.hechosSemana()) === 1, 'contó');
  await sesion({ seccion: 'practica', modo: 'pase', titulo: 'x' }, 9, 85, 30);
  const u = await page.evaluate(() => MECA.pase.ultimo);
  ok(u && !u.ok && u.faltas.length === 2, JSON.stringify(u));
  return u.faltas.join(' | ');
});
await prueba('P6', 'Reto 5 de la semana = 5 en total en Fácil: se desbloquea la Insignia de hoja', async () => {
  for (let i = 0; i < 4; i++) await sesion({ seccion: 'practica', modo: 'pase', titulo: 'x' }, 60, 99, 31);
  const d = await page.evaluate(() => ({ h: MECA.pase.hechosSemana(), hoja: MECA.avatar.estado().libres.has('cuello:hoja'), brote: MECA.avatar.estado().libres.has('gorros:brote') }));
  ok(d.h === 5 && d.hoja && !d.brote, JSON.stringify(d));
  await ir('#/objetivos', '.ps-linea'); await ir('#/pase', '.ps-camino'); await page.waitForTimeout(500); await sinPremio(); await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/pase-pc-claro.png' });
});
await prueba('P7', 'Lunes siguiente: lo no superado se pierde, los premios y el total se quedan y vuelve el aviso', async () => {
  await dias(7);
  await ir('#/objetivos', '.ps-linea');
  await page.waitForSelector('dialog.ps-dlg[open]', { timeout: 4000 });
  const d = await dlg();
  ok(/La semana pasada: 5 de 10 retos/.test(d.txt), d.txt.slice(0, 200));
  const e = await page.evaluate(() => ({ h: MECA.pase.hechosSemana(), t: MECA.pase.pasos('facil'), hoja: MECA.avatar.estado().libres.has('cuello:hoja'), hist: MECA.pase.leer().historial.length, p: MECA.pase.juega() }));
  ok(e.h === 0 && e.t === 5 && e.hoja && e.hist === 1 && e.p === null, JSON.stringify(e));
  await page.click('dialog.ps-dlg .ps-no'); await page.waitForTimeout(300);
  ok(!(await dlg()) && await page.evaluate(() => MECA.pase.leer().pista === 'no'), 'no');
  /* con «no», las prácticas no cuentan */
  await sesion({ seccion: 'practica', modo: 'texto', titulo: 'x' }, 80, 99, 70);
  ok(await page.evaluate(() => MECA.pase.hechosSemana()) === 0, 'contó sin jugar');
});
await prueba('P8', 'Tras decir que no, #/pase deja apuntarse (y entonces también queda fija)', async () => {
  await ir('#/pase', '.ps-meapunto');
  await page.click('.ps-meapunto');
  ok(!(await page.$('.ps-elige-caja .ps-no')), 'vuelve a ofrecer «no»');
  await page.click('.ps-op[data-p=medio]'); await page.click('.ps-elige-caja .ps-ok');
  await page.waitForSelector('.ps-camino');
  const d = await page.evaluate(() => ({ p: MECA.pase.juega(), c: MECA.pase.elegir('facil'), base: MECA.pase.pasos('medio') }));
  ok(d.p === 'medio' && !d.c && d.base === 0, JSON.stringify(d));
});
await prueba('P9', 'Jugar el reto 1 de Medio de verdad: 45 s escribiendo, «¡Reto superado!» y pasa al 2', async () => {
  await page.click('.ps-ir .btn');
  await page.waitForSelector('#psEsc .txt');
  const t = await page.evaluate(() => document.querySelector('#psEsc .txt').textContent);
  for (const c of t) { if (await page.$('.resz .res')) break; await page.keyboard.type(c); await page.waitForTimeout(110); }
  await page.waitForSelector('.resz .res', { timeout: 60000 });
  const d = await page.evaluate(() => ({ txt: document.querySelector('.resz').textContent, h: MECA.pase.hechosSemana() }));
  await page.screenshot({ path: '/tmp/pase-res.png' });
  ok(d.h === 1 && /Reto 1 superado/.test(d.txt), d.txt.slice(0, 160));
  await page.click('[data-a=sig]'); await page.waitForSelector('.ps-titulo');
  const tt = await page.textContent('.ps-titulo'); ok(/Reto 2 de 10/.test(tt), tt);
});
await prueba('P10', 'Completar los 10 retos da XP extra y «¡Semana completada!»', async () => {
  const xp0 = await page.evaluate(() => MECA.pase.xpGanada());
  for (let i = 0; i < 9; i++) await sesion({ seccion: 'practica', modo: 'pase', titulo: 'x' }, 70, 99, 46);
  const d = await page.evaluate(() => ({ h: MECA.pase.hechosSemana(), xp: MECA.pase.xpGanada(), gafas: MECA.avatar.estado().libres.has('gafas:deportivas') }));
  ok(d.h === 10 && d.xp - xp0 === 9 * 35 + 3 * 35 && d.gafas, JSON.stringify(d));
  await ir('#/inicio', '#app section'); await ir('#/pase', '.ps-actual.fin');
  return `+${d.xp - xp0} XP`;
});
await prueba('P11', 'Objetivos enseña la línea del pase; capturas PC oscuro y móvil claro/oscuro sin desbordar', async () => {
  await ir('#/objetivos', '.ps-linea');
  await tema('oscuro'); await ir('#/pase', '.ps-camino'); await sinPremio(); await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/pase-pc-oscuro.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await tema('claro'); await ir('#/inicio', '#app section'); await ir('#/pase', '.ps-camino'); await sinPremio(); await page.waitForTimeout(400);
  const d = await page.evaluate(() => ({ ancho: document.documentElement.scrollWidth, cols: getComputedStyle(document.querySelector('.ps-camino')).gridTemplateColumns.split(' ').length }));
  await page.screenshot({ path: '/tmp/pase-movil-claro.png', fullPage: true });
  ok(d.ancho <= 390 && d.cols === 5, JSON.stringify(d));
  /* otra semana: el aviso en el móvil, oscuro */
  await dias(14); await tema('oscuro'); await ir('#/objetivos', '.ps-linea');
  await page.waitForSelector('dialog.ps-dlg[open]', { timeout: 4000 });
  const w = await page.evaluate(() => { const r = document.querySelector('dialog.ps-dlg').getBoundingClientRect(); return { w: r.width, ancho: document.documentElement.scrollWidth, txt: document.querySelector('dialog.ps-dlg').textContent }; });
  await page.screenshot({ path: '/tmp/pase-aviso-movil-oscuro.png' });
  ok(w.w <= 390 && w.ancho <= 390 && /La semana pasada: 10 de 10/.test(w.txt), JSON.stringify({ w: w.w, a: w.ancho }));
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.screenshot({ path: '/tmp/pase-aviso-pc-oscuro.png' });
});
await prueba('P12', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} pruebas superadas`);
process.exit(mal ? 1 : 0);
