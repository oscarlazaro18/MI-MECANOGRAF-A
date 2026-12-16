/* Pruebas del 16/12/2026: 5 historias nuevas en «Crea historias» (10 en total).
   Recorre cada historia nueva tecleando de verdad: tramo inicial, opción 1, segundo tramo, opción 1 y final.
   Uso: NODE_PATH=$(npm root -g) node pruebas/historias.mjs  (servidor local en el puerto 8782) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8782/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8782', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const NUEVAS = ['la-final-de-los-alevines', 'el-perro-de-la-mudanza', 'el-zorro-del-huerto', 'la-partida-sin-guardar', 'la-banda-del-garaje'];
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.historias && MECA.alm);
await page.goto(URL); await listo();
await page.evaluate(() => { localStorage.clear(); MECA.alm.crear('Prueba', { gustos: ['perros', 'futbol-liga'] }); MECA.alm.set('alta', { saltado: true }); });
await page.reload(); await listo();
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = h; }, h); await page.waitForSelector(sel, { timeout: 5000 }); };

await prueba('H1', 'Salen las 10 historias en Crea historias y las nuevas tienen 7 tramos y 4 finales', async () => {
  await ir('#/inicio', 'main'); await ir('#/historias', '.historias');
  const r = await page.evaluate(() => ({ tarjetas: document.querySelectorAll('a.historia').length, total: Object.keys(MECA.datos.historias).length }));
  ok(r.total === 10 && r.tarjetas === 10, JSON.stringify(r));
  for (const id of NUEVAS) {
    const n = await page.evaluate(id => { const h = MECA.datos.historias[id]; const v = Object.values(h.nodos); return [v.length, v.filter(x => x.fin).length]; }, id);
    ok(n[0] === 7 && n[1] === 4, id + ' ' + n);
  }
  return `${r.tarjetas} tarjetas`;
});
for (const id of NUEVAS) {
  await prueba('H-' + id, 'Recorrido tecleando hasta un final', async () => {
    await ir('#/historias/' + id, '#hZona');
    const h = await page.evaluate(id => MECA.datos.historias[id], id);
    let nodo = h.inicio;
    for (let paso = 0; paso < 3; paso++) {
      await page.waitForTimeout(150);
      await page.keyboard.type(h.nodos[nodo].texto);
      await page.waitForSelector('[data-a=seguir]', { timeout: 5000 });
      await page.keyboard.press('Enter');
      if (h.nodos[nodo].fin) break;
      await page.waitForSelector('.opcion-h', { timeout: 5000 });
      await page.keyboard.press('1');
      nodo = h.nodos[nodo].opciones[0].va;
    }
    await page.waitForSelector('.final h2', { timeout: 5000 });
    const fin = await page.textContent('.final h2');
    ok(fin === h.nodos[nodo].final, fin);
    return fin;
  });
}
await prueba('H7', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });
await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} pruebas superadas`);
process.exit(mal ? 1 : 0);
