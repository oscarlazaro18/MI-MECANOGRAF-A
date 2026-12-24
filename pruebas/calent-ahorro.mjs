/* Pruebas del 21/12/2026: el Calentamiento respeta el modo de fallo (2.º error seguido bloquea) y
   aviso ocasional del tiempo ahorrado tras prácticas válidas.
   Uso: NODE_PATH=$(npm root -g) node pruebas/calent-ahorro.mjs  (puerto 8792; CAPTURAS=carpeta) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8792/index.html';
const CAPS = process.env.CAPTURAS || '';
const srv = spawn('python3', ['-m', 'http.server', '8792', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const res = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); res.push(true); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { res.push(false); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch(); const errores = [];
async function abrir(sabe = 'si', tema = 'claro', vp = { width: 1366, height: 768 }) {
  const ctx = await nav.newContext({ viewport: vp, deviceScaleFactor: CAPS ? 2 : 1 });
  const page = await ctx.newPage(); page.on('pageerror', e => errores.push(e.message));
  await page.goto(URL); await page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.calentamiento);
  await page.evaluate(([sabe, tema]) => {
    localStorage.clear(); MECA.alm.crear('Prueba'); MECA.alm.set('alta', { pruebas: 2, metas: true });
    const S = MECA.alm.ajustes(); S.sabe = sabe; S.tutorialVisto = true; S.tema = tema; MECA.alm.guardarAjustes(S);
    localStorage.setItem('meca2.tema', JSON.stringify(tema));
  }, [sabe, tema]);
  await page.reload(); await page.waitForFunction(() => window.MECA && MECA.vistas);
  return { page, ctx };
}
const ir = async (page, h) => { await page.evaluate(h => { location.hash = '#/x'; location.hash = h; }, h); await page.waitForTimeout(500); };

{
  const { page, ctx } = await abrir();
  await ir(page, '#/practica/calentamiento');
  await page.waitForSelector('.calent .txt');
  await prueba('C1', 'Calentamiento: 2.º error seguido bloquea (solo 1 fallo con 6 teclas malas)', async () => {
    await page.keyboard.type('@@@@@@');
    const n = await page.$$eval('.calent .txt .no', l => l.length); ok(n === 1, 'fallos marcados: ' + n);
    const cur = await page.$eval('.calent .txt', e => e.querySelectorAll('.ok,.no').length); ok(cur === 1, 'avance: ' + cur);
  });
  await prueba('C2', 'Calentamiento: con la tecla correcta se sigue avanzando', async () => {
    const c = await page.evaluate(() => { const t = document.querySelector('.calent .txt'); const s = t.querySelector('.cur'); return s ? s.textContent : null; });
    ok(c, 'sin cursor'); await page.keyboard.type(c);
    const n = await page.$eval('.calent .txt', e => e.querySelectorAll('.ok,.no').length); ok(n === 2, 'avance ' + n);
  });
  await prueba('C3', 'Calentamiento: con modoFallo=seguir (ajuste del perfil) sí deja fallar', async () => {
    await page.evaluate(() => { const S = MECA.alm.ajustes(); S.modoFallo = 'seguir'; MECA.alm.guardarAjustes(S); });
    await ir(page, '#/practica/calentamiento'); await page.waitForSelector('.calent .txt');
    await page.keyboard.type('@@@@@@');
    const n = await page.$$eval('.calent .txt .no', l => l.length); ok(n === 6, 'fallos ' + n);
  });
  await ctx.close();
}

/* Aviso ocasional */
{
  const { page, ctx } = await abrir();
  const sesion = ppm => ({ seccion: 'practica', modo: 'texto', chars: ppm * 5, s: 60, ppm, bruto: ppm, prec: 96, err: 2, ks: ppm * 5 });
  await prueba('N1', 'aviso(): sale 1 de cada INTERVALO sesiones válidas, no antes', async () => {
    const r = await page.evaluate(() => {
      const U = MECA.util; const out = [];
      for (let i = 0; i < 12; i++) out.push(!!MECA.ahorro.aviso({ id: U.uid(), t: Date.now(), dia: U.dia(new Date()), seccion: 'practica', modo: 'texto', chars: 200, s: 60, ppm: 40, bruto: 40, prec: 96, err: 2, ks: 200 }));
      return [MECA.ahorro.INTERVALO, out];
    });
    const I = r[0]; ok(r[1].filter(Boolean).length === Math.floor(12 / I), 'veces ' + r[1].join()); ok(r[1][I - 1] && !r[1][0], 'primera salida en la nº ' + I);
    return `cada ${I}: ${r[1].map(Number).join('')}`;
  });
  await prueba('N2', 'aviso(): no sale con sesión corta, lenta o inválida, ni «No más avisos»', async () => {
    const r = await page.evaluate(() => {
      MECA.alm.set('ahorro', {}); const b = { id: 'x', t: Date.now(), dia: MECA.util.dia(new Date()), seccion: 'practica', modo: 'texto', chars: 200, s: 60, ppm: 40, bruto: 40, prec: 96, err: 2, ks: 200 };
      const corta = MECA.ahorro.aviso(Object.assign({}, b, { s: 10 }));
      const lenta = MECA.ahorro.aviso(Object.assign({}, b, { ppm: 5 }));
      MECA.alm.set('ahorro', { n: 99, ult: 0, ocasional: false });
      const apagado = MECA.ahorro.aviso(b);
      return [corta, lenta, apagado];
    });
    ok(r.every(x => x === ''), JSON.stringify(r));
  });
  await prueba('N3', 'aviso(): nada para principiantes', async () => {
    const r = await page.evaluate(() => { const S = MECA.alm.ajustes(); S.sabe = 'no'; MECA.alm.guardarAjustes(S); MECA.alm.set('ahorro', { n: 99, ult: 0 });
      return MECA.ahorro.aviso({ id: 'y', t: Date.now(), dia: MECA.util.dia(new Date()), seccion: 'practica', modo: 'texto', chars: 200, s: 60, ppm: 40, bruto: 40, prec: 96, err: 2, ks: 200 }); });
    ok(r === '', 'salió');
  });
  await ctx.close();
}
{
  const { page, ctx } = await abrir();
  await prueba('N4', 'En una práctica real sale en la nota, con enlace, y ✕ la cierra', async () => {
    await page.evaluate(() => MECA.alm.set('ahorro', { n: 9, ult: 0 }));
    await ir(page, '#/practica'); await page.waitForTimeout(300);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(x => /Texto al azar/i.test(x.textContent)); b && b.click(); });
    await page.waitForSelector('.esc .txt', { timeout: 8000 });
    const t = await page.$eval('.esc .txt', e => e.textContent);
    for (const c of t) { if (await page.$('[data-a=rep]')) break; await page.keyboard.type(c); await page.waitForTimeout(110); }
    await page.waitForSelector('[data-a=rep]', { timeout: 60000 }); await page.waitForTimeout(300);
    const f = await page.$eval('.ah-frase', e => e.textContent).catch(() => ''); ok(/ahorrar/.test(f), 'sin aviso: ' + f);
    ok(await page.$('.ah-frase a[href="#/evolucion/ahorro"]'), 'sin enlace');
    if (CAPS) await page.screenshot({ path: path.join(CAPS, 'aviso-pc-claro.png') });
    await page.click('.ah-frase .ah-x'); ok(!(await page.$('.ah-frase')), 'no se cerró');
    return f.trim();
  });
  await ctx.close();
}
await prueba('Z', 'Sin errores de JavaScript', async () => ok(!errores.length, errores.join(' | ')));
await nav.close(); srv.kill();
const mal = res.filter(x => !x).length; console.log(`\n${res.length - mal}/${res.length} pruebas superadas`); process.exit(mal ? 1 : 0);
