/* Pruebas de «Sin cursor», pulpo arrastrable (todas las páginas) y bocadillo de ppm.
   Uso: NODE_PATH=$(npm root -g) node pruebas/extras.mjs  (servidor local en el puerto 8775) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8775/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8775', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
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
const listo = p => p.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.inicio && MECA.pulpoArrastre);
async function preparar(aj = {}, ruta = '#/practica') {
  await page.goto(URL); await listo(page);
  await page.evaluate(aj => { localStorage.clear(); MECA.alm.crear('Prueba', { ajustes: aj }); MECA.alm.set('alta', { saltado: true }); }, aj);
  await page.goto(URL + ruta); await page.reload(); await listo(page); await page.waitForTimeout(150);
}
async function motor(op) {
  await page.evaluate(op => {
    window.__res = null; document.querySelector('main').innerHTML = '';
    let d = document.getElementById('pz'); if (d) d.remove(); d = document.createElement('div'); d.id = 'pz'; document.body.prepend(d);
    window.__m = MECA.Motor(d, Object.assign({ modo: 'texto', onFin: r => window.__res = r }, op)); window.__m.foco();
  }, op);
}
const LARGO = Array(40).fill('casa mesa perro gato').join(' ');

await prueba('SC1', 'Sin cursor: texto completo y quieto, sin cursor ni letra actual resaltada; aciertos y errores marcados', async () => {
  await preparar({ vista: { cursorModo: 'sin' } });
  await motor({ texto: LARGO, fallo: 'seguir' });
  await page.keyboard.type('casa mesa perro gato casa mesa perro gato casa mesa perro gato casa mesa perro gatx ');
  const r = await page.evaluate(() => {
    const v = document.querySelector('#pz .view'), t = document.querySelector('#pz .txt'), c = document.querySelector('#pz .c.cur');
    return { sincur: document.querySelector('#pz .box').classList.contains('sincur'), dentro: v.clientHeight >= t.scrollHeight - 2, tr: t.style.transform, antes: getComputedStyle(c, '::before').display,
      bgCur: getComputedStyle(c).backgroundColor, ok: getComputedStyle(document.querySelector('#pz .c.ok')).backgroundColor, no: !!document.querySelector('#pz .c.no') };
  });
  ok(r.sincur && r.dentro, 'el texto no se ve entero'); ok(!r.tr, 'el texto se ha desplazado: ' + r.tr);
  ok(r.antes === 'none', 'se ve el cursor'); ok(/rgba\(0, 0, 0, 0\)|transparent/.test(r.bgCur), 'letra actual resaltada');
  ok(!/rgba\(0, 0, 0, 0\)/.test(r.ok) && r.no, 'sin marcas de acierto/error');
});
await prueba('SC2', 'Texto en blanco: sin marcas, pero la precisión y los errores se cuentan igual', async () => {
  await preparar({ vista: { cursorModo: 'blanco' } });
  await motor({ texto: 'casa mesa', fallo: 'seguir' });
  await page.keyboard.type('caxa mesa'); await page.waitForFunction(() => window.__res);
  const r = await page.evaluate(() => {
    const cs = s => getComputedStyle(document.querySelector('#pz ' + s));
    return { okC: cs('.c.ok').color, noC: cs('.c.no').color, okB: cs('.c.ok').backgroundColor, noD: cs('.c.no').textDecorationLine, res: { err: __res.err, prec: __res.prec } };
  });
  ok(r.okC === r.noC && /rgba\(0, 0, 0, 0\)/.test(r.okB) && r.noD === 'none', 'quedan marcas: ' + JSON.stringify(r));
  ok(r.res.err === 1 && Math.round(r.res.prec) === 89, 'precisión mal: ' + JSON.stringify(r.res));
});
await prueba('SC3', 'Sin cursor con «parar en cada error» y pegado bloqueado', async () => {
  await preparar({ vista: { cursorModo: 'sin' } });
  await motor({ texto: 'casa', fallo: 'parar' });
  await page.keyboard.type('cx');
  let pos = await page.evaluate(() => __m.estado().pos); ok(pos === 1, 'avanzó tras el error: ' + pos);
  await page.evaluate(() => { const h = document.querySelector('#pz .hid'); h.value = 'asa'; h.dispatchEvent(new InputEvent('input', { inputType: 'insertFromPaste', data: 'asa' })); });
  pos = await page.evaluate(() => __m.estado().pos); ok(pos === 1, 'el pegado contó: ' + pos);
});
await prueba('SC4', 'El ajuste está en Perfil › Aspecto del texto y se guarda', async () => {
  await preparar({}, '#/perfil/aspecto');
  await page.selectOption('#pAsp select[data-sel=cursorModo]', 'blanco');
  const r = await page.evaluate(() => ({ d: document.documentElement.dataset.sincur, g: MECA.alm.ajustes().vista.cursorModo, n: document.querySelectorAll('#pAsp select[data-sel=cursorModo] option').length }));
  ok(r.d === 'blanco' && r.g === 'blanco' && r.n === 3, JSON.stringify(r));
  await page.selectOption('#pAsp select[data-sel=cursorModo]', 'normal');
  ok(!(await page.evaluate(() => document.documentElement.dataset.sincur)), 'no se quita');
});
await prueba('SC5', 'Con cursor (de serie) todo sigue igual', async () => {
  await preparar();
  await motor({ texto: LARGO });
  await page.keyboard.type('casa mesa perro gato casa mesa perro gato casa mesa perro gato casa mesa perro gato casa mesa ');
  const r = await page.evaluate(() => ({ s: document.querySelector('#pz .box').classList.contains('sincur'), tr: document.querySelector('#pz .txt').style.transform }));
  ok(!r.s && /translateY/.test(r.tr), JSON.stringify(r));
});

async function aInicio() { await preparar({}, '#/inicio'); await page.evaluate(() => { location.hash = '#/inicio'; }); await page.waitForSelector('.inicio .m-toque svg.pulpo', { timeout: 5000 }); }
const enVuelo = p => p.evaluate(() => MECA.pulpoArrastre.enVuelo());
const copia = p => p.evaluate(() => { const d = document.querySelector('.pa-vuelo'); if (!d) return null; const m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(d.style.transform); return { x: +m[1], y: +m[2], para: !!d.querySelector('.pa-paraca'), jets: d.querySelectorAll('.pa-jet').length, ojos: !!d.querySelector('.pa-ojos') }; });
async function arrastra(p, sel, dx, dy) {
  const b = await p.locator(sel).first().boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await p.mouse.move(x + dx, y + dy, { steps: 4 });
  return b;
}
await prueba('PA1', 'Pulpo de Inicio: se arrastra (copia flotante, el original invisible en su hueco) y al soltarlo por encima baja en paracaídas con ojos felices', async () => {
  await aInicio();
  const b = await arrastra(page, '.inicio .m-toque svg.pulpo', 200, -140); /* por encima de su sitio más de 0,6 × su alto */
  const c = await copia(page); /* margen: al pasar el ratón el pulpo crece un 4 % (:hover), y desde el 16/12 el de Inicio es más grande */
  const tol = 2 + b.width * 0.03;
  ok(c && Math.abs(c.x - b.x - 200) < tol && Math.abs(c.y - b.y + 140) < tol, 'no sigue al ratón: ' + JSON.stringify([b, c]));
  ok(await page.evaluate(() => document.querySelector('.inicio .m-toque svg.pulpo').classList.contains('pa-ausente')), 'el original sigue visible');
  await page.mouse.up(); await page.waitForTimeout(150);
  const r = await copia(page); ok(r && r.para && r.ojos && (await enVuelo(page)) === 'paraca', 'sin paracaídas: ' + JSON.stringify(r));
  ok(await page.evaluate(() => document.querySelector('.inicio .m-dice').hidden), 'soltar contó como mimo');
  await page.waitForFunction(() => !document.querySelector('.pa-vuelo'), null, { timeout: 6000 });
  ok(await page.evaluate(() => !document.querySelector('.pa-ausente')), 'el original no reaparece');
});
await prueba('PA2', 'Soltado a su altura vuelve con propulsores y estela de humo; soltado por debajo cae fuera y vuelve volando', async () => {
  await aInicio();
  await arrastra(page, '.inicio .m-toque svg.pulpo', 300, 10); await page.mouse.up(); await page.waitForTimeout(200);
  let c = await copia(page); ok(c && c.jets === 2 && !c.para, 'sin propulsores: ' + JSON.stringify(c));
  ok(await page.evaluate(() => document.querySelectorAll('.pa-humo').length > 0), 'sin humo');
  await page.waitForFunction(() => !document.querySelector('.pa-vuelo'), null, { timeout: 5000 });
  await arrastra(page, '.inicio .m-toque svg.pulpo', 100, 600); await page.mouse.up();
  await page.waitForTimeout(100); ok(['cae', 'fuera'].includes(await enVuelo(page)), 'no cae');
  await page.waitForFunction(() => MECA.pulpoArrastre.enVuelo() === 'jet', null, { timeout: 3000 });
  await page.waitForFunction(() => !document.querySelector('.pa-vuelo'), null, { timeout: 5000 });
});
await prueba('PA3', 'Un clic sin arrastrar sigue dando un mimo; el teclado y los botones siguen igual; Esc devuelve el pulpo', async () => {
  await aInicio();
  await page.click('.inicio .m-toque');
  ok(await page.evaluate(() => !document.querySelector('.inicio .m-dice').hidden), 'el clic no da mimo');
  await arrastra(page, '.inicio .m-toque svg.pulpo', 150, 80); await page.keyboard.press('Escape');
  ok((await enVuelo(page)) === 'jet', 'Esc no lo devuelve'); await page.mouse.up();
  await page.waitForFunction(() => !document.querySelector('.pa-vuelo'), null, { timeout: 5000 });
  await page.focus('.inicio .g-seguir .btn, .inicio .acts .btn'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => location.hash !== '#/inicio'), 'el botón principal no navega');
});
await prueba('PA4', 'Con «reducir movimiento» vuelve a su sitio al instante', async () => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await aInicio();
  await arrastra(page, '.inicio .m-toque svg.pulpo', 200, -100); await page.mouse.up();
  const r = await page.evaluate(() => ({ vuelo: !!document.querySelector('.pa-vuelo'), aus: !!document.querySelector('.pa-ausente') }));
  await page.emulateMedia({ reducedMotion: null });
  ok(!r.vuelo && !r.aus, JSON.stringify(r));
});
await prueba('PA5', 'Funciona en otras páginas (Minijuegos, Iniciación, Historias, Evolución) y no en la ficha de Salta rocas', async () => {
  const hechas = [];
  for (const ruta of ['#/juegos', '#/iniciacion', '#/historias', '#/evolucion']) {
    await preparar({}, ruta); await page.evaluate(r => { location.hash = r; }, ruta);
    await page.waitForSelector('main svg.pulpo', { timeout: 5000 });
    await arrastra(page, 'main svg.pulpo', 120, -120);
    ok(await copia(page), 'no se arrastra en ' + ruta); await page.mouse.up();
    await page.waitForFunction(() => !document.querySelector('.pa-vuelo'), null, { timeout: 6000 }); hechas.push(ruta);
  }
  await page.evaluate(() => { const d = document.createElement('div'); d.className = 'sr-pulpo'; d.style.cssText = 'position:fixed;left:300px;top:300px;width:80px'; d.innerHTML = MECA.pulpo({}); document.body.appendChild(d); });
  await arrastra(page, '.sr-pulpo svg.pulpo', 120, -120); ok(!(await copia(page)), 'arrastra la ficha del juego'); await page.mouse.up();
  return hechas.join(' ');
});
await prueba('PA6', 'Móvil: deslizar rápido sobre el pulpo no lo arrastra (scroll normal); mantener el dedo sí', async () => {
  const m = await nav.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
  const p = await m.newPage();
  await p.goto(URL); await listo(p);
  await p.evaluate(() => { localStorage.clear(); MECA.alm.crear('Prueba', {}); MECA.alm.set('alta', { saltado: true }); });
  await p.goto(URL + '#/inicio'); await p.reload(); await listo(p); await p.evaluate(() => { location.hash = '#/inicio'; }); await p.waitForSelector('.inicio .m-toque svg.pulpo', { timeout: 5000 });
  const cdp = await m.newCDPSession(p);
  const b = await p.locator('.inicio .m-toque svg.pulpo').boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const t = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  await t('touchStart', [{ x, y }]); await p.waitForTimeout(400); await t('touchMove', [{ x: x + 60, y: y + 50 }]);
  const lento = await copia(p); await t('touchEnd', []);
  await p.waitForFunction(() => !document.querySelector('.pa-vuelo'), null, { timeout: 6000 });
  await t('touchStart', [{ x, y }]); await t('touchMove', [{ x, y: y - 40 }]); await p.waitForTimeout(350); await t('touchMove', [{ x: x + 80, y: y - 80 }]);
  const rapido = await copia(p); await t('touchEnd', []);
  await m.close();
  ok(!rapido, 'deslizar lo arrastró'); ok(lento && Math.abs(lento.x - b.x - 60) < 2 && Math.abs(lento.y - b.y - 50) < 2, 'mantener no arrastra: ' + JSON.stringify(lento));
});

