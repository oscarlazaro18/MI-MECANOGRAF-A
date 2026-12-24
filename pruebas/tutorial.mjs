/* Pruebas del mini tutorial (18/12/2026, js/tutorial.js; PLAN.md §32).
   Uso: NODE_PATH=$(npm root -g) node pruebas/tutorial.mjs  (servidor local en el puerto 8787)
   Con CAPTURAS=/carpeta guarda capturas en PC y móvil, claro y oscuro. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8787/index.html';
const CAPS = process.env.CAPTURAS || '';
const srv = spawn('python3', ['-m', 'http.server', '8787', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const errores = [];
async function pagina(w, h, tema = 'light') {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: CAPS ? 2 : 1, colorScheme: tema });
  const page = await ctx.newPage(); page.on('pageerror', e => errores.push(e.message)); return page;
}
const listo = p => p.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.tutorial);
/* alta: {metas:true} = recién terminado; null = perfil antiguo; {saltado:true} = se saltó las pruebas (antes del 16/12) */
async function preparar(page, alta, ruta = '#/inicio') {
  await page.goto(URL); await listo(page);
  await page.evaluate(a => { localStorage.clear(); MECA.alm.crear('Lucía'); if (a) MECA.alm.set('alta', a); }, alta);
  await page.reload(); await listo(page);
  await page.evaluate(h => { location.hash = '#/x'; location.hash = h; }, ruta);
  await page.waitForTimeout(1200);
}
const abierto = p => p.evaluate(() => !!document.getElementById('tutorial'));
const titulo = p => p.evaluate(() => document.getElementById('tutTit').textContent);

