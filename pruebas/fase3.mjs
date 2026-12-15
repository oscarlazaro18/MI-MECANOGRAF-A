/* Pruebas de la fase 3. Uso: NODE_PATH=$(npm root -g) node pruebas/fase3.mjs  (servidor local en el puerto 8772) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8772/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8772', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const resultados = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); resultados.push([id, true]); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { resultados.push([id, false]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 720 } });
const page = await ctx.newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
const listo = p => p.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.vistas.practica);
async function preparar(aj = {}) {
  await page.goto(URL); await listo(page);
  await page.evaluate(aj => { localStorage.clear(); MECA.alm.crear('Prueba', { ajustes: aj }); MECA.alm.set('alta', { saltado: true }); }, aj);
  await page.goto(URL + '#/practica'); await page.reload(); await listo(page);
}
async function motor(op, p = page) {
  await p.evaluate(op => {
    window.__res = null; document.querySelector('main').innerHTML = '';
    let d = document.getElementById('pz'); if (d) d.remove(); d = document.createElement('div'); d.id = 'pz'; document.body.prepend(d);
    if (op.gen) { op.generador = MECA.gen.flujo(op.gen, MECA.alm.ajustes(), op.extra || {}); delete op.gen; }
    window.__m = MECA.Motor(d, Object.assign({ modo: 'texto', onFin: r => window.__res = r }, op)); window.__m.foco();
  }, op);
}
await preparar();

/* ================= Incremento A: contenidos ================= */
await prueba('K09', 'Libro: índice, avance y punto de reanudación por perfil', async () => {
  await page.goto(URL + '#/practica/libros'); await page.waitForTimeout(200);
  const ind = await page.evaluate(() => ({ idx: document.querySelectorAll('.libro details li').length, btn: document.querySelector('.libro .btn').textContent }));
  await page.goto(URL + '#/practica/libros/faro/0/0'); await page.waitForTimeout(200);
  const t = await page.evaluate(() => MECA.motorActivo.estado().text); await page.keyboard.type(t); await page.waitForTimeout(200);
  await page.goto(URL + '#/practica/libros'); await page.waitForTimeout(200);
  const r = await page.evaluate(() => { const b = document.querySelector('.libro .btn').textContent; const A = MECA.alm, p1 = A.activoId(); A.crear('Otro'); const o = A.get('libros', {}); A.cambiar(p1); return { b, otro: Object.keys(o).length }; });
  ok(ind.idx === 3 && /Empezar/.test(ind.btn) && /capítulo 1, párrafo 2/.test(r.b) && r.otro === 0, JSON.stringify({ ind, r }));
});
await prueba('M12', 'Citas: filtro por longitud e idioma, evita repetidas y muestra autor y procedencia', async () => {
  const r = await page.evaluate(() => {
    const C = MECA.citas, ses = [{ textoId: 'c-austen' }];
    const en = Array.from({ length: 10 }, () => C.elegir({ idioma: 'en', largo: '', evitar: true }, ses).id);
    const cortas = Array.from({ length: 10 }, () => C.elegir({ idioma: 'es', largo: 'corta', evitar: true }, []).texto.length);
    return { en: [...new Set(en)], cortas: Math.max(...cortas), todas: MECA.datos.citas.every(c => c.autor && c.fuente && c.idioma) };
  });
  await page.goto(URL + '#/practica/citas'); await page.waitForTimeout(200);
  const sub = await page.evaluate(() => document.querySelector('.titulo-texto').textContent);
  ok(!r.en.includes('c-austen') && r.cortas < 120 && r.todas && /—/.test(sub), JSON.stringify({ r, sub }));
});
await prueba('R02', 'Examen en inglés con marcas aparte del español', async () => {
  await page.goto(URL + '#/examen'); await page.waitForTimeout(200);
  await page.click('#xIdi [data-i=en]'); await page.click('#xGo');
  const t = await page.evaluate(() => MECA.motorActivo.estado().text.slice(0, 200));
  const r = await page.evaluate(() => { const V = MECA.validez, b = { seccion: 'examen', ks: 300, prec: 97, s: 60, sReal: 60, v: 2 }; const ses = [Object.assign({ ppm: 50, idioma: 'en' }, b), Object.assign({ ppm: 30, idioma: 'es' }, b)]; return [V.mejor(ses).ppm, V.mejor(ses, 'en').ppm]; });
  ok(/\b(the|and)\b/.test(t) && r[0] === 30 && r[1] === 50, JSON.stringify({ t: t.slice(0, 60), r }));
});
await prueba('BIB', 'Importar dos veces 3 textos válidos y 1 duplicado deja 3 nuevos; deshacer y exportar', async () => {
  await preparar();
  const r = await page.evaluate(() => {
    const B = MECA.biblio, csv = 'titulo;tema;texto\nUno;perros;"El perro corre, salta y ladra."\nDos;inventado;La casa del árbol.\nTres;musica;El balón entra.\nRepe;perros;"El perro corre, salta y ladra."';
    const a = B.anadir(B.parsear('lote.csv', csv)), b = B.anadir(B.parsear('lote.csv', csv));
    const n = B.lista().length, temas = B.lista().map(x => x.tema).join(), exp = JSON.parse(B.exportar()).length;
    const j = B.anadir(B.parsear('x.json', '[{"titulo":"J","texto":"Texto en JSON nuevo."}, "Otro texto suelto."]')); const u = B.deshacer();
    const t = B.parsear('x.txt', 'Primero.\n\nSegundo texto.\n\n\nTercero.').length;
    let mal = ''; try { B.parsear('x.json', 'alert(1)'); } catch (e) { mal = 'rechazado'; }
    return { a, b, n, temas, exp, j, u, fin: B.lista().length, t, mal };
  });
  ok(r.a === 3 && r.b === 0 && r.n === 3 && r.temas === 'perros,propio,musica' && r.exp === 3 && r.j === 2 && r.u === 2 && r.fin === 3 && r.t === 3 && r.mal, JSON.stringify(r));
});

/* ===== (aquí siguen los incrementos B y C) ===== */

await prueba('REG', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.slice(0, 3).join(' | ')); });
await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal} de ${resultados.length} pruebas superadas.`);
process.exit(mal ? 1 : 0);
