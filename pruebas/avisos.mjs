/* Pruebas del 16/12/2026 (noche): aviso grande al subir de nivel o desbloquear algo del pulpo,
   iconos de Salta rocas y Burbujas, y «Leer más estadísticas» encima de «Últimas sesiones».
   Uso: NODE_PATH=$(npm root -g) node pruebas/avisos.mjs  (servidor local en el puerto 8781) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8781/index.html';
const CAPS = process.env.CAPTURAS || '';
const srv = spawn('python3', ['-m', 'http.server', '8781', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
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
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.avatar);
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = '#/x'; location.hash = h; }, h); if (sel) await page.waitForSelector(sel, { timeout: 5000 }); else await page.waitForTimeout(150); };
async function preparar() {
  await page.goto(URL); await listo();
  await page.evaluate(() => { localStorage.clear(); MECA.alm.crear('Prueba'); MECA.alm.set('alta', { saltado: true }); });
  await page.reload(); await listo(); await ir('#/inicio', '.inicio'); await page.waitForTimeout(500);
}
/* añade una sesión de práctica (con «dias» días atrás) por la vía normal de guardado */
const sesion = (chars, dias = 0) => page.evaluate(([chars, dias]) => {
  const U = MECA.util, d = U.sumarDias(U.hoy(), -dias), l = MECA.alm.sesiones();
  l.push({ id: U.uid(), t: Date.now() - dias * 864e5, dia: d, seccion: 'practica', modo: 'texto', chars, s: 60, ppm: 30, bruto: 31, prec: 95, err: 3, ks: chars });
  MECA.alm.guardarSesiones(l);
}, [chars, dias]);
const tarjeta = () => page.evaluate(() => { const e = document.getElementById('premio'); return e && e.classList.contains('on') ? e.innerText : ''; });
const cerrar = async () => { await page.click('#premio .pr-x'); await page.waitForTimeout(450); };

await prueba('A1', 'Al subir de nivel salta la tarjeta grande (sin tener que ir al perfil)', async () => {
  await preparar();
  ok(!(await tarjeta()), 'ya había tarjeta al empezar');
  await sesion(1600);
  await page.waitForSelector('#premio.on', { timeout: 3000 });
  const t = await tarjeta(); ok(/Subes al nivel 2/.test(t), t);
  if (CAPS) await page.screenshot({ path: CAPS + '/nivel-pc-' + (await page.evaluate(() => document.documentElement.dataset.tema || 'claro')) + '.png' });
  await cerrar(); ok(!(await tarjeta()), 'no se cierra');
});
await prueba('A2', 'Al recargar no se repite el aviso', async () => {
  await page.reload(); await listo(); await ir('#/inicio', '.inicio'); await page.waitForTimeout(900);
  ok(!(await tarjeta()), 'se repite: ' + await tarjeta());
});
await prueba('A3', 'Desbloqueo por minijuegos: tarjeta con el accesorio y botón «Ponérselo» que lleva a Tu pulpo', async () => {
  await page.evaluate(() => { for (let i = 0; i < 5; i++) MECA.avatar.partida('burbujas', 1); });
  await page.waitForSelector('#premio.on', { timeout: 3000 });
  let t = await tarjeta();
  /* 5 partidas dan 40 XP: puede coincidir o no con un nivel; buscamos el accesorio en esta tarjeta o la siguiente */
  if (!/Gafas de corazón/.test(t)) { await cerrar(); await page.waitForSelector('#premio.on', { timeout: 3000 }); t = await tarjeta(); }
  ok(/Gafas de corazón/.test(t), t);
  if (CAPS) await page.screenshot({ path: CAPS + '/accesorio-pc.png' });
  await page.click('#premio a.btn'); await page.waitForSelector('#armario', { timeout: 4000 });
  ok(/#\/perfil\/pulpo/.test(await page.evaluate(() => location.hash)), 'no va a Tu pulpo');
});
await prueba('A4', 'Premio de racha (primer día practicado → Collar de caracola) avisa con la tarjeta', async () => {
  await preparar();
  await sesion(100, 0);
  await page.waitForSelector('#premio.on', { timeout: 3000 });
  let vistos = await tarjeta();
  for (let i = 0; i < 3 && !/racha/i.test(vistos); i++) { await cerrar(); vistos += await tarjeta(); }
  ok(/Premio de racha: Collar de caracola/.test(vistos), vistos);
  if (CAPS) await page.screenshot({ path: CAPS + '/racha-pc.png' });
  while (await tarjeta()) await cerrar();
});
await prueba('A5', 'Varios avisos seguidos salen uno detrás de otro (cola), no se pisan', async () => {
  await page.evaluate(() => { MECA.avatar.celebrar({ titulo: 'Uno', lineas: [], verlo: false }); MECA.avatar.celebrar({ titulo: 'Dos', lineas: [], verlo: false }); });
  await page.waitForTimeout(200);
  while (!/Uno/.test(await tarjeta())) { ok(await tarjeta(), 'no está «Uno»'); await cerrar(); }
  await cerrar(); ok(/Dos/.test(await tarjeta()), 'no sale «Dos» después');
  await cerrar();
});
await prueba('A6', 'Salta rocas y Burbujas tienen icono visible (sin emojis que Windows 10 no pinta)', async () => {
  await ir('#/juegos', '.jg-tarjetas');
  const r = await page.$$eval('.jg-t', as => as.map(a => [a.getAttribute('href'), a.querySelector('.ico').textContent.trim()]));
  const raros = /[\u{1FA70}-\u{1FAFF}]/u;
  ok(r.length >= 8 && r.every(([, i]) => i && !raros.test(i)), JSON.stringify(r));
  const de = id => (r.find(([h]) => h.endsWith('/' + id)) || [])[1];
  ok(de('rocas') === '⛰️' && de('burbujas') === '🐠', de('rocas') + ' ' + de('burbujas'));
  const todo = await page.evaluate(() => Object.values(MECA.juegos.info).map(i => i.icono).join(''));
  ok(!raros.test(todo), 'aún hay iconos raros: ' + todo);
  if (CAPS) { await page.evaluate(() => document.querySelector('.jg-tarjetas').scrollIntoView()); await page.screenshot({ path: CAPS + '/minijuegos-iconos.png' }); }
});
await prueba('A7', 'Evolución › Gráficas y datos: «Leer más estadísticas» va encima de «Últimas sesiones»', async () => {
  await ir('#/evolucion/graficas', '#tS'); await page.waitForSelector('.leer-mas');
  const r = await page.evaluate(() => {
    const m = document.querySelector('.leer-mas'), s = document.querySelector('#tS').closest('.panel');
    return { antes: !!(m.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING), cerrado: !m.open };
  });
  ok(r.antes && r.cerrado, JSON.stringify(r));
  if (CAPS) { await page.evaluate(() => document.querySelector('.leer-mas').scrollIntoView({ block: 'center' })); await page.screenshot({ path: CAPS + '/evolucion-leer-mas.png' }); }
});
await prueba('A8', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} pruebas superadas`);
process.exit(mal ? 1 : 0);