await prueba('PP1', 'Bocadillo de ppm al pasar el ratón por la cifra del resultado y al enfocarla con el teclado', async () => {
  await preparar();
  await motor({ texto: 'casa mesa' }); await page.keyboard.type('casa mesa'); await page.waitForFunction(() => window.__res);
  await page.evaluate(() => { document.getElementById('pz').innerHTML = MECA.motorUI.htmlResultado(__res); });
  await page.hover('#pz .big');
  let r = await page.evaluate(() => { const t = document.getElementById('ayuda-ppm'); return t && !t.hidden ? t.textContent : ''; });
  ok(/palabras por minuto/.test(r) && /entre 5/.test(r) && /espacios/.test(r), 'no sale: ' + r);
  await page.mouse.move(5, 700); await page.focus('#pz .big');
  r = await page.evaluate(() => { const t = document.getElementById('ayuda-ppm'); return !t.hidden && document.querySelector('#pz .big').getAttribute('aria-describedby'); });
  ok(r === 'ayuda-ppm', 'con teclado no sale');
  await page.keyboard.press('Escape'); ok(await page.evaluate(() => document.getElementById('ayuda-ppm').hidden), 'Esc no lo cierra');
});
await prueba('PP2', 'También en la cifra en vivo, en cpm y en cuadros de datos de lecciones («Velocidad … ppm»)', async () => {
  await preparar({ unidad: 'cpm' });
  await motor({ texto: 'casa mesa' });
  await page.hover('#pz [data-ayuda-ppm]');
  let r = await page.evaluate(() => document.getElementById('ayuda-ppm').textContent);
  ok(/caracteres por minuto/.test(r), 'no explica cpm: ' + r);
  await page.evaluate(() => { document.getElementById('pz').innerHTML = '<div class="facts"><div>Precisión<b>98%</b></div><div id="vel">Velocidad<b>21 ppm</b></div></div>'; });
  await page.hover('#vel');
  r = await page.evaluate(() => { const t = document.getElementById('ayuda-ppm'); return !t.hidden && t.textContent; });
  ok(/palabras por minuto/.test(r || ''), 'no sale en lecciones');
  await page.hover('#pz .facts > div:first-child');
  ok(await page.evaluate(() => document.getElementById('ayuda-ppm').hidden), 'sale donde no toca');
});

