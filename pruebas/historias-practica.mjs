/* Pruebas del 18/12/2026: «Crea historias» pasa a ser una pestaña de Práctica (10 pestañas en el menú).
   Uso: NODE_PATH=$(npm root -g) node pruebas/historias-practica.mjs  (servidor local en el puerto 8788) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8788/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8788', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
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
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.practica && MECA.vistas.historias && MECA.alm);
await page.goto(URL); await listo();
await page.evaluate(() => { localStorage.clear(); MECA.alm.crear('Prueba', { gustos: ['perros'] }); MECA.alm.set('alta', { saltado: true }); });
await page.reload(); await listo();
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = '#/x'; location.hash = h; }, h); if (sel) await page.waitForSelector(sel, { timeout: 5000 }); else await page.waitForTimeout(200); };
const hash = () => page.evaluate(() => location.hash);

await prueba('HP1', 'El menú tiene 10 pestañas con el Pase (Examen también va en Práctica desde el 19/12) y ya no sale «Crea historias»', async () => {
  await ir('#/inicio', '.inicio');
  const t = await page.$$eval('#navLinks > li > a', as => as.map(a => a.textContent.trim()));
  ok(t.length === 10 && !t.includes('Crea historias'), JSON.stringify(t));
});
await prueba('HP2', 'Práctica tiene la pestaña «✨ Crea historias» y lleva a la lista de historias', async () => {
  await ir('#/practica', '.carpetas');
  const tabs = await page.$$eval('.pr-tabs [data-tab]', b => b.map(x => x.textContent.trim()));
  ok(tabs.includes('✨ Crea historias'), JSON.stringify(tabs));
  await page.click('.pr-tabs [data-tab=historias]'); await page.waitForSelector('.historias');
  ok((await hash()) === '#/practica/historias', await hash());
  const r = await page.evaluate(() => ({ sel: document.querySelector('.pr-tabs [aria-selected=true]').dataset.tab, tarj: document.querySelectorAll('a.historia').length, on: document.querySelector('#navLinks [data-r=practica]').classList.contains('on'), que: document.querySelector('.pr-que')?.textContent || '' }));
  ok(r.sel === 'historias' && r.tarj === 10 && r.on && /finales/.test(r.que), JSON.stringify(r));
});
await prueba('HP3', 'Los enlaces viejos #/historias y #/historias/<id> llevan a la pestaña nueva', async () => {
  await ir('#/historias', '.historias'); ok((await hash()) === '#/practica/historias', await hash());
  await ir('#/historias/el-perro-de-la-mudanza', '#hZona'); ok((await hash()) === '#/practica/historias/el-perro-de-la-mudanza', await hash());
  ok(await page.$('a[href="#/practica/historias"]'), 'falta «← Todas las historias»');
});
await prueba('HP4', 'Una historia empezada se recuerda en «Seguimos donde lo dejamos» con el enlace nuevo', async () => {
  const u = await page.evaluate(() => MECA.alm.get('ultima', null));
  ok(u && u.r === 'historias' && u.id === 'el-perro-de-la-mudanza', JSON.stringify(u));
  await page.evaluate(() => { const p = MECA.progreso.get(); p.historias['el-perro-de-la-mudanza'] = { nodo: MECA.datos.historias['el-perro-de-la-mudanza'].inicio, camino: [], finales: [] }; MECA.progreso.guardar(p); });
  await ir('#/inicio', '.inicio');
  const hrefs = await page.$$eval('.inicio a[href*="historias"]', as => as.map(a => a.getAttribute('href')));
  ok(hrefs.length && hrefs.every(h => h.startsWith('#/practica/historias')), JSON.stringify(hrefs));
  ok(hrefs.includes('#/practica/historias/el-perro-de-la-mudanza'), 'no ofrece seguir la historia');
});
await prueba('HP5', 'Inicio sigue teniendo la tarjeta «Crea historias» y abre la pestaña de Práctica', async () => {
  const href = await page.evaluate(() => [...document.querySelectorAll('.acc-grande')].find(a => /Crea historias/.test(a.textContent))?.getAttribute('href'));
  ok(href === '#/practica/historias', href);
});
await prueba('HP6', 'Desde Crea historias se puede volver a las otras pestañas de Práctica', async () => {
  await ir('#/practica/historias', '.historias'); await page.click('.pr-tabs [data-tab=citas]');
  await page.waitForFunction(() => location.hash === '#/practica/citas');
});
await prueba('HP7', 'No hay errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} pruebas superadas`);
process.exit(mal ? 1 : 0);
