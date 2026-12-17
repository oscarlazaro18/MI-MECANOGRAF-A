/* Pruebas del 17/12/2026: selector Sesión / Día / Semana / Mes en Evolución › Gráficas y datos.
   Uso: NODE_PATH=$(npm root -g) node pruebas/tramos.mjs  (servidor local en el puerto 8784; CAPTURAS=carpeta para guardar capturas) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8784/index.html';
const CAPS = process.env.CAPTURAS || '';
const srv = spawn('python3', ['-m', 'http.server', '8784', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
async function abrir(vp, tema, movil) {
  const ctx = await nav.newContext(movil ? { viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: vp, deviceScaleFactor: CAPS ? 2 : 1 });
  const page = await ctx.newPage(); const errores = []; page.on('pageerror', e => errores.push(e.message));
  await page.goto(URL); await page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.evolucion);
  await page.evaluate(tema => {
    localStorage.clear(); MECA.alm.crear('Prueba'); MECA.alm.set('alta', { saltado: true });
    const U = MECA.util, l = [];
    /* 70 días con 0-3 sesiones; la velocidad sube de 20 a ~45 ppm; un examen cada semana */
    for (let d = 70; d >= 0; d--) {
      const n = d === 0 ? 3 : d % 5 === 2 ? 0 : 1 + (d % 3);
      for (let j = 0; j < n; j++) {
        const t = Date.now() - d * 864e5 - j * 36e5, dia = U.dia(new Date(t)), ex = d % 7 === 0 && j === 0;
        const ppm = Math.round(20 + (70 - d) * .35 + (j * 2) - (d % 4));
        l.push({ id: U.uid(), t, dia, seccion: ex ? 'examen' : 'practica', modo: 'texto', chars: ppm * 5, s: ex ? 180 : 60, ppm, bruto: ppm + 1, prec: 90 + ((70 - d) % 9), err: 3, ks: ppm * 5 });
      }
    }
    l.sort((a, b) => a.t - b.t); MECA.alm.guardarSesiones(l);
    if (tema) { localStorage.setItem('meca2.tema', JSON.stringify(tema)); const S = MECA.alm.ajustes(); S.tema = tema; MECA.alm.guardarAjustes(S); }
  }, tema);
  await page.reload(); await page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.evolucion);
  await page.evaluate(() => { location.hash = '#/x'; location.hash = '#/evolucion/graficas'; });
  await page.waitForSelector('.tramo button'); await page.waitForTimeout(400);
  return { page, ctx, errores };
}
const puntos = page => page.evaluate(() => [...document.querySelectorAll('#gV circle.hit title')].map(t => t.textContent));
const pulsar = async (page, k) => { await page.click(`.tramo [data-tramo="${k}"]`); await page.waitForTimeout(200); };

