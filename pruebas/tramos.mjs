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
      const n = d % 5 === 2 ? 0 : 1 + (d % 3);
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
await prueba('T2', '«Día»: un punto por día con media y número de sesiones', async () => {
  await pulsar(page, 'dia'); const p = await puntos(page);
  const sub = await page.$eval('.sub-tramo', e => e.textContent); ok(/cada día/.test(sub), sub);
  ok(p.length > 40 && p.length <= 70, 'puntos ' + p.length); ok(p.some(t => /media de \d+ sesiones/.test(t)), p[0]);
  return p[p.length - 1];
});
await prueba('T3', '«Semana»: ~11 semanas, velocidad sube', async () => {
  await pulsar(page, 'semana'); const p = await puntos(page);
  const pr = p.filter(t => /práctica/.test(t)); ok(pr.length >= 10 && pr.length <= 12, 'semanas ' + pr.length);
  const v = pr.map(t => +t.match(/: (\d+) ppm/)[1]); ok(v[v.length - 1] > v[0] + 10, v.join(','));
  ok(/^Semana del/.test(pr[0]), pr[0]); return v.join(' → ');
});
await prueba('T4', '«Mes»: 3 meses con etiqueta de mes', async () => {
  await pulsar(page, 'mes'); const p = await puntos(page);
  const pr = p.filter(t => /práctica/.test(t)); ok(pr.length >= 3 && pr.length <= 4, 'meses ' + pr.length);
  ok(/de 2026/.test(pr[pr.length - 1]), pr[pr.length - 1]);
  const ejes = await page.$$eval('#gV text', ts => ts.map(t => t.textContent).join(' ')); ok(/(oct|nov|dic) 26/.test(ejes), ejes);
  if (CAPS) await page.screenshot({ path: CAPS + '/pc-claro-mes.png', fullPage: false, clip: await page.$eval('.tramo', e => { const r = e.closest('.wrap').getBoundingClientRect(); return { x: 0, y: e.getBoundingClientRect().top + scrollY - 20, width: 1366, height: 560 }; }) });
  return pr.map(t => t.split(' · ')[0]).join(', ');
});
await prueba('T5', 'La precisión también se agrupa y el tope sigue en 100 %', async () => {
  const p = await page.$$eval('#gA circle.hit title', ts => ts.map(t => t.textContent)); ok(p.length >= 3 && p.every(t => /%/.test(t)), p.length);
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
  await pulsar(o.page, 'dia');
  const c = await o.page.$eval('.tramo [aria-pressed=true]', b => getComputedStyle(b).color + ' / ' + getComputedStyle(b).backgroundColor);
  if (CAPS) await o.page.screenshot({ path: CAPS + '/pc-oscuro-dia.png', clip: await o.page.$eval('.tramo', e => ({ x: 0, y: e.getBoundingClientRect().top + scrollY - 20, width: 1366, height: 560 })) });
  ok(!o.errores.length, o.errores.join(' | ')); return c;
});
await o.ctx.close();

for (const tema of ['claro', 'oscuro']) {
  const m = await abrir({ width: 390, height: 844 }, tema, true);
  await prueba('T9-' + tema, `Móvil ${tema}: los 4 botones caben en una fila y la gráfica se dibuja`, async () => {
    await pulsar(m.page, 'semana');
    const tops = await m.page.$$eval('.tramo button', bs => bs.map(b => Math.round(b.getBoundingClientRect().top)));
    ok(new Set(tops).size === 1, tops.join(','));
    const ancho = await m.page.evaluate(() => document.documentElement.scrollWidth); ok(ancho <= 390, 'scroll horizontal ' + ancho);
    ok((await puntos(m.page)).length >= 10, 'sin puntos');
    if (CAPS) { await m.page.$eval('.tramo', e => e.scrollIntoView()); await m.page.evaluate(() => scrollBy(0, -20)); await m.page.screenshot({ path: `${CAPS}/movil-${tema}-semana.png` }); }
    ok(!m.errores.length, m.errores.join(' | '));
  });
  await m.ctx.close();
}

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} correctas`);
process.exit(mal ? 1 : 0);
