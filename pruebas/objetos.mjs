/* Pruebas de la ampliación del armario del pulpo (fondos, espalda, estampados, mano, compañeros y más).
   Uso: NODE_PATH=$(npm root -g) node pruebas/objetos.mjs  (puerto 8783). Con CAPTURAS=carpeta guarda capturas. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8783/index.html', CAP = process.env.CAPTURAS;
const srv = spawn('python3', ['-m', 'http.server', '8783', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const res = [];
async function prueba(id, nombre, fn) {
  try { const x = await fn(); res.push(true); console.log(`OK    ${id} ${nombre}${x ? ' · ' + x : ''}`); }
  catch (e) { res.push(false); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch();
async function pagina(w, h, tema) {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: CAP ? 2 : 1 });
  const page = await ctx.newPage(); page.errores = []; page.on('pageerror', e => page.errores.push(e.message));
  await page.goto(URL); await page.waitForFunction(() => window.MECA && MECA.avatar && MECA.vistas && MECA.vistas.perfil);
  await page.evaluate(t => { localStorage.clear(); localStorage.setItem('meca2.tema', JSON.stringify(t)); MECA.alm.crear('Prueba', {}); MECA.alm.set('alta', { saltado: true }); const S = MECA.alm.ajustes(); S.tema = t; MECA.alm.guardarAjustes(S); }, tema);
  await page.reload(); await page.waitForFunction(() => window.MECA && MECA.avatar);
  return page;
}
const page = await pagina(1280, 800, 'claro');

await prueba('B1', 'más de 100 objetos y todos tienen dibujo, nombre y requisito válido', async () => {
  const r = await page.evaluate(() => {
    const c = MECA.datos.config.avatar, T = MECA.avatar.TIPOS, D = MECA.avatar.DIBUJO, mal = [], ids = new Set();
    const REQ = ['nivel', 'lecciones', 'estrellas3', 'niveles', 'finales', 'racha', 'ppm', 'juegos', 'retos', 'paseFacil', 'paseMedio', 'paseDificil'];
    let n = 0;
    Object.keys(T).forEach(t => (c[t] || []).forEach(o => {
      n++; const k = t + ':' + o.id; if (ids.has(k)) mal.push('repetido ' + k); ids.add(k);
      if (!o.nombre) mal.push('sin nombre ' + k);
      if (t !== 'colores' && !(D[t] && D[t][o.id])) mal.push('sin dibujo ' + k);
      if (o.req && !REQ.includes(Object.keys(o.req)[0])) mal.push('req ' + k);
    }));
    return { n, mal };
  });
  ok(!r.mal.length, r.mal.join(', ')); ok(r.n >= 100, 'solo ' + r.n); return r.n + ' objetos';
});
await prueba('B2', 'cada dibujo es SVG válido (sin errores al pintarlo)', async () => {
  const mal = await page.evaluate(() => {
    const D = MECA.avatar.DIBUJO, out = [];
    Object.keys(D).forEach(t => Object.keys(D[t]).forEach(id => {
      const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${D[t][id]('#f0532d')}</svg>`, 'image/svg+xml');
      if (doc.querySelector('parsererror')) out.push(t + ':' + id);
    }));
    return out;
  });
  ok(!mal.length, mal.join(', '));
});
await prueba('B3', 'las capas nuevas salen en su sitio: fondo y espalda detrás, estampado sobre la cabeza, mano y compañero delante', async () => {
  const r = await page.evaluate(() => {
    const g = { color: 'naranja', fondos: 'noche', espalda: 'capa', estampados: 'lunares', mano: 'balon', mascotas: 'perrito', gorros: 'mago' };
    const div = document.createElement('div'); div.innerHTML = MECA.pulpo(MECA.avatar.opciones(g));
    const hijos = [...div.querySelector('svg').children].map(e => e.getAttribute('class') || e.tagName);
    const i = c => hijos.findIndex(x => String(x).includes(c));
    return { fondo: i('p-fondo'), tent: i('tent'), cab: i('cabeza'), masc: i('p-masc'), n: hijos.length };
  });
  ok(r.fondo >= 0 && r.fondo < r.tent && r.tent < r.cab && r.masc > r.cab, JSON.stringify(r));
});
await prueba('B4', 'sin practicar casi todo está bloqueado; al llegar a 2 lecciones sale el pececito', async () => {
  await page.evaluate(() => MECA.avatar.comprobar());
  let l = await page.evaluate(() => [...MECA.avatar.estado().libres]); ok(!l.includes('mascotas:pez'), 'pez antes de tiempo');
  await page.evaluate(() => { const pr = MECA.progreso.get(); pr.lecciones = { a: { estrellas: 1 }, b: { estrellas: 1 } }; MECA.alm.set('progreso', pr); MECA.avatar.comprobar(); });
  l = await page.evaluate(() => [...MECA.avatar.estado().libres]); ok(l.includes('mascotas:pez'), 'sin pez');
});
await prueba('B5', 'armario por pestañas: 10 pestañas con contador, una parte a la vista cada vez', async () => {
  await page.goto(URL + '#/perfil/pulpo'); await page.waitForSelector('.arm-pest .chip');
  const n = await page.$$eval('.arm-pest .chip', b => b.map(x => x.textContent.trim()));
  ok(n.length === 10, n.join(' | ')); ok(n.every(t => /\d+\/\d+/.test(t)), 'contador');
  await page.click('.arm-pest .chip[data-p="mascotas"]');
  const ids = await page.$$eval('.arm-panel .obj', b => b.map(x => x.dataset.t)); ok(ids.length === 9 && ids.every(t => t === 'mascotas'), ids.join());
  ok(/de \d+ cosas para tu pulpo/.test(await page.textContent('.arm-resumen')), 'resumen');
  return n.join(' | ');
});
await prueba('B6', 'ponerse y quitarse un compañero desde el armario', async () => {
  await page.click('.arm-panel .obj[data-id="pez"]');
  ok(await page.evaluate(() => MECA.alm.get('avatar', {}).mascotas === 'pez'), 'no puesto');
  ok(await page.$('.armario-prev .p-masc'), 'no se ve en la vista previa');
  await page.click('.arm-panel .obj[data-id="pez"]');
  ok(await page.evaluate(() => !MECA.alm.get('avatar', {}).mascotas), 'no quitado');
});
await prueba('B7', '«Al azar» solo usa lo desbloqueado y «Quitar todo» lo deja limpio', async () => {
  for (let i = 0; i < 6; i++) await page.click('#armAzar');
  const r = await page.evaluate(() => { const g = MECA.alm.get('avatar', {}), l = MECA.avatar.estado().libres; return Object.keys(MECA.avatar.TIPOS).filter(t => t !== 'colores' && g[t] && !l.has(t + ':' + g[t])); });
  ok(!r.length, 'bloqueado puesto: ' + r.join());
  await page.click('#armQuitar');
  ok(await page.evaluate(() => { const g = MECA.alm.get('avatar', {}); return Object.keys(MECA.avatar.TIPOS).every(t => t === 'colores' || !g[t]); }), 'quedan cosas');
});
await prueba('B8', 'el botón «Ponérselo» del aviso se lo pone y abre su pestaña', async () => {
  await page.goto(URL + '#/inicio');
  await page.evaluate(() => { const j = MECA.alm.get('juegos', { partidas: 0 }); j.partidas = 10; MECA.alm.set('juegos', j); });
  await page.waitForFunction(() => { const p = document.getElementById('premio'); return p && p.classList.contains('on') && /Balón de fútbol|Rosa chicle/.test(p.textContent); }, null, { timeout: 8000 });
  await page.waitForTimeout(400); const t = await page.textContent('#premio'); ok(/Balón de fútbol|Rosa chicle/.test(t), t);
  await page.click('#premio a.btn'); await page.waitForSelector('.arm-pest .chip[aria-pressed="true"]');
  const g = await page.evaluate(() => MECA.alm.get('avatar', {})); const tab = await page.getAttribute('.arm-pest .chip[aria-pressed="true"]', 'data-p');
  ok(tab === 'colores' ? g.color !== 'naranja' : !!g[tab], tab + ' ' + JSON.stringify(g));
  return t.replace(/\s+/g, ' ').slice(0, 90);
});
await prueba('B9', 'sin errores de JavaScript', async () => { ok(!page.errores.length, page.errores.join(' | ')); });

if (CAP) {
  const todo = async (p, g, pest) => p.evaluate(([g, pest]) => {
    const libres = Object.keys(MECA.avatar.TIPOS).flatMap(t => (MECA.datos.config.avatar[t] || []).map(o => t + ':' + o.id));
    MECA.alm.set('avatar', Object.assign({}, MECA.alm.get('avatar', {}), g, { desbloq: libres }));
  }, [g, pest]);
  const look = { color: 'marino', fondos: 'atardecer', espalda: 'capa', estampados: 'lunares', mano: 'balon', mascotas: 'perrito', gorros: 'vikingo', gafas: null, cuello: 'blanquiazul' };
  for (const [w, h, tema, nom, pest] of [[1280, 800, 'claro', 'pc-claro', 'mascotas'], [1280, 800, 'oscuro', 'pc-oscuro', 'fondos'], [390, 844, 'claro', 'movil-claro', 'mano'], [390, 844, 'oscuro', 'movil-oscuro', 'espalda']]) {
    const p = await pagina(w, h, tema);
    await todo(p, tema === 'oscuro' ? { color: 'medianoche', fondos: 'galaxia', espalda: 'dragon', estampados: 'constelacion', mano: 'tridente', mascotas: 'dragoncito', gorros: 'halo', gafas: 'visor', cuello: 'medallon' } : look);
    await p.goto(URL + '#/perfil/pulpo'); await p.waitForSelector('.arm-pest .chip');
    await p.click(`.arm-pest .chip[data-p="${pest}"]`); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('tuPulpo').scrollIntoView());
    await p.screenshot({ path: path.join(CAP, `armario-${nom}.png`) });
    await p.goto(URL + '#/inicio'); await p.waitForTimeout(600); await p.evaluate(() => { const x = document.getElementById('premio'); x && x.classList.remove('on'); });
    await p.screenshot({ path: path.join(CAP, `inicio-${nom}.png`) });
    await p.context().close();
  }
  /* catálogo: todos los objetos dibujados, uno por pulpo */
  const p = await pagina(1400, 900, 'claro');
  await p.evaluate(() => {
    const c = MECA.datos.config.avatar, D = MECA.avatar.DIBUJO;
    document.body.innerHTML = '<div id="cat" style="display:grid;grid-template-columns:repeat(10,1fr);gap:18px 10px;padding:50px 20px;background:#fff"></div>';
    ['fondos', 'espalda', 'estampados', 'mano', 'mascotas', 'gorros', 'gafas', 'cuello'].forEach(t => Object.keys(D[t]).forEach(id => {
      const g = { color: 'naranja' }; g[t] = id;
      document.getElementById('cat').insertAdjacentHTML('beforeend', `<div style="text-align:center;font:12px sans-serif">${MECA.pulpo(MECA.avatar.opciones(g)).replace('<svg ', '<svg style="width:110px;overflow:visible" ')}<div>${t}:${id}</div></div>`);
    }));
  });
  await p.waitForTimeout(300); await p.screenshot({ path: path.join(CAP, 'catalogo.png'), fullPage: true });
}

await nav.close(); srv.kill();
const n = res.filter(Boolean).length; console.log(`\n${n}/${res.length} pruebas superadas`); process.exit(n === res.length ? 0 : 1);