await prueba('OL1', 'Objetivo personalizado a 7 meses: se crea desde Evolución › Objetivos, con progreso y días restantes', async () => {
  await preparar({}, '#/evolucion/objetivos');
  await page.evaluate(() => { const h = MECA.alm.sesiones(); h.push({ dia: MECA.util.hoy(), s: 600, ppm: 31, prec: 96, ks: 900, seccion: 'practica' }); MECA.alm.set('sesiones', h); });
  await page.reload(); await listo(page); await page.evaluate(() => { location.hash = '#/evolucion/objetivos'; }); await page.waitForSelector('[data-lib-nuevo]', { timeout: 5000 });
  await page.click('[data-lib-nuevo]');
  await page.fill('.mt-libre-form [data-k=nombre]', 'Verano');
  await page.fill('.mt-libre-form [data-k=ppm]', '40'); await page.fill('.mt-libre-form [data-k=minutos]', '');
  await page.click('.mt-libre-form [data-plazo="7"]');
  await page.click('.mt-libre-form button[type=submit]');
  const r = await page.evaluate(() => { const m = MECA.metas.leer(); const M = m.libres[0]; const c = document.querySelector('.mt-tarjeta.libre'); return { n: m.libres.length, M, txt: c && c.textContent, esperado: MECA.metas.enMeses(7), pct: MECA.metas.progreso(M).pct }; });
  ok(r.n === 1 && r.M.ppm === 40 && r.M.minutos === null && r.M.fin === r.esperado, JSON.stringify(r.M));
  ok(/Verano/.test(r.txt) && /Quedan \d+ días/.test(r.txt) && /palabras por minuto/.test(r.txt) && !/Practicar/.test(r.txt), r.txt);
  ok(Math.abs(r.pct - 31 / 40) < 0.01, 'progreso mal: ' + r.pct);
});
await prueba('OL2', 'Editar, validar y borrar; se guarda en «metas» (entra en exportar) y no toca semana/mes', async () => {
  await page.click('[data-lib-ed]');
  await page.fill('.mt-libre-form [data-k=ppm]', ''); await page.fill('.mt-libre-form [data-k=minutos]', '');
  await page.click('.mt-libre-form button[type=submit]');
  ok(await page.isVisible('.mt-error'), 'no avisa si no se mide nada');
  await page.fill('.mt-libre-form [data-k=minutos]', '3000'); await page.click('.mt-libre-form [data-plazo="12"]');
  await page.click('.mt-libre-form button[type=submit]');
  let r = await page.evaluate(() => { const m = MECA.metas.leer(); return { M: m.libres[0], semana: m.semana, mes: m.mes, exp: JSON.stringify(MECA.alm.exportar ? MECA.alm.exportar() : '') }; });
  ok(r.M.minutos === 3000 && r.M.ppm === null && r.M.fin === await page.evaluate(() => MECA.metas.enMeses(12)), JSON.stringify(r.M));
  ok(r.semana === null && r.mes === null, 'tocó semana/mes');
  ok(!r.exp || r.exp.includes(r.M.id), 'no entra en la copia');
  await page.click('[data-lib-bo]'); await page.click('[data-lib-bo]');
  ok(await page.evaluate(() => MECA.metas.leer().libres.length === 0), 'no se borra');
});
await prueba('OL3', 'Al conseguirlo avisa y da XP según la duración', async () => {
  const r = await page.evaluate(() => {
    MECA.metas.guardarLibre({ nombre: 'Uno', ppm: 30, fin: MECA.metas.enMeses(7) });
    MECA.metas.comprobar();
    const m = MECA.metas.leer(); return { log: m.libres[0].logrado, xp: m.logrados.at(-1).xp, tot: MECA.metas.xpGanada() };
  });
  ok(r.log && r.xp > 1000 && r.tot === r.xp, JSON.stringify(r));
});

console.log(errores.length ? 'Errores JS: ' + errores.join(' | ') : 'Sin errores de JavaScript');
const bien = resultados.filter(x => x[1]).length;
console.log(`\n${bien} de ${resultados.length} pruebas superadas`);
await nav.close(); srv.kill();
process.exit(bien === resultados.length && !errores.length ? 0 : 1);
