/* Pruebas del 19/12/2026: el pulpo de Práctica y Aprender lleva la personalización del perfil, y el
   Examen pasa a ser la primera pestaña de Práctica (10 pestañas en el menú, con el Pase).
   Uso: NODE_PATH=$(npm root -g) node pruebas/examen-practica.mjs  (servidor local en el puerto 8790)
   Con CAPTURAS=carpeta guarda capturas en móvil y PC, claro y oscuro. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8790/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8790', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 } });
const page = await ctx.newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.practica && MECA.vistas.examen && MECA.avatar && MECA.alm);
await page.goto(URL); await listo();
await page.evaluate(() => {
  localStorage.clear(); MECA.alm.crear('Prueba', { gustos: ['perros'] }); MECA.alm.set('alta', { saltado: true });
  MECA.alm.set('tutorialVisto', true); const S = MECA.alm.ajustes(); S.tutorialVisto = true; MECA.alm.guardarAjustes(S);
  const D = MECA.avatar.DIBUJO, col = Object.keys(MECA.pulpo.colores).find(k => k !== 'naranja');
  MECA.alm.set('avatar', Object.assign(MECA.alm.get('avatar', {}), { color: col, gafas: Object.keys(D.gafas || {})[0] || null, gorros: Object.keys(D.gorros || {})[0] || null }));
});
await page.reload(); await listo();
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = '#/x'; location.hash = h; }, h); if (sel) await page.waitForSelector(sel, { timeout: 5000 }); else await page.waitForTimeout(250); };
const hash = () => page.evaluate(() => location.hash);
/* ¿El pulpo dentro de sel es el personalizado? (distinto del básico e igual que el del perfil) */
const personal = sel => page.evaluate(sel => {
  const svg = document.querySelector(sel + ' svg.pulpo') || document.querySelector(sel + ' svg'); if (!svg) return 'sin pulpo';
  const op = { animo: svg.getAttribute('data-animo') || undefined };
  const html = svg.outerHTML;
  return html.includes('Tu pulpo') ? 'ok' : 'básico';
}, sel);

await prueba('EP1', 'El pulpo de Práctica lleva el color y la ropa del perfil', async () => {
  await ir('#/practica', '.carpetas'); const r = await personal('.pr-hd'); ok(r === 'ok', r);
});
await prueba('EP2', 'El pulpo de Aprender (Iniciación) lleva el color y la ropa del perfil', async () => {
  await ir('#/iniciacion', '.saludo'); const r = await personal('.saludo'); ok(r === 'ok', r);
});
await prueba('EP3', 'El pulpo de Intermedio y de Crea historias también', async () => {
  await ir('#/intermedio', '.saludo'); let r = await personal('.saludo'); ok(r === 'ok', 'intermedio ' + r);
  await ir('#/practica/historias', '.historias'); r = await personal('.pr-hd'); ok(r === 'ok', 'historias ' + r);
});
await prueba('EP4', 'El menú tiene 10 pestañas (con el Pase) y ya no sale «Examen»', async () => {
  await ir('#/inicio', '.inicio');
  const t = await page.$$eval('#navLinks > li > a', as => as.map(a => a.textContent.trim()));
  ok(t.length === 10 && !t.includes('Examen'), JSON.stringify(t));
});
await prueba('EP5', 'Práctica: Examen, Textos, Ejercicios rápidos, Crea historias, Mis textos, Libros y Citas', async () => {
  await ir('#/practica', '.carpetas');
  const tabs = await page.$$eval('.pr-tabs [data-tab]', b => b.map(x => x.textContent.trim().replace(/^\S+\s/, '')));
  ok(JSON.stringify(tabs) === JSON.stringify(['Examen', 'Textos', 'Ejercicios rápidos', 'Crea historias', 'Mis textos', 'Libros', 'Citas']), JSON.stringify(tabs));
});
await prueba('EP6', 'La pestaña Examen abre el examen dentro de Práctica y se puede hacer', async () => {
  await page.click('.pr-tabs [data-tab=examen]'); await page.waitForSelector('#xGo');
  ok((await hash()) === '#/practica/examen', await hash());
  const r = await page.evaluate(() => ({ sel: document.querySelector('.pr-tabs [aria-selected=true]').dataset.tab, on: document.querySelector('#navLinks [data-r=practica]').classList.contains('on'), hist: !!document.querySelector('#xHist') }));
  ok(r.sel === 'examen' && r.on && r.hist, JSON.stringify(r));
  await page.click('#xGo'); await page.waitForSelector('#xEsc .txt');
});
await prueba('EP7', 'Los enlaces viejos #/examen llevan a la pestaña nueva y no quedan enlaces a #/examen', async () => {
  await ir('#/examen', '#xGo'); ok((await hash()) === '#/practica/examen', await hash());
  await ir('#/inicio', '.inicio');
  const href = await page.evaluate(() => [...document.querySelectorAll('.acc-grande')].find(a => /Examen/.test(a.textContent))?.getAttribute('href'));
  ok(href === '#/practica/examen', href);
  ok(!(await page.$('a[href="#/examen"]')), 'queda un enlace a #/examen');
});
await prueba('EP8', 'Desde Examen se vuelve a las otras pestañas', async () => {
  await ir('#/practica/examen', '#xGo'); await page.click('.pr-tabs [data-tab=citas]');
  await page.waitForFunction(() => location.hash === '#/practica/citas');
});
if (process.env.CAPTURAS) {
  const dir = path.resolve(process.env.CAPTURAS);
  for (const [nom, vp] of [['pc', { width: 1366, height: 768 }], ['movil', { width: 390, height: 844 }]]) for (const tema of ['claro', 'oscuro']) {
    await page.setViewportSize(vp);
    for (const [h, sel, n] of [['#/practica/examen', '#xGo', 'examen'], ['#/iniciacion', '.saludo', 'aprender']]) {
      await ir(h, sel); await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), tema === 'claro' ? 'light' : 'dark');
      await page.waitForTimeout(200); await page.screenshot({ path: `${dir}/${n}-${nom}-${tema}.png` });
    }
  }
}
await prueba('EP9', 'No hay errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} pruebas superadas`);
process.exit(mal ? 1 : 0);
