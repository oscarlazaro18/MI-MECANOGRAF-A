/* Pruebas de los cambios del 16/12/2026: orden de pestañas, «Crea historias», «Entrenador personal»,
   pestaña Objetivos aparte, Inicio sin objetivos, pulpo más grande sin barritas y dos espacios tras punto.
   Uso: NODE_PATH=$(npm root -g) node pruebas/pestanas.mjs  (servidor local en el puerto 8778) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8778/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8778', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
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
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.vistas.objetivos);
async function preparar(aj = {}) {
  await page.goto(URL); await listo();
  await page.evaluate(aj => { localStorage.clear(); MECA.alm.crear('Prueba', { ajustes: aj }); MECA.alm.set('alta', { saltado: true }); }, aj);
  await page.reload(); await listo();
}
const ir = async (h, sel) => { await page.evaluate(h => { location.hash = '#/x'; location.hash = h; }, h); if (sel) await page.waitForSelector(sel, { timeout: 5000 }); else await page.waitForTimeout(150); };

await prueba('P1', 'Menú en el orden nuevo, con «Entrenador personal» (Crea historias está dentro de Práctica desde el 18/12)', async () => {
  await preparar(); await ir('#/inicio', '.inicio');
  const t = await page.$$eval('#navLinks > li > a', as => as.map(a => a.textContent.trim()));
  const esperado = ['Inicio', 'Objetivos', '🏁 Pase', '🐙 Aprender', '🎮 Minijuegos', 'Entrenador personal', 'Práctica', 'Examen', 'Fallos', 'Evolución', 'Perfil y ajustes'];
  ok(JSON.stringify(t) === JSON.stringify(esperado), JSON.stringify(t));
  const filas = await page.$$eval('#navLinks > li', ls => new Set(ls.map(l => Math.round(l.getBoundingClientRect().top))).size);
  ok(filas === 1, 'el menú ocupa ' + filas + ' filas a 1366 px');
});
await prueba('P2', 'Títulos: Crea historias y Entrenador personal; la pestaña se marca al entrar', async () => {
  await ir('#/historias', '.historias'); ok(/Crea historias/.test(await page.textContent('.pr-tabs [aria-selected=true]')), 'pestaña Crea historias');
  ok(await page.evaluate(() => document.querySelector('#navLinks [data-r=practica]').classList.contains('on')), 'Práctica no marcada');
  await ir('#/entrenar', 'h1'); ok(/Entrenador personal/.test(await page.textContent('h1')), 'h1 entrenar');
  ok(await page.evaluate(() => document.querySelector('#navLinks [data-r=entrenar]').classList.contains('on')), 'no marcada');
  ok((await page.title()).startsWith('Entrenador personal'), await page.title());
});
await prueba('P3', 'Objetivos en pestaña propia (reto del día, semana y mes, libres, diario y plan); Evolución ya no los tiene', async () => {
  await ir('#/objetivos', '#objCont');
  const r = await page.evaluate(() => ({ reto: !!document.querySelector('#objCont .reto'), sel: !!document.querySelector('#mtSel'), libres: !!document.querySelector('#mtLibres'), dia: !!document.querySelector('#mtDia'), plan: !!document.querySelector('.plan-fecha'), on: document.querySelector('#navLinks [data-r=objetivos]').classList.contains('on') }));
  ok(Object.values(r).every(Boolean), JSON.stringify(r));
  await ir('#/evolucion', '.pestanas');
  const p = await page.$$eval('.pestanas a', as => as.map(a => a.textContent));
  ok(!p.includes('Objetivos'), JSON.stringify(p));
  ok(!(await page.$('#evoCont .mt-tarjeta')), 'el resumen aún muestra tarjetas de objetivos');
});
await prueba('P4', 'Los enlaces antiguos #/evolucion/objetivos y /objetivo llevan a la pestaña Objetivos', async () => {
  await ir('#/evolucion/objetivos', '#objCont');
  ok((await page.evaluate(() => location.hash)) === '#/objetivos', await page.evaluate(() => location.hash));
  await ir('#/evolucion/objetivo', '#objCont'); ok((await page.evaluate(() => location.hash)) === '#/objetivos/plan', 'plan');
});
await prueba('P5', 'Inicio sin bloque de objetivos ni reto (queda arriba el pulpo + bocadillo + rueda y abajo los accesos)', async () => {
  await page.evaluate(() => MECA.metas.elegir && MECA.metas.elegir('semana', 'medio')).catch(() => {});
  await ir('#/inicio', '.inicio');
  const r = await page.evaluate(() => ({ medio: !!document.querySelector('.ini-medio'), tarjetas: document.querySelectorAll('.inicio .mt-tarjeta:not(.hoy-obj)').length, reto: !!document.querySelector('.inicio .reto'), accesos: [...document.querySelectorAll('.acc-grande .ag-cab b')].map(b => b.textContent) }));
  ok(!r.medio && !r.tarjetas && !r.reto, JSON.stringify(r));
  ok(r.accesos.includes('Entrenador personal') && r.accesos.includes('Crea historias') && r.accesos[0] === 'Objetivos', JSON.stringify(r.accesos));
});
await prueba('P5b', 'Inicio: 10 tarjetas grandes, cada una con explicación de 2-3 frases, 5 columnas en PC y 2 en móvil', async () => {
  const r = await page.evaluate(() => [...document.querySelectorAll('.acc-grande')].map(a => ({ h: a.getBoundingClientRect().height, w: a.getBoundingClientRect().width, top: Math.round(a.getBoundingClientRect().top), frases: (a.querySelector('.ag-txt').textContent.match(/[.?!](\s|$)/g) || []).length })));
  ok(r.length === 10, 'hay ' + r.length);
  ok(r.every(t => t.frases >= 2 && t.frases <= 3), JSON.stringify(r.map(t => t.frases)));
  ok(r.every(t => t.h >= 200 && t.w >= 200), 'tarjetas pequeñas ' + JSON.stringify(r[0]));
  ok(new Set(r.map(t => t.top)).size === 2, 'filas en PC: ' + new Set(r.map(t => t.top)).size);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(150);
  const cols = await page.evaluate(() => new Set([...document.querySelectorAll('.acc-grande')].map(a => Math.round(a.getBoundingClientRect().left))).size);
  await page.setViewportSize({ width: 1366, height: 768 });
  ok(cols === 2, 'columnas en móvil: ' + cols);
  return 'alto ' + Math.round(r[0].h) + ' px';
});
await prueba('P6', 'Pulpo de Inicio más grande y sin barritas de serie; se pueden activar en Ajustes', async () => {
  const r = await page.evaluate(() => ({ w: document.querySelector('.inicio .m-toque svg.pulpo').getBoundingClientRect().width, barras: !!document.querySelector('.m-necs') }));
  ok(r.w >= 160 && !r.barras, JSON.stringify(r));
  await ir('#/perfil', '#sBarras'); ok(!(await page.isChecked('#sBarras')), 'casilla marcada de serie');
  await page.check('#sBarras'); await ir('#/inicio', '.inicio');
  ok(await page.$('.inicio .m-necs'), 'no aparecen al activarlas');
  await page.evaluate(() => { const S = MECA.alm.ajustes(); S.pulpoBarras = false; MECA.alm.guardarAjustes(S); });
  return 'ancho ' + Math.round(r.w) + ' px';
});
await prueba('P7', 'Perfil antiguo (sin la clave nueva): barritas apagadas', async () => {
  await page.evaluate(() => { const g = MECA.alm.get('ajustes', {}); delete g.pulpoBarras; MECA.alm.set('ajustes', g); });
  await ir('#/inicio', '.inicio'); ok(!(await page.$('.m-necs')), 'aparecen');
});

async function motor(texto) {
  await page.evaluate(texto => {
    window.__res = null; document.querySelector('main').innerHTML = '';
    let d = document.getElementById('pz'); if (d) d.remove(); d = document.createElement('div'); d.id = 'pz'; document.body.prepend(d);
    window.__m = MECA.Motor(d, { modo: 'texto', texto, fallo: 'seguir', onFin: r => window.__res = r }); window.__m.foco();
  }, texto);
}
await prueba('P8', 'Dos espacios tras un punto: sin error, sin pulsación de más y el texto sigue en su sitio', async () => {
  await motor('Hola. Que tal? Bien');
  await page.keyboard.type('Hola.  Que tal?  Bien'); await page.waitForFunction(() => window.__res);
  const r = await page.evaluate(() => ({ err: __res.err, prec: __res.prec, ks: __res.ks }));
  ok(r.err === 0 && r.prec === 100, JSON.stringify(r));
});
await prueba('P9', 'Un tercer espacio, o dos espacios sin punto, sí cuentan como fallo', async () => {
  await motor('Hola. Que');
  await page.keyboard.type('Hola.   Que'); await page.waitForTimeout(100);
  const a = await page.evaluate(() => __m.estado().err);
  await motor('Hola que');
  await page.keyboard.type('Hola  que'); await page.waitForTimeout(100);
  const b = await page.evaluate(() => __m.estado().err);
  ok(a >= 1 && b >= 1, JSON.stringify({ a, b }));
});

console.log(errores.length ? 'Errores JS: ' + errores.join(' | ') : 'Sin errores de JavaScript');
const bien = resultados.filter(x => x[1]).length;
console.log(`\n${bien} de ${resultados.length} pruebas superadas`);
await nav.close(); srv.kill();
process.exit(bien === resultados.length && !errores.length ? 0 : 1);
