/* Pruebas de las pruebas iniciales de un perfil nuevo (js/vistas/prueba.js, js/app.js «enAlta»):
   todos las hacen (también quien empieza de cero), son 2 de 30 s, obligatorias y cuentan para el nivel.
   Uso: NODE_PATH=$(npm root -g) node pruebas/alta.mjs  (servidor local en el puerto 8780; tarda ~2,5 min) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8780/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8780', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const hash = () => page.evaluate(() => location.hash);

async function alta(sabe) {
  await page.goto(URL); await page.evaluate(() => localStorage.clear()); await page.goto(URL + '#/bienvenida'); await page.reload();
  await page.waitForSelector('#bNom'); await page.fill('#bNom', 'Ana');
  await page.check(`input[name=sabe][value=${sabe}]`, { force: true }); await page.click('#fBien button[type=submit]');
  await page.waitForSelector('#pGo');
}
/* escribe el texto de la prueba despacio hasta que se acaba el reloj */
async function hacerPrueba() {
  await page.click('#pGo'); await page.waitForSelector('#pEsc .txt');
  const t = await page.evaluate(() => document.querySelector('#pEsc .txt').textContent);
  const t0 = Date.now();
  for (const c of t) { if (await page.$('[data-a=sig]')) break; await page.keyboard.type(c); await page.waitForTimeout(150); }
  await page.waitForSelector('[data-a=sig]', { timeout: 40000 });
  return Math.round((Date.now() - t0) / 1000);
}

await prueba('A1', 'Quien empieza de cero también va a las pruebas (no a Aprender), sin «Ahora no» y con textos de 30 s', async () => {
  await alta('no');
  ok(await hash() === '#/prueba', await hash());
  const d = await page.evaluate(() => ({ a: MECA.alm.get('alta'), saltar: !!document.querySelector('#pSaltar'), txt: document.querySelector('#pIntro').textContent }));
  ok(d.a.principiante && !d.a.saltado, JSON.stringify(d.a)); ok(!d.saltar, 'hay botón Ahora no');
  ok(/30 segundos/.test(d.txt) && !/1 minuto/.test(d.txt), d.txt);
});
await prueba('A2', 'Mientras faltan las pruebas no se puede ir a otra sección (menú oculto y URL devuelve a la prueba)', async () => {
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('#nav')).display) === 'none', 'menú visible');
  for (const r of ['inicio', 'practica', 'perfil', 'juegos', 'iniciacion', 'invitado', 'objetivos']) {
    await page.evaluate(r => { location.hash = '#/' + r; }, r); await page.waitForTimeout(150);
    ok(await hash() === '#/prueba', r + ' → ' + await hash());
  }
});
await prueba('A3', 'Principiante: texto sencillo (palabras cortas, sin tildes ni mayúsculas) y la prueba dura 30 s', async () => {
  await page.click('#pGo'); await page.waitForSelector('#pEsc .txt');
  const t = await page.evaluate(() => document.querySelector('#pEsc .txt').textContent.trim());
  ok(/^[a-zñ ]+$/.test(t) && t.split(' ').every(w => w.length <= 5), t.slice(0, 80));
  ok(await page.evaluate(() => document.querySelector('#pEsc .lt').textContent) === '30', 'reloj');
  await page.evaluate(() => MECA.ir());
  await page.waitForSelector('#pGo');
  const s = await hacerPrueba(); ok(s >= 28 && s <= 36, 's=' + s); return t.slice(0, 40) + '… · ' + s + ' s';
});
await prueba('A4', 'Al recargar a medias se retoma la prueba 2 y sigue sin dejar salir', async () => {
  await page.goto(URL + '#/inicio'); await page.reload(); await page.waitForTimeout(600);
  await page.evaluate(() => { location.hash = '#/inicio'; }); await page.waitForTimeout(200);
  ok(await hash() === '#/prueba', await hash());
  ok(await page.evaluate(() => /prueba 2 de 2/.test(document.querySelector('#pGo').textContent)), 'no es la 2');
});
await prueba('A5', 'Las 2 pruebas de 30 s cuentan para el nivel (metas.base) pero no suben la marca principal', async () => {
  await page.waitForSelector('#pGo'); await hacerPrueba();
  const d = await page.evaluate(() => { const ses = MECA.alm.sesiones().filter(h => h.prueba); return { n: ses.length, s: ses.map(h => h.sReal), ent: ses.every(h => MECA.validez.vale(h, 'entrenamiento')), marca: ses.some(h => MECA.validez.vale(h, 'marca')), base: MECA.metas.base(), regla: MECA.validez.REGLAS.marca.s }; });
  ok(d.n === 2 && d.s.every(s => s >= 29 && s < 32), JSON.stringify(d.s)); ok(d.ent && !d.marca && d.regla === 60, JSON.stringify(d));
  ok(!d.base.sinDatos && d.base.ppm > 0, JSON.stringify(d.base)); return `nivel ${Math.round(d.base.ppm)} ppm`;
});
await prueba('A6', 'Principiante: tras elegir objetivos va a Aprender y ya puede moverse por la web', async () => {
  await page.click('[data-a=sig]'); await page.waitForSelector('#pMetas button.btn');
  ok(await hash() === '#/prueba', 'objetivos fuera de la prueba');
  await page.evaluate(() => { location.hash = '#/practica'; }); await page.waitForTimeout(150); ok(await hash() === '#/prueba', 'salió antes de los objetivos');
  await page.waitForSelector('#pMetas button.btn'); await page.click('#pMetas button.btn:last-of-type'); await page.waitForTimeout(500);
  ok((await hash()).startsWith('#/iniciacion'), await hash());
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('#nav')).display) !== 'none', 'menú oculto');
  await page.evaluate(() => { location.hash = '#/practica'; }); await page.waitForTimeout(200); ok(await hash() === '#/practica', await hash());
});
await prueba('A7', 'Quien ya sabe: textos de sus temas, mismas reglas y al terminar va a Inicio', async () => {
  await alta('si'); await page.click('#pGo'); await page.waitForSelector('#pEsc .txt');
  const t = await page.evaluate(() => document.querySelector('#pEsc .txt').textContent);
  ok(/[A-ZÁÉÍÓÚ.,]/.test(t), 'texto demasiado simple: ' + t.slice(0, 60));
  await page.evaluate(() => MECA.alm.set('alta', { pruebas: 2, metas: false })); await page.evaluate(() => MECA.ir());
  await page.waitForSelector('#pMetas button.btn'); await page.click('#pMetas button.btn:last-of-type'); await page.waitForTimeout(500);
  ok(['#/inicio', '#/hola'].includes(await hash()), await hash());
});
await prueba('A8', 'Perfiles antiguos sin «alta» (o que se la saltaron antes) no pasan por las pruebas', async () => {
  await page.evaluate(() => { localStorage.clear(); MECA.alm.crear('Viejo', { ajustes: { sabe: 'si' } }); });
  await page.evaluate(() => { location.hash = '#/practica'; }); await page.waitForTimeout(200); ok(await hash() === '#/practica', await hash());
  await page.evaluate(() => { MECA.alm.set('alta', { pruebas: 0, metas: false, saltado: true }); location.hash = '#/juegos'; }); await page.waitForTimeout(200); ok(await hash() === '#/juegos', await hash());
});
await prueba('A9', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} correctas`);
process.exit(mal ? 1 : 0);
