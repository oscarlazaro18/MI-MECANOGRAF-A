/* Pruebas del 18/12/2026: tiempo ahorrado (Evolución › Tiempo ahorrado), frase en el resultado y tarjeta de la técnica.
   Uso: NODE_PATH=$(npm root -g) node pruebas/ahorro.mjs  (servidor local en el puerto 8789; CAPTURAS=carpeta para guardar capturas; ~2 min) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8789/index.html';
const CAPS = process.env.CAPTURAS || '';
const srv = spawn('python3', ['-m', 'http.server', '8789', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const errores = [];
const cap = async (page, n) => { if (CAPS) { await page.evaluate(() => document.querySelectorAll('#premio,.toast,#aviso,.aviso').forEach(e => e.remove())); await page.waitForTimeout(100); } if (CAPS) await page.screenshot({ path: path.join(CAPS, n + '.png') }); };

/* Perfil con sesiones: ~40 ppm ahora, 25 al empezar (pruebas de nivel) */
async function abrir(vp, tema, movil, conSesiones = true) {
  const ctx = await nav.newContext(movil ? { viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: vp, deviceScaleFactor: CAPS ? 2 : 1 });
  const page = await ctx.newPage(); page.on('pageerror', e => errores.push(e.message));
  await page.goto(URL); await page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.evolucion);
  await page.evaluate(([tema, conSesiones]) => {
    localStorage.clear(); MECA.alm.crear('Prueba'); MECA.alm.set('alta', { pruebas: 2, metas: true });
    const S = MECA.alm.ajustes(); S.sabe = 'si'; S.tutorialVisto = true; if (tema) S.tema = tema; MECA.alm.guardarAjustes(S);
    if (tema) localStorage.setItem('meca2.tema', JSON.stringify(tema));
    if (!conSesiones) return;
    const U = MECA.util, l = [];
    for (let d = 20; d >= 0; d--) {
      const t = Date.now() - d * 864e5, ppm = d === 20 ? 25 : 40;
      l.push({ id: U.uid(), t, dia: U.dia(new Date(t)), seccion: d === 20 ? 'examen' : 'practica', modo: d === 20 ? '30 s' : 'texto', prueba: d === 20 || undefined, chars: ppm * 5, s: 60, ppm, bruto: ppm, prec: 96, err: 2, ks: ppm * 5 });
    }
    MECA.alm.guardarSesiones(l);
  }, [tema, conSesiones]);
  await page.reload(); await page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.evolucion);
  return { page, ctx };
}
const ir = async (page, h) => { await page.evaluate(h => { location.hash = '#/x'; location.hash = h; }, h); await page.waitForTimeout(400); };

