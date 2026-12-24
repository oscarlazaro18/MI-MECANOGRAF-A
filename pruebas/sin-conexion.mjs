/* Prueba del modo sin conexión: servidor local en :8793 (python3 -m http.server 8793).
   NODE_PATH=$(npm root -g) node pruebas/sin-conexion.mjs */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL = 'http://localhost:8793/';
let ok = 0, mal = 0;
const t = (c, m) => { c ? ok++ : (mal++, console.log('FALLA:', m)); if (c) console.log('ok:', m); };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'allow' });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.goto(URL + '#/bienvenida/nuevo');
await p.waitForFunction(() => window.MECA && MECA.conexion, null, { timeout: 20000 });
await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 60000 }).catch(() => {});
await p.reload(); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
const n = await p.evaluate(() => MECA.conexion.guardados());
t(n > 150, 'archivos guardados: ' + n);
/* datos del usuario conservados al actualizar: ponemos una clave y recargamos */
await p.evaluate(() => { MECA.alm.crear('Alex'); localStorage.setItem('meca2.prueba', 'hola'); });
await ctx.setOffline(true);
await p.reload(); await p.waitForFunction(() => window.MECA && MECA.arrancar && document.querySelector('#app'), null, { timeout: 20000 });
await p.waitForTimeout(2500);
t(await p.evaluate(() => !MECA.fallosCarga), 'sin fallos de carga sin conexión');
t(await p.evaluate(() => localStorage.getItem('meca2.prueba') === 'hola'), 'localStorage intacto');
t(await p.evaluate(() => !document.getElementById('estadoRed').hidden), 'chip «Sin conexión» visible');
t(await p.evaluate(() => MECA.conexion.requiere('Las salas') === false), 'requiere() avisa sin red');
t(await p.evaluate(() => !!(MECA.datos && MECA.datos.textos && Object.keys(MECA.datos.textos).length > 5)), 'textos cargados sin red');
await p.evaluate(() => { location.hash = '#/perfil'; }); await p.waitForSelector('#panelConexion', { timeout: 10000 });
await p.waitForTimeout(600);
t((await p.textContent('#cnEstado')).includes('Lista para usar sin conexión'), 'panel: lista sin conexión');
await p.screenshot({ path: '/tmp/perfil-offline.png' });
await ctx.setOffline(false);
await p.waitForTimeout(300);
t(await p.evaluate(() => document.getElementById('estadoRed').hidden), 'chip oculto al volver');
t(errs.length === 0, 'sin errores de página ' + errs.join('|'));
await b.close();
/* file:// sigue funcionando */
const b2 = await chromium.launch(); const p2 = await b2.newPage(); const e2 = [];
p2.on('pageerror', e => e2.push(String(e)));
await p2.goto('file:///home/user/repo/index.html#/inicio');
await p2.waitForFunction(() => window.MECA && MECA.conexion && document.querySelector('#app .band'), null, { timeout: 20000 });
await p2.waitForTimeout(1500);
t(await p2.evaluate(() => MECA.conexion.soportado === false && !MECA.fallosCarga), 'file://: carga sin SW');
t(e2.length === 0, 'file:// sin errores ' + e2.join('|'));
await b2.close();
console.log(ok + ' ok, ' + mal + ' fallos'); process.exit(mal ? 1 : 0);
