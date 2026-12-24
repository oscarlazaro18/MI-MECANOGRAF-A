/* Pruebas del 19/12/2026: TODAS las gráficas de Evolución › Gráficas y datos siguen el tramo Sesión / Día / Semana / Mes.
   Uso: NODE_PATH=$(npm root -g) node pruebas/tramos-todas.mjs  (servidor local en el puerto 8791; CAPTURAS=carpeta para guardar capturas) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8791/index.html';
const CAPS = process.env.CAPTURAS || '';
const srv = spawn('python3', ['-m', 'http.server', '8791', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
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
    const U = MECA.util, l = [], D = {};
    /* 70 días con 0-3 sesiones; la velocidad sube de 20 a ~45 ppm; un examen cada semana */
    for (let d = 70; d >= 0; d--) {
      const n = d === 0 ? 3 : d % 5 === 2 ? 0 : 1 + (d % 3);
      for (let j = 0; j < n; j++) {
        const t = Date.now() - d * 864e5 - j * 36e5, dia = U.dia(new Date(t)), ex = d % 7 === 0 && j === 0;
        const ppm = Math.round(20 + (70 - d) * .35 + (j * 2) - (d % 4));
        l.push({ id: U.uid(), t, dia, seccion: ex ? 'examen' : 'practica', modo: 'texto', chars: ppm * 5, s: ex ? 180 : 60, ppm, bruto: ppm + 1, prec: 90 + ((70 - d) % 9), err: 3, ks: ppm * 5, longitud: j === 1 ? 'largo' : 'corto', fl: [[30, 1 + (d % 3)], [80, 4 + (d % 5)], [120, 3], [50, 2 + (j % 4)]] });
        D[dia] = D[dia] || {}; 'asdfjklñqwertyuiop'.split('').forEach((c, k) => { const a = D[dia][c] || (D[dia][c] = [0, 0]); a[0] += 12; a[1] += (k + d) % 4 === 0 ? 2 : 0; });
      }
    }
    l.sort((a, b) => a.t - b.t); MECA.alm.guardarSesiones(l); MECA.alm.set('teclasDia', D);
    if (tema) { localStorage.setItem('meca2.tema', JSON.stringify(tema)); const S = MECA.alm.ajustes(); S.tema = tema; MECA.alm.guardarAjustes(S); }
  }, tema);
  await page.reload(); await page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.evolucion);
  await page.evaluate(() => { location.hash = '#/x'; location.hash = '#/evolucion/graficas'; });
  await page.waitForSelector('.tramo button'); await page.waitForTimeout(400);
  return { page, ctx, errores };
}

const pulsar = async (page, k) => { await page.click(`.tramo [data-tramo="${k}"]`); await page.waitForTimeout(200); };
const estado = page => page.evaluate(() => ({
  hC: document.querySelector('#hC').textContent, sC: document.querySelector('#sC').textContent, nC: document.querySelector('#nC').textContent,
  barrasC: document.querySelectorAll('#gC path').length, ejeC: [...document.querySelectorAll('#gC text')].map(t => t.textContent),
  sL: document.querySelector('#sL').textContent, titL: [...document.querySelectorAll('#gL path title')].map(t => t.textContent),
  sF: document.querySelector('#sF').textContent, ptsF: [...document.querySelectorAll('#gF circle.hit title')].map(t => t.textContent), txtF: document.querySelector('#gF').textContent,
  sT: document.querySelector('#sT').textContent, cabT: [...document.querySelectorAll('#tT th')].map(t => t.textContent), filasT: document.querySelectorAll('#tT tbody tr').length
}));
const recorte = page => page.$eval('.tramo', e => ({ x: 0, y: e.getBoundingClientRect().top + scrollY - 20, width: innerWidth, height: 1250 }));