const page = await pagina(1366, 768);
await prueba('T1', 'Perfil recién dado de alta: sale solo al llegar a Inicio', async () => {
  await preparar(page, { pruebas: 2, metas: true });
  ok(await abierto(page), 'no se abrió');
  return await titulo(page);
});
await prueba('T2', '4 pasos con Siguiente/Atrás, puntos y pestañas iluminadas en el menú', async () => {
  const vistos = [];
  for (let i = 0; i < 4; i++) {
    vistos.push(await titulo(page));
    const luz = await page.evaluate(() => [...document.querySelectorAll('#navLinks a.tut-luz')].map(a => a.dataset.r));
    ok(luz.length >= 1, 'sin pestañas iluminadas en el paso ' + (i + 1));
    if (CAPS && (i === 0 || i === 3)) await page.waitForTimeout(500), await page.screenshot({ path: `${CAPS}/pc-claro-paso${i + 1}.png` });
    if (i < 3) await page.click('[data-t=sig]');
  }
  ok(await page.isVisible('[data-t=atras]'), 'sin Atrás');
  await page.click('[data-t=atras]'); ok((await titulo(page)) === vistos[2], 'Atrás no vuelve');
  await page.keyboard.press('ArrowRight'); ok((await titulo(page)) === vistos[3], 'flecha no avanza');
  ok((await page.textContent('[data-t=sig]')).includes('A teclear'), 'el último botón no dice ¡A teclear!');
  return vistos.join(' | ');
});
await prueba('T3', 'El último botón lo cierra, lo apunta y no vuelve a salir al recargar', async () => {
  await page.click('[data-t=sig]'); await page.waitForTimeout(100);
  ok(!(await abierto(page)), 'sigue abierto');
  ok(await page.evaluate(() => !!MECA.alm.ajustes().tutorialVisto), 'no se apuntó');
  ok(await page.evaluate(() => !document.querySelector('.tut-luz') && !document.body.classList.contains('con-tutorial')), 'quedan restos');
  await page.reload(); await listo(page); await page.evaluate(() => { location.hash = '#/inicio'; }); await page.waitForTimeout(1200);
  ok(!(await abierto(page)), 'volvió a salir');
});
await prueba('T4', 'Se puede volver a ver desde Perfil y ajustes (botón y #/perfil/tutorial)', async () => {
  await page.evaluate(() => { location.hash = '#/perfil'; }); await page.waitForSelector('#verTut');
  await page.click('#verTut'); await page.waitForTimeout(100); ok(await abierto(page), 'el botón no lo abre');
  await page.keyboard.press('Escape'); await page.waitForTimeout(100); ok(!(await abierto(page)), 'Escape no lo cierra');
  await page.evaluate(() => { location.hash = '#/inicio'; location.hash = '#/perfil/tutorial'; }); await page.waitForTimeout(400);
  ok(await abierto(page), '#/perfil/tutorial no lo abre');
  await page.click('.tut-x'); await page.waitForTimeout(100); ok(!(await abierto(page)), 'la ✕ no lo cierra');
});
await prueba('T5', '«Saltar el tutorial» lo cierra y lo apunta; principiante lo ve en Aprender', async () => {
  await preparar(page, { pruebas: 2, metas: true, principiante: true }, '#/iniciacion');
  ok(await abierto(page), 'no salió en Iniciación');
  await page.click('[data-t=saltar]'); await page.waitForTimeout(100);
  ok(!(await abierto(page)) && await page.evaluate(() => !!MECA.alm.ajustes().tutorialVisto), 'Saltar no funciona');
});
await prueba('T6', 'No sale a perfiles antiguos, a quien se saltó las pruebas ni a mitad de las pruebas', async () => {
  await preparar(page, null); ok(!(await abierto(page)), 'salió a un perfil antiguo');
  await preparar(page, { saltado: true }); ok(!(await abierto(page)), 'salió a uno con saltado');
  await preparar(page, { pruebas: 1, metas: false }, '#/prueba'); ok(!(await abierto(page)), 'salió durante el alta');
});
await prueba('T7', 'Mientras está abierto, las teclas no llegan a la página y el menú no se pulsa', async () => {
  await preparar(page, { pruebas: 2, metas: true }, '#/practica');
  ok(await abierto(page), 'no se abrió');
  await page.keyboard.press('Tab'); const foco = await page.evaluate(() => !!document.activeElement.closest('#tutorial'));
  ok(foco, 'el foco se escapa del tutorial');
  const pe = await page.evaluate(() => getComputedStyle(document.querySelector('#navLinks a')).pointerEvents);
  ok(pe === 'none', 'el menú se puede pulsar');
  await page.keyboard.press('Escape');
});
await prueba('T8', 'Si existe la pestaña Pase, la 4.ª tarjeta la menciona', async () => {
  /* desde el 18/12 el Pase está publicado: «sin» quita un momento su enlace del menú; «con» lo pone si falta */
  const sin = await page.evaluate(() => {
    const a = document.querySelector('#navLinks [data-r="pase"]'), li = a && a.closest('li'), padre = li && li.parentNode, sig = li && li.nextSibling;
    if (li) li.remove(); const r = MECA.tutorial.pasos()[3].txt.includes('Pase'); if (li) padre.insertBefore(li, sig); return r;
  });
  const con = await page.evaluate(() => {
    let li = null; if (!document.querySelector('#navLinks [data-r="pase"]')) { li = document.createElement('li'); li.innerHTML = '<a href="#/pase" data-r="pase">🏁 Pase</a>'; document.getElementById('navLinks').appendChild(li); }
    const habia = !!MECA.pase; if (!habia) MECA.pase = {}; const r = MECA.tutorial.pasos()[3]; if (li) li.remove(); if (!habia) delete MECA.pase; return r.txt.includes('Pase') && r.tabs.some(t => t[0] === 'pase');
  });
  ok(!sin && con, `sin pase: ${sin}, con pase: ${con}`);
});
await page.context().close();

if (CAPS) {
  for (const [nom, w, h, tema] of [['pc-oscuro', 1366, 768, 'dark'], ['movil-claro', 390, 844, 'light'], ['movil-oscuro', 390, 844, 'dark']]) {
    const p = await pagina(w, h, tema);
    await preparar(p, { pruebas: 2, metas: true });
    await p.screenshot({ path: `${CAPS}/${nom}-paso1.png` });
    for (let i = 0; i < 3; i++) await p.click('[data-t=sig]');
    await p.waitForTimeout(500); await p.screenshot({ path: `${CAPS}/${nom}-paso4.png` });
    await p.context().close();
  }
}
await prueba('T9', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' / ')); });
await nav.close(); srv.kill();
const bien = resultados.filter(r => r[1]).length;
console.log(`\n${bien}/${resultados.length} pruebas superadas`);
process.exit(bien === resultados.length ? 0 : 1);
