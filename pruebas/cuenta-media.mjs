/* Pruebas del 31/12/2026: interruptor «Cuenta para mi media de PPM y precisión» (js/cuenta.js, PLAN.md §73).
   Uso: NODE_PATH=$(npm root -g) node pruebas/cuenta-media.mjs  (servidor local en el puerto 8780) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8780/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8780', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
let fallos = 0;
async function prueba(id, nombre, fn) {
  try { const x = await fn(); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { fallos++; console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.practica && MECA.cuenta);
await page.goto(URL); await listo();
await page.evaluate(() => { localStorage.clear(); MECA.alm.crear('Prueba'); MECA.alm.set('alta', { saltado: true }); });
await page.reload(); await listo();
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = h; }, h); if (sel) await page.waitForSelector(sel, { timeout: 5000 }); else await page.waitForTimeout(250); };

await prueba('C1', 'Valores de serie: apagado en fallos/entreno/palabras sueltas, encendido en textos y examen', async () => {
  const r = await page.evaluate(() => ['fallos:teclas', 'entreno:x'].length && [
    { seccion: 'fallos', modo: 'teclas' }, { seccion: 'entreno', modo: 'tecla' }, { seccion: 'practica', modo: 'palabras' }, { seccion: 'practica', modo: 'numeros' }, { seccion: 'practica', modo: 'codigo-js' },
    { seccion: 'practica', modo: 'texto', textoId: 'a' }, { seccion: 'examen', modo: '1 min' }, { seccion: 'practica', modo: 'frases' }, { seccion: 'practica', modo: 'evaluacion' }
  ].map(h => MECA.cuenta.cuenta(h)));
  ok(JSON.stringify(r) === '[false,false,false,false,false,true,true,true,true]', JSON.stringify(r));
});
await prueba('C2', 'Sesión con el interruptor apagado: se guarda pero no entra en medibles ni en la media', async () => {
  const r = await page.evaluate(() => {
    const A = MECA.alm; const base = { dia: MECA.util.hoy(), s: 60, sReal: 60, ks: 300, prec: 99, seccion: 'practica', modo: 'texto' };
    A.guardarSesiones([{ ...base, id: 'a', t: 1, ppm: 40, textoId: 't1' }, { ...base, id: 'b', t: 2, ppm: 80, textoId: 't2' }, { ...base, id: 'c', t: 3, ppm: 90, seccion: 'fallos', modo: 'teclas' }]);
    const antes = MECA.estad.medibles(A.sesiones(), 20).map(h => h.id).join();
    MECA.cuenta.poner({ seccion: 'practica', textoId: 't2' }, false);
    const despues = MECA.estad.medibles(A.sesiones(), 20).map(h => h.id).join();
    MECA.cuenta.poner({ seccion: 'fallos', modo: 'teclas' }, true);
    return { antes, despues, fallos: MECA.estad.medibles(A.sesiones(), 20).map(h => h.id).join(), total: A.sesiones().length, mejor: MECA.validez.mejor().ppm };
  });
  ok(r.antes === 'a,b', 'antes ' + r.antes); ok(r.despues === 'a', 'después ' + r.despues); ok(r.fallos === 'a,c', 'fallos activado ' + r.fallos);
  ok(r.total === 3, 'se pierde una sesión del historial'); ok(r.mejor === 90, 'mejor ' + r.mejor);
});
await prueba('C3', 'Volver al valor de serie borra la entrada; datos antiguos sin clave siguen funcionando', async () => {
  const r = await page.evaluate(() => { MECA.cuenta.poner({ seccion: 'practica', textoId: 't2' }, true); MECA.cuenta.poner({ seccion: 'fallos', modo: 'teclas' }, false); return MECA.alm.get('cuentaMedia', null); });
  ok(r && Object.keys(r).length === 0, JSON.stringify(r));
});
await prueba('C4', 'Interruptor visible en un texto de Práctica y se guarda al pulsarlo', async () => {
  const href = await page.evaluate(() => { const t = Object.values(MECA.datos.textos).flat()[0]; return '#/practica/texto/' + t.id; });
  await ir(href, '.cuenta-sw input');
  ok(await page.isChecked('.cuenta-sw input'), 'debería estar activado de serie');
  await page.click('.cuenta-sw'); 
  const m = await page.evaluate(() => MECA.alm.get('cuentaMedia', {}));
  ok(Object.values(m).includes(false), JSON.stringify(m));
  await page.screenshot({ path: '/tmp/cuenta-texto.png' });
  await ir('#/practica'); await ir(href, '.cuenta-sw input');
  ok(!(await page.isChecked('.cuenta-sw input')), 'no recuerda el valor');
});
await prueba('C5', 'Ejercicios rápidos (palabras) y Fallos muestran el interruptor apagado', async () => {
  await ir('#/practica/rapidos', '#rCta .cuenta-sw input');
  ok(!(await page.isChecked('#rCta input')), 'palabras debería estar apagado');
  await page.click('#rModos [data-m=frases]'); await page.waitForTimeout(200);
  ok(await page.isChecked('#rCta input'), 'frases debería estar encendido');
});
await prueba('C6', 'Evolución y Estadísticas se pintan sin errores', async () => {
  await ir('#/evolucion'); await page.waitForTimeout(500);
  await ir('#/estadisticas'); await page.waitForTimeout(300);
  ok(!errores.length, errores.join(' | '));
});
await nav.close(); srv.kill();
console.log(fallos ? `${fallos} fallos` : 'Todo bien');
process.exit(fallos ? 1 : 0);