const { page, ctx, errores } = await abrir({ width: 1366, height: 768 }, 'claro');
await prueba('T1', 'Por defecto «Sesión», como antes', async () => {
  const on = await page.$eval('.tramo [aria-pressed=true]', b => b.dataset.tramo); ok(on === 'sesion', on);
  const p = await puntos(page); ok(p.length >= 70 && p.length <= 80, 'puntos ' + p.length); ok(!/media de/.test(p[0]), p[0]);
  return p.length + ' puntos';
});
await prueba('T2', '«Día»: las sesiones de hoy, por horas', async () => {
  await pulsar(page, 'dia'); const p = await puntos(page);
  const nav = await page.$eval('.tn-txt', e => e.textContent); ok(/^Hoy/.test(nav), nav);
  ok(await page.$eval('.tn-sig', b => b.disabled), '› debería estar desactivado');
  ok(p.length === 3, 'puntos ' + p.length); ok(p.every(t => /^\d+:\d\d · /.test(t)), p[0]);
  return p.join(' | ');
});
await prueba('T3', '«Día» ‹: ayer y un día sin práctica', async () => {
  await page.click('.tn-ant'); await page.waitForTimeout(150);
  const nav = await page.$eval('.tn-txt', e => e.textContent); ok(/^Ayer/.test(nav), nav);
  ok((await puntos(page)).length === 2, 'ayer debería tener 2 sesiones');
  await page.click('.tn-ant'); await page.waitForTimeout(150);   /* d=2: sin práctica */
  const txt = await page.$eval('#gV', e => e.textContent); ok(/no practicaste/i.test(txt), txt);
  return nav;
});
await prueba('T4', '«Semana»: lunes a domingo, un punto por día; ‹ va a la semana pasada', async () => {
  await pulsar(page, 'semana');
  const ejes = await page.$$eval('#gV text', ts => ts.map(t => t.textContent)); ok(['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].every(d => ejes.includes(d)), ejes.join(','));
  const p = await puntos(page); const pr = p.filter(t => !/Examen/.test(t));
  const hoyDow = (new Date().getDay() + 6) % 7; ok(pr.length >= 1 && pr.length <= hoyDow + 1, 'puntos ' + pr.length);
  ok(/media de \d+ sesi/.test(p[0]), p[0]);
  await page.click('.tn-ant'); await page.waitForTimeout(150);
  const nav = await page.$eval('.tn-txt', e => e.textContent); ok(/semana pasada/.test(nav), nav);
  const p2 = await puntos(page); ok(p2.length >= 5, 'semana pasada ' + p2.length);
  return nav + ' · ' + p2.length + ' puntos';
});
await prueba('T4b', '«Mes»: todos los días del mes en el eje; mes anterior con ~25 días', async () => {
  await pulsar(page, 'mes');
  const nav = await page.$eval('.tn-txt', e => e.textContent); ok(/^Este mes/.test(nav), nav);
  const ejes = await page.$$eval('#gV text', ts => ts.map(t => t.textContent)); ok(ejes.includes('1') && ejes.includes(String(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate())), ejes.join(','));
  if (CAPS) await page.screenshot({ path: CAPS + '/pc-claro-mes.png', clip: await page.$eval('.tramo', e => ({ x: 0, y: e.getBoundingClientRect().top + scrollY - 20, width: 1366, height: 560 })) });
  await page.click('.tn-ant'); await page.waitForTimeout(150);
  const p = (await puntos(page)).filter(t => /Práctica|práctica|sesi/.test(t)); ok(p.length >= 20, 'mes anterior ' + p.length);
  return nav;
});
await prueba('T5', 'La precisión también se agrupa y el tope sigue en 100 %', async () => {
  const p = await page.$$eval('#gA circle.hit title', ts => ts.map(t => t.textContent)); ok(p.length >= 20 && p.every(t => /%/.test(t)), p.length);
  const top = await page.$$eval('#gA text', ts => ts.map(t => t.textContent)); ok(top.includes('100%'), top.join(','));
});
await prueba('T6', 'La elección se recuerda al volver', async () => {
  await pulsar(page, 'semana');
  await page.evaluate(() => { location.hash = '#/inicio'; }); await page.waitForTimeout(300);
  await page.evaluate(() => { location.hash = '#/evolucion/graficas'; }); await page.waitForSelector('.tramo button'); await page.waitForTimeout(300);
  const on = await page.$eval('.tramo [aria-pressed=true]', b => b.dataset.tramo); ok(on === 'semana', on);
  if (CAPS) await page.screenshot({ path: CAPS + '/pc-claro-semana.png', clip: await page.$eval('.tramo', e => ({ x: 0, y: e.getBoundingClientRect().top + scrollY - 20, width: 1366, height: 560 })) });
});
await prueba('T7', 'Sin errores de JavaScript (PC claro)', async () => ok(!errores.length, errores.join(' | ')));
await ctx.close();

const o = await abrir({ width: 1366, height: 768 }, 'oscuro');
await prueba('T8', 'Modo oscuro: botón activo con contraste', async () => {
  ok(await o.page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'no está en oscuro');
  await pulsar(o.page, 'semana');
  const c = await o.page.$eval('.tramo [aria-pressed=true]', b => getComputedStyle(b).color + ' / ' + getComputedStyle(b).backgroundColor);
  if (CAPS) await o.page.screenshot({ path: CAPS + '/pc-oscuro-semana.png', clip: await o.page.$eval('.tramo', e => ({ x: 0, y: e.getBoundingClientRect().top + scrollY - 20, width: 1366, height: 560 })) });
  ok(!o.errores.length, o.errores.join(' | ')); return c;
});
await o.ctx.close();

for (const tema of ['claro', 'oscuro']) {
  const m = await abrir({ width: 390, height: 844 }, tema, true);
  await prueba('T9-' + tema, `Móvil ${tema}: los 4 botones caben en una fila y la gráfica se dibuja`, async () => {
    await pulsar(m.page, 'dia');
    const tops = await m.page.$$eval('.tramo > button', bs => bs.map(b => Math.round(b.getBoundingClientRect().top)));
    ok(new Set(tops).size === 1, tops.join(','));
    const ancho = await m.page.evaluate(() => document.documentElement.scrollWidth); ok(ancho <= 390, 'scroll horizontal ' + ancho);
    ok((await puntos(m.page)).length === 3, 'sin puntos');
    const nav = await m.page.$eval('.tramo-nav', e => { const r = e.getBoundingClientRect(); return r.right; }); ok(nav <= 390, 'flechas fuera ' + nav);
    if (CAPS) { await m.page.$eval('.tramo', e => e.scrollIntoView()); await m.page.evaluate(() => scrollBy(0, -20)); await m.page.screenshot({ path: `${CAPS}/movil-${tema}-dia.png` }); }
    ok(!m.errores.length, m.errores.join(' | '));
  });
  await m.ctx.close();
}

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} correctas`);
process.exit(mal ? 1 : 0);
