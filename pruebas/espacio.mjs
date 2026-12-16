/* El espacio no pulsa botones (no se salta el resumen); Intro y clic sí.
   Uso: NODE_PATH=$(npm root -g) node pruebas/espacio.mjs  (puerto 8777) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '8777', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const nav = await chromium.launch(); const page = await nav.newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
await page.goto('http://127.0.0.1:8777/index.html'); await page.waitForFunction(() => window.MECA && MECA.alm);
await page.evaluate(() => {
  localStorage.clear(); MECA.alm.crear('Prueba', {}); MECA.alm.set('alta', { saltado: true });
  const z = document.createElement('div'); z.innerHTML = '<button id="b1" class="btn">Siguiente</button><a id="a1" href="#/z">Seguir</a>';
  document.body.append(z); window.clics = 0; z.querySelector('#b1').onclick = () => clics++;
});
const res = [];
const caso = async (n, f) => { try { await f(); res.push(1); console.log('OK   ', n); } catch (e) { res.push(0); console.log('FALLA', n, e.message); } };
const ok = (c, m) => { if (!c) throw new Error(m); };
await caso('E1 espacio en botón no lo pulsa', async () => { await page.focus('#b1'); await page.keyboard.press(' '); ok(await page.evaluate(() => clics) === 0, 'pulsó'); });
await caso('E2 espacio en enlace no navega', async () => { await page.focus('#a1'); await page.keyboard.press(' '); ok(!/#\/z$/.test(page.url()), page.url()); });
await caso('E3 Intro en botón sí lo pulsa', async () => { await page.focus('#b1'); await page.keyboard.press('Enter'); ok(await page.evaluate(() => clics) === 1, 'no pulsó'); });
await caso('E4 clic sí lo pulsa', async () => { await page.click('#b1'); ok(await page.evaluate(() => clics) === 2, 'no pulsó'); });
await caso('E5 sin errores de página', async () => ok(!errores.length, errores.join('; ')));
console.log(`${res.filter(Boolean).length}/${res.length}`);
await nav.close(); srv.kill(); process.exit(res.every(Boolean) ? 0 : 1);