{
  const { page, ctx } = await abrir({ width: 1366, height: 768 }, 'claro');
  await prueba('A1', 'Evolución tiene la subpestaña «Tiempo ahorrado» (no es pestaña del menú)', async () => {
    await ir(page, '#/evolucion');
    const t = await page.$$eval('.pestanas a', l => l.map(a => a.textContent)); ok(t.includes('Tiempo ahorrado'), t.join());
    const menu = await page.$$eval('#navLinks a', l => l.map(a => a.textContent).join('|')); ok(!/ahorrad/i.test(menu), menu);
    return t.join(' · ');
  });
  await prueba('A2', 'Calculadora: 40 → 60 ppm = 8 min por 1.000 palabras; normal 25 min al día', async () => {
    await ir(page, '#/evolucion/ahorro'); await cap(page, 'calc-pc-claro');
    ok(await page.$eval('#ahAhora', i => i.value) === '40', 'ahora'); ok(await page.$eval('#ahMeta', i => i.value) === '60', 'meta');
    const g = await page.$eval('#ahGrande', e => e.textContent); ok(/^8 min/.test(g), g);
    const u = await page.$$eval('.ah-uso', l => l.map(e => e.textContent.replace(/\s+/g, ' ')));
    ok(u.length === 3, 'usos ' + u.length); ok(/25 min al día/.test(u[1]), u[1]); ok(/96-152 h al año/.test(u[1]), u[1]);
    return u[1].trim();
  });
  await prueba('A3', 'Chips +10/+30 y meta menor que la actual', async () => {
    await page.click('#ahMas [data-mas="10"]'); let g = await page.$eval('#ahGrande', e => e.textContent); ok(/^5 min/.test(g), g);
    await page.fill('#ahMeta', '30'); await page.dispatchEvent('#ahMeta', 'input');
    g = await page.$eval('#ahGrande', e => e.textContent); ok(/meta mayor/.test(g), g);
    ok(await page.$$eval('.ah-uso', l => l.length) === 0, 'usos con meta baja');
  });
  await prueba('A4', 'Iniciación: tarjeta de la técnica, se cierra y no vuelve', async () => {
    await ir(page, '#/iniciacion'); await cap(page, 'iniciacion-pc-claro');
    const t = await page.$eval('.ah-tec', e => e.textContent); ok(/40-55/.test(t) && /60-80/.test(t) && /orientativos/.test(t), t);
    await page.click('.ah-tec .ah-x'); ok(!(await page.$('.ah-tec')), 'sigue');
    await page.reload(); await page.waitForFunction(() => window.MECA && MECA.vistas.iniciacion); await ir(page, '#/iniciacion');
    ok(!(await page.$('.ah-tec')), 'vuelve tras recargar');
  });
  await prueba('A5', 'Frase del resultado: compara con la velocidad inicial y con +10', async () => {
    const f = await page.evaluate(() => [MECA.ahorro.frase(40), MECA.ahorro.frase(40, { inicio: null })]);
    ok(/Al empezar \(25 ppm\).*2 h 00 min.*75 min.*Ya ahorras 45 min/.test(f[0]), f[0]);
    ok(/te llevan <b>75 min<\/b>; con 10 ppm más, 60 min/.test(f[1]), f[1]);
  });
  await prueba('A6', 'Examen real de 1 min: la frase sale en el resultado y ✕ la quita para siempre', async () => {
    await ir(page, '#/examen'); await page.click('#xGo'); await page.waitForSelector('#xEsc .txt');
    const txt = await page.evaluate(() => MECA.motorActivo.texto || document.querySelector('#xEsc .txt').textContent);
    for (const c of txt.slice(0, 400)) { if (await page.$('[data-a=otro]')) break; await page.keyboard.type(c); await page.waitForTimeout(110); }
    await page.waitForSelector('[data-a=otro]', { timeout: 70000 }); await page.waitForTimeout(300);
    const f = await page.$eval('.ah-frase', e => e.textContent); ok(/3\.000 palabras/.test(f), f);
    ok(await page.$('.ah-frase a[href="#/evolucion/ahorro"]'), 'sin enlace');
    await cap(page, 'examen-resultado-pc-claro');
    await page.click('.ah-frase .ah-x'); ok(!(await page.$('.ah-frase')), 'sigue');
    ok(await page.evaluate(() => MECA.ahorro.frase(40)) === '', 'vuelve a salir');
    return f.trim();
  });
  await ctx.close();
}
{
  const { page, ctx } = await abrir({ width: 1366, height: 768 }, 'oscuro');
  await prueba('A7', 'Oscuro PC: calculadora e Iniciación', async () => {
    await ir(page, '#/evolucion/ahorro'); await cap(page, 'calc-pc-oscuro');
    await ir(page, '#/iniciacion'); ok(await page.$('.ah-tec'), 'sin tarjeta'); await cap(page, 'iniciacion-pc-oscuro');
  });
  await ctx.close();
}
for (const tema of ['claro', 'oscuro']) {
  const { page, ctx } = await abrir({ width: 390, height: 844 }, tema, true);
  await prueba('A8' + tema[0], `Móvil ${tema}: calculadora en una columna sin desbordar`, async () => {
    await ir(page, '#/evolucion/ahorro'); await cap(page, 'calc-movil-' + tema);
    const anchoDoc = await page.evaluate(() => document.documentElement.scrollWidth); ok(anchoDoc <= 392, 'ancho ' + anchoDoc);
    const cols = await page.$eval('.ah-usos', e => getComputedStyle(e).gridTemplateColumns.split(' ').length); ok(cols === 1, 'cols ' + cols);
    await ir(page, '#/iniciacion'); await cap(page, 'iniciacion-movil-' + tema);
  });
  await ctx.close();
}
/* Prueba inicial real (perfil nuevo que ya sabe escribir): tarjeta en la intro y frase en el resultado */
await prueba('A9', 'Alta: tarjeta en la intro de la prueba (no en principiantes) y frase tras la prueba', async () => {
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: CAPS ? 2 : 1 });
  const page = await ctx.newPage(); page.on('pageerror', e => errores.push(e.message));
  const alta = async sabe => {
    await page.goto(URL); await page.evaluate(() => localStorage.clear()); await page.goto(URL + '#/bienvenida'); await page.reload();
    await page.waitForSelector('#bNom'); await page.fill('#bNom', 'Ana');
    await page.check(`input[name=sabe][value=${sabe}]`, { force: true }); await page.click('#fBien button[type=submit]');
    await page.waitForSelector('#pGo');
  };
  await alta('no'); ok(!(await page.$('.ah-tec')), 'principiante con tarjeta');
  await alta('si'); ok(await page.$('#pIntro .ah-tec'), 'sin tarjeta'); await cap(page, 'prueba-intro-pc-claro');
  await page.click('#pGo'); await page.waitForSelector('#pEsc .txt');
  const t = await page.$eval('#pEsc .txt', e => e.textContent);
  for (const c of t) { if (await page.$('[data-a=sig]')) break; await page.keyboard.type(c); await page.waitForTimeout(150); }
  await page.waitForSelector('[data-a=sig]', { timeout: 40000 }); await page.waitForTimeout(300);
  const f = await page.$eval('.ah-frase', e => e.textContent); ok(/con 10 ppm más/.test(f), f); ok(!(await page.$('.ah-frase a')), 'enlace en el alta');
  await cap(page, 'prueba-resultado-pc-claro');
  await ctx.close();
  return f.trim();
});
await prueba('A10', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal}/${resultados.length} pruebas superadas`);
process.exit(mal ? 1 : 0);