const { page, ctx, errores } = await abrir({ width: 1366, height: 768 }, 'claro');
const vistos = {};
await prueba('A1', '«Sesión»: constancia por sesión, filas por sesión, teclas como antes', async () => {
  await pulsar(page, 'sesion'); const e = vistos.sesion = await estado(page);
  ok(e.hC === 'Constancia por sesión', e.hC); ok(e.barrasC >= 25, 'barras ' + e.barrasC);
  ok(/últimas 80/.test(e.sL), e.sL); ok(e.sF === '% de error por sesión', e.sF); ok(e.ptsF.length >= 200, 'puntos filas ' + e.ptsF.length);
  ok(/primeras semanas/.test(e.sT), e.sT); return `${e.barrasC} barras · ${e.ptsF.length} puntos fila`;
});
await prueba('A2', '«Día»: minutos por hora, filas de cada sesión de hoy, teclas frente a 7 días', async () => {
  await pulsar(page, 'dia'); const e = vistos.dia = await estado(page);
  ok(e.hC === 'Constancia del día' && e.sC === 'minutos por hora', e.hC + ' ' + e.sC); ok(e.ejeC.some(t => / h$/.test(t)), e.ejeC.join(','));
  ok(/Hoy: \d+ min en 3 sesiones/.test(e.nC), e.nC); ok(/de hoy/.test(e.sL), e.sL);
  ok(e.ptsF.length === 12, 'puntos filas ' + e.ptsF.length + ' (4 filas × 3 sesiones)'); ok(/7 días anteriores/.test(e.sT), e.sT); ok(e.cabT[1] === '7 días antes', e.cabT.join(','));
  return e.nC;
});
await prueba('A3', '«Semana»: 7 barras lun-dom, filas por día, teclas frente a la semana anterior', async () => {
  await pulsar(page, 'semana'); const e = vistos.semana = await estado(page);
  ok(e.hC === 'Constancia de la semana', e.hC); ok(['lun', 'dom'].every(d => e.ejeC.includes(d)), e.ejeC.join(','));
  ok(/esta semana/.test(e.sL) && e.sF === '% de error de cada día', e.sL + ' | ' + e.sF); ok(/semana anterior/.test(e.sT), e.sT);
  await page.click('.tn-ant'); await page.waitForTimeout(150); const e2 = await estado(page);
  ok(/esa semana/.test(e2.sL), e2.sL); ok(e2.ptsF.length >= 8, 'semana pasada filas ' + e2.ptsF.length); ok(e2.filasT >= 1, 'sin teclas'); ok(e2.nC !== e.nC, 'la nota no cambia');
  return e2.nC + ' · ' + e2.filasT + ' teclas';
});
await prueba('A4', '«Mes»: barra por día del mes y teclas frente al mes anterior', async () => {
  await pulsar(page, 'mes'); const e = vistos.mes = await estado(page);
  ok(e.hC === 'Constancia del mes' && e.sC === 'minutos por día', e.hC); const nd = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  ok(e.titL.length >= 2, 'largos ' + e.titL.length); ok(/mes anterior/.test(e.sT), e.sT); ok(/Este mes/.test(e.nC), e.nC);
  if (CAPS) await page.screenshot({ path: CAPS + '/pc-claro-mes.png', clip: await recorte(page), fullPage: true });
  return e.nC;
});
await prueba('A5', 'Cada tramo cambia lo que muestran las 4 gráficas', async () => {
  const k = ['sesion', 'dia', 'semana', 'mes'];
  for (const c of ['hC', 'sL', 'sF', 'sT']) ok(new Set(k.map(t => vistos[t][c])).size >= 3, c + ' no cambia: ' + k.map(t => vistos[t][c]).join(' / '));
  ok(new Set(k.map(t => vistos[t].barrasC)).size >= 3, 'barras iguales');
});
await prueba('A6', 'Sin datos por fila (sesiones antiguas) sale un aviso, no un error', async () => {
  await page.evaluate(() => { MECA.alm.set('teclasDia', {}); const l = MECA.alm.sesiones(); l.forEach(h => delete h.fl); MECA.alm.guardarSesiones(l); location.hash = '#/inicio'; });
  await page.waitForTimeout(200); await page.evaluate(() => { location.hash = '#/evolucion/graficas'; }); await page.waitForSelector('.tramo button'); await page.waitForTimeout(300);
  const e = await estado(page); ok(/Hacen falta dos días/.test(e.txtF), e.txtF); ok(/se guardan por día/.test(await page.$eval('#tT', x => x.textContent)), 'aviso teclas');
});
await prueba('A7', 'Al practicar se guardan filas por sesión y teclas por día', async () => {
  const r = await page.evaluate(() => { MECA.estad.sumarTeclas({ a: [10, 1], q: [5, 2] }); const fl = MECA.estad.filasDe({ a: [10, 1], q: [5, 2], '1': [3, 0] }); return { d: MECA.alm.get('teclasDia', {})[MECA.util.hoy()], fl }; });
  ok(r.d && r.d.a[0] >= 10 && r.d.q[1] >= 2, JSON.stringify(r.d)); ok(r.fl[2][0] === 10 && r.fl[1][1] === 2 && r.fl[0][0] === 3, JSON.stringify(r.fl));
});
await prueba('A8', 'Sin errores de JavaScript (PC claro)', async () => ok(!errores.length, errores.join(' | ')));
await ctx.close();

const o = await abrir({ width: 1366, height: 768 }, 'oscuro');
await prueba('A9', 'PC oscuro: semana pasada con todo dibujado', async () => {
  await pulsar(o.page, 'semana'); await o.page.click('.tn-ant'); await o.page.waitForTimeout(200);
  const e = await estado(o.page); ok(e.barrasC >= 5 && e.ptsF.length >= 8, `${e.barrasC} barras, ${e.ptsF.length} puntos`);
  if (CAPS) await o.page.screenshot({ path: CAPS + '/pc-oscuro-semana.png', clip: await recorte(o.page), fullPage: true });
  ok(!o.errores.length, o.errores.join(' | '));
});
await o.ctx.close();

for (const tema of ['claro', 'oscuro']) {
  const m = await abrir({ width: 390, height: 844 }, tema, true);
  await prueba('A10-' + tema, `Móvil ${tema}: «Día» sin scroll lateral y con las 4 gráficas`, async () => {
    await pulsar(m.page, 'dia'); const e = await estado(m.page);
    ok(e.barrasC >= 1 && e.ptsF.length === 12, `${e.barrasC} barras, ${e.ptsF.length} puntos`);
    const ancho = await m.page.evaluate(() => document.documentElement.scrollWidth); ok(ancho <= 390, 'scroll horizontal ' + ancho);
    if (CAPS) { await m.page.$eval('#gC', e => e.closest('.panel').scrollIntoView()); await m.page.evaluate(() => scrollBy(0, -10)); await m.page.screenshot({ path: `${CAPS}/movil-${tema}-dia.png`, fullPage: false }); }
    ok(!m.errores.length, m.errores.join(' | '));
  });
  await m.ctx.close();
}

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} correctas`);
process.exit(mal ? 1 : 0);
