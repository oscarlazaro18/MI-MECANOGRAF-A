/* Pruebas de «Octavio» (nombre visible) y premios de racha. Uso: NODE_PATH=$(npm root -g) node pruebas/racha.mjs  (puerto 8774) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8774/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8774', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const res = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); res.push(true); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { res.push(false); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = () => page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.avatar);
/* sesiones en los días indicados (0 = hoy, 1 = ayer…) */
const dias = (lista) => page.evaluate(lista => {
  const U = MECA.util; MECA.alm.guardarSesiones(lista.map(n => ({ dia: U.sumarDias(U.hoy(), -n), s: 60, chars: 100, ppm: 20, acc: 95 })));
}, lista);
/* avisos a la vista: el pequeño de abajo (#toast) y la tarjeta grande de nivel/desbloqueos (#premio, js/avatar.js) con su cola */
const avisos = () => page.evaluate(() => {
  MECA.util.aviso.cola = []; const t = document.getElementById('toast'); let m = t && t.classList.contains('on') ? t.textContent : ''; if (t) t.classList.remove('on');
  const p = document.getElementById('premio'); if (p && p.classList.contains('on')) { m += ' ' + p.textContent; p.classList.remove('on'); }
  const c = MECA.avatar.celebrar.cola; m += c.map(d => ' ' + d.titulo + ' ' + d.lineas.join(' ')).join(''); c.length = 0;
  return m.trim();
});

await page.goto(URL); await listo();
await page.evaluate(() => { localStorage.clear(); MECA.alm.crear('Prueba', {}); MECA.alm.set('alta', { saltado: true }); });
await page.reload(); await listo();

await prueba('O1', 'el nombre visible es Octavio y las claves siguen en meca2.*', async () => {
  const t = await page.title(); ok(/Octavio$/.test(t), 'título: ' + t); ok(await page.evaluate(() => fetch('index.html').then(r => r.text()).then(h => h.includes('<b id="hello">Octavio</b>'))), 'cabecera');
  ;
  const ks = await page.evaluate(() => Object.keys(localStorage)); ok(ks.length && ks.every(k => k.startsWith('meca2.')), ks.join(','));
  return t;
});
await prueba('R1', '8 premios de racha (1,3,5,7,10,14,21,30), todos dibujados', async () => {
  const r = await page.evaluate(() => MECA.avatar.deRacha().map(o => [o.req.racha, o.tipo, o.id, o.tipo === 'colores' || !!(MECA.avatar.DIBUJO[o.tipo] && MECA.avatar.DIBUJO[o.tipo][o.id])]));
  const nuevos = r.filter(x => ['caracola', 'marinero', 'aviador', 'ancla', 'pirata', 'estrellas', 'salvavidas', 'coral'].includes(x[2]));
  ok(nuevos.map(x => x[0]).join() === '1,3,5,7,10,14,21,30', nuevos.map(x => x[0]).join());
  ok(r.every(x => x[3]), 'falta dibujo');
});
await prueba('R2', 'sin práctica: ningún premio nuevo desbloqueado', async () => {
  await page.evaluate(() => MECA.avatar.comprobar());
  const l = await page.evaluate(() => [...MECA.avatar.estado().libres]); ok(!l.includes('cuello:caracola'), l.join());
});
await prueba('R3', '3 días seguidos: se desbloquean caracola y marinero con aviso', async () => {
  await dias([0, 1, 2]); await avisos();
  await page.evaluate(() => MECA.avatar.comprobar());
  const m = await avisos(); ok(/Premio de racha/.test(m) && /caracola/.test(m) && /marinero/.test(m), m);
  const l = await page.evaluate(() => [...MECA.avatar.estado().libres]); ok(!l.includes('gafas:aviador'), 'aviador antes de tiempo');
  return m;
});
await prueba('R4', 'repetir o recargar no duplica premios ni avisos', async () => {
  await page.evaluate(() => MECA.avatar.comprobar()); ok(!(await avisos()), 'aviso repetido');
  await page.reload(); await listo(); await page.evaluate(() => MECA.avatar.comprobar()); { const m = await avisos(); ok(!/Premio de racha|Nuevo para tu pulpo/.test(m), 'aviso tras recargar: ' + m); };
  const d = await page.evaluate(() => MECA.alm.get('avatar', {}).desbloq); ok(d.length === new Set(d).size, 'duplicados');
});
await prueba('R5', 'si la racha se corta, lo ganado se mantiene', async () => {
  await dias([10, 11, 12]); await page.evaluate(() => MECA.avatar.comprobar());
  const l = await page.evaluate(() => [...MECA.avatar.estado().libres]); ok(l.includes('gorros:marinero') && l.includes('cuello:caracola'), l.join());
  ok(await page.evaluate(() => MECA.avatar.infoRacha(MECA.avatar.estado().h).actual) === 0, 'racha actual');
});
await prueba('R6', 'Perfil › Tu pulpo muestra los premios con su requisito y se pueden poner', async () => {
  await page.goto(URL + '#/perfil/pulpo'); await page.waitForSelector('.arm-pest .chip[data-p="racha"]'); await page.click('.arm-pest .chip[data-p="racha"]'); await page.waitForSelector('.armario-racha .obj');
  const n = await page.$$eval('.armario-racha .obj', b => b.length); ok(n >= 8, 'botones ' + n);
  const txt = await page.textContent('.armario-racha'); ok(/30 días/.test(txt) && /Practica 30 días seguidos/.test(txt), 'requisito');
  await page.click('.armario-racha .obj[data-id="marinero"]');
  ok(await page.evaluate(() => MECA.alm.get('avatar', {}).gorros) === 'marinero', 'no se puso');
  ok(await page.$('.armario-prev svg'), 'vista previa');
  return n + ' premios';
});
await prueba('R7', 'Inicio indica la racha y el próximo premio', async () => {
  await dias([0, 1, 2, 3]); await page.goto(URL + '#/'); await page.reload(); await listo(); await page.waitForTimeout(300);
  const t = await page.textContent('body'); ok(/Racha: 4 días/.test(t) && /a los 5 días/.test(t), 'falta línea de racha: ' + page.url() + ' ' + t.slice(t.indexOf('XP') - 50, t.indexOf('XP') + 250).replace(/\s+/g, ' '));
});
await prueba('R8', 'sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });
await nav.close(); srv.kill();
const f = res.filter(x => !x).length; console.log(`\n${res.length - f}/${res.length} pruebas superadas`); process.exit(f ? 1 : 0);
