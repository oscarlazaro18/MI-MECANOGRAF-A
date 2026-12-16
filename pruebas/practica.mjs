/* Pruebas del 16/12/2026 (noche): Práctica en carpetas por tema con «Texto al azar», temas solo en
   Perfil, sin etiqueta «Empieza aquí» y aviso de Aprender el 75 % de las veces en Práctica/Crea historias.
   Uso: NODE_PATH=$(npm root -g) node pruebas/practica.mjs  (servidor local en el puerto 8779) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8779/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8779', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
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
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.practica && MECA.consejoAprender);
async function preparar(extra = {}) {
  await page.goto(URL); await listo();
  await page.evaluate(x => { localStorage.clear(); MECA.alm.crear('Prueba', x); MECA.alm.set('alta', { saltado: true }); }, extra);
  await page.reload(); await listo();
}
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = h; }, h); if (sel) await page.waitForSelector(sel, { timeout: 5000 }); else await page.waitForTimeout(200); };

await prueba('PR1', 'Sin etiqueta «Empieza aquí» en el menú (PC y móvil)', async () => {
  await preparar({ ajustes: { sabe: 'no' } }); await ir('#/inicio');
  ok(!(await page.$('.apr-badge')), 'sigue habiendo .apr-badge');
  ok(!(await page.textContent('header')).includes('Empieza aquí'), 'el texto sigue en la cabecera');
});
await prueba('PR2', 'Práctica: carpetas por tema, «Tus temas» primero y el resto en «Otros temas»; sin selector de temas', async () => {
  await preparar({ gustos: ['perros', 'tenis'] }); await ir('#/inicio'); await ir('#/practica', '.carpetas');
  const r = await page.evaluate(() => ({
    tuyas: [...document.querySelectorAll('.pr-wrap > .carpetas > .carpeta')].map(d => d.dataset.tema),
    otras: document.querySelectorAll('.pr-otros .carpeta').length,
    temas: MECA.datos.temas.filter(t => (MECA.datos.textos[t.id] || []).length).length,
    chips: !!document.querySelector('#pTemas, #pLong, .gusto')
  }));
  ok(JSON.stringify(r.tuyas) === '["perros","tenis"]', JSON.stringify(r.tuyas));
  ok(r.otras === r.temas - 2, `otras ${r.otras} de ${r.temas}`);
  ok(!r.chips, 'aún hay selector de temas o de longitud');
});
await prueba('PR3', 'Abrir una carpeta muestra sus textos y cierra la que estaba abierta', async () => {
  await page.click('.carpeta[data-tema=perros] > summary'); await page.waitForTimeout(150);
  const n = await page.$$eval('.carpeta[data-tema=perros] .cp-texto', l => l.length);
  const esperados = await page.evaluate(() => MECA.datos.textos.perros.length);
  ok(n === esperados, `${n} de ${esperados}`);
  await page.click('.carpeta[data-tema=tenis] > summary'); await page.waitForTimeout(150);
  const abiertas = await page.$$eval('details.carpeta[open]', l => l.map(d => d.dataset.tema));
  ok(JSON.stringify(abiertas) === '["tenis"]', JSON.stringify(abiertas));
});
await prueba('PR4', 'Al volver de un texto, su carpeta sigue abierta', async () => {
  const href = await page.getAttribute('.carpeta[data-tema=tenis] .cp-texto', 'href');
  await ir(href, '.esc'); await ir('#/practica', '.carpetas');
  ok(await page.evaluate(() => document.querySelector('.carpeta[data-tema=tenis]').open), 'no está abierta');
});
await prueba('PR5', '«Texto al azar» abre un texto de tus temas', async () => {
  const temas = new Set();
  for (let i = 0; i < 6; i++) {
    await ir('#/practica', '.pr-azar-btn'); await page.click('.pr-azar-btn'); await page.waitForSelector('.esc');
    const id = await page.evaluate(() => location.hash.split('/')[3]);
    temas.add(await page.evaluate(id => Object.entries(MECA.datos.textos).find(([, l]) => l.some(t => t.id === id))[0], id));
  }
  ok([...temas].every(t => t === 'perros' || t === 'tenis'), JSON.stringify([...temas]));
  ok((await page.evaluate(() => location.hash)).endsWith('/azar'), 'falta /azar');
});
await prueba('PR6', '«Uno al azar» dentro de una carpeta elige de ese tema', async () => {
  await ir('#/practica/azar/futbol-zaragoza', '.esc');
  const id = await page.evaluate(() => location.hash.split('/')[3]);
  ok(await page.evaluate(id => MECA.datos.textos['futbol-zaragoza'].some(t => t.id === id), id), id);
});
await prueba('PR7', 'Sin temas en Perfil: «Todos los temas» y sin «Otros temas»', async () => {
  await preparar({ gustos: [] }); await ir('#/inicio'); await ir('#/practica', '.carpetas');
  ok(/Todos los temas/.test(await page.textContent('.pr-wrap .bloque-tit')), 'título');
  ok(!(await page.$('.pr-otros')), 'hay «Otros temas»');
});
await prueba('PR8', 'Mis textos, Libros, Citas y Ejercicios rápidos siguen funcionando con la cabecera nueva', async () => {
  for (const [r, sel] of [['mistextos', '#mTa'], ['libros', '.libro'], ['citas', '#cSes .zona'], ['rapidos', '#rEsc .zona']]) {
    await ir('#/practica/' + r, sel);
    ok(await page.evaluate(r => document.querySelector('.pr-tabs [aria-selected=true]').dataset.tab === r, r), 'pestaña ' + r);
  }
});
await prueba('PR9', 'Aviso de Aprender: sale con el dado a favor (< 0,75) y no con el dado en contra', async () => {
  await preparar({ ajustes: { sabe: 'no' } });
  await page.evaluate(() => { window._r = Math.random; Math.random = () => 0.74; }); await ir('#/inicio'); await ir('#/practica', '.carpetas');
  ok(await page.$('.consejo-apr'), 'no sale con 0,74');
  ok(!(await page.$('.consejo-apr [data-c=nunca]')), 'sigue el botón «No volver a mostrar»');
  await page.evaluate(() => { Math.random = () => 0.76; }); await ir('#/inicio'); await ir('#/historias', '.historias');
  ok(!(await page.$('.consejo-apr')), 'sale con 0,76');
});
await prueba('PR10', 'Aviso: no vuelve a tirar el dado al moverse dentro de Práctica, sí al volver de fuera; nunca en Examen', async () => {
  await page.evaluate(() => { Math.random = () => 0.1; }); await ir('#/inicio'); await ir('#/practica', '.carpetas');
  ok(await page.$('.consejo-apr'), 'no sale al entrar');
  await ir('#/practica/rapidos', '#rEsc'); await ir('#/practica', '.carpetas');
  ok(!(await page.$('.consejo-apr')), 'sale al volver desde otra pestaña de Práctica');
  await ir('#/examen'); ok(!(await page.$('.consejo-apr')), 'sale en Examen');
  await ir('#/historias', '.historias'); ok(await page.$('.consejo-apr'), 'no sale en Crea historias');
});
await prueba('PR11', 'Aviso: en 400 entradas simuladas sale ~75 %; nunca a quien terminó Iniciación o no empieza de cero', async () => {
  await page.evaluate(() => { Math.random = window._r; });
  const pct = await page.evaluate(() => { let n = 0; for (let i = 0; i < 400; i++) if (MECA.consejoAprender.tocaAviso()) n++; return n / 4; });
  ok(pct > 65 && pct < 85, pct + ' %');
  await preparar({ ajustes: { sabe: 'algo' } });
  ok(!(await page.evaluate(() => MECA.consejoAprender.tocaAviso())), 'sale a quien sabe algo');
  return pct + ' %';
});
await prueba('PR12', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} pruebas correctas`);
process.exit(mal ? 1 : 0);
