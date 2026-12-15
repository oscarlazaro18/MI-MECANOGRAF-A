/* Pruebas de la fase 2. Uso: NODE_PATH=$(npm root -g) node pruebas/fase2.mjs  (servidor local en el puerto 8769) */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8769/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8769', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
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

/* ================= Incremento 1: análisis ================= */
await prueba('M03', 'Regularidad: constante = 100; alternar 20/60 < constante 40; <6 tramos = sin dato', async () => {
  const r = await page.evaluate(() => { const R = MECA.analisis.regularidad; return [R(Array(6).fill(40)), R([20, 60, 20, 60, 20, 60]), R([40, 40, 40]), R(Array(6).fill(0))]; });
  ok(r[0] === 100 && r[1] < 100 && r[2] === null && r[3] === null, JSON.stringify(r));
});
await prueba('M08', '«casa» frente a «caxa»: sustitución s → x y botón para practicar esas palabras', async () => {
  await motor({ texto: 'casa mesa', fallo: 'seguir' });
  await page.keyboard.type('caxa mesa'); await page.waitForFunction(() => window.__res);
  const r = await page.evaluate(() => { const d = __res.desglose; const h = MECA.motorUI.htmlResultado(__res); return { d, h: /s → x en «casa»/.test(h), b: /data-a="intento"/.test(h) }; });
  ok(r.d.sustituidos === 1 && r.d.lista[0].palabra === 'casa' && r.d.escritos === 9 && r.d.omitidos === 0 && r.h && r.b, JSON.stringify(r));
});
await prueba('T01', 'La repetición reconstruye el mismo resultado sin guardar otra sesión', async () => {
  await motor({ texto: 'el perro corre por la playa', fallo: 'segundo' });
  for (const k of 'el perrx'.split('')) { await page.keyboard.type(k); await page.waitForTimeout(25); }
  await page.keyboard.press('Backspace'); await page.waitForTimeout(40);
  await page.keyboard.type('o corre por la plaxya', { delay: 20 }); await page.waitForFunction(() => window.__res);
  const n0 = await page.evaluate(() => MECA.alm.sesiones().length);
  await page.evaluate(() => { MECA.repeticion.abrir(__res.rep); MECA.repeticion.instantaneo(); });
  const r = await page.evaluate(() => ({ u: MECA.repeticion.ultimoResultado, o: __res.rep.original, n: MECA.alm.sesiones().length, ctrl: ['pausa', 'vel', 'err'].every(a => document.querySelector(`dialog.repeticion [data-a=${a}]`)) }));
  await page.evaluate(() => document.querySelector('dialog.repeticion [data-a=cerrar]').click());
  ok(r.u && r.u.igual && r.n === n0 && r.ctrl, JSON.stringify(r));
});
await prueba('T01', 'Se puede desactivar la grabación', async () => {
  await page.evaluate(() => { const S = MECA.alm.ajustes(); S.repeticion = false; MECA.alm.guardarAjustes(S); });
  await motor({ texto: 'hola' }); await page.keyboard.type('hola'); await page.waitForFunction(() => window.__res);
  const r = await page.evaluate(() => !!__res.rep);
  await page.evaluate(() => { const S = MECA.alm.ajustes(); S.repeticion = true; MECA.alm.guardarAjustes(S); });
  ok(!r, 'sigue grabando');
});
await prueba('M02', 'Cursor de ritmo a 40 ppm: 100 caracteres en 30 s y se detiene en pausa', async () => {
  const c2 = await nav.newContext(); const p2 = await c2.newPage();
  await p2.clock.install({ time: new Date('2026-12-15T10:00:00') });
  await p2.goto(URL); await listo(p2); await p2.clock.runFor(1000);
  await p2.evaluate(() => { localStorage.clear(); MECA.alm.crear('R', {}); });
  await motor({ texto: 'palabra '.repeat(80).trim(), ritmoPpm: 40, inactividad: 0 }, p2);
  await p2.keyboard.press('p'); await p2.clock.runFor(30000);
  const i1 = await p2.evaluate(() => [...document.querySelectorAll('#pz .c')].findIndex(s => s.classList.contains('ritmo')));
  await p2.keyboard.press('Escape'); await p2.clock.runFor(10000);
  const i2 = await p2.evaluate(() => [...document.querySelectorAll('#pz .c')].findIndex(s => s.classList.contains('ritmo')));
  const real = await p2.evaluate(() => __m.estado().pos); await c2.close();
  ok(Math.abs(i1 - 100) <= 1 && i2 === i1 && real === 1, `a los 30 s: ${i1}; tras pausa: ${i2}; cursor real: ${real}`);
});

/* ================= Incremento 2: ejercicios ================= */
const generar = (modo, aj, n = 200, extra = {}) => page.evaluate(([modo, aj, n, extra]) => { const g = MECA.gen.flujo(modo, Object.assign({}, MECA.alm.AJUSTES_DEF, aj), extra); return Array.from({ length: n }, g); }, [modo, aj, n, extra]);
await prueba('K07', 'Palabras inventadas pronunciables, que no están en el diccionario', async () => {
  const w = await generar('inventadas', {}, 60);
  const r = await page.evaluate(w => { const D = new Set(MECA.gen.diccionario()); return { reales: w.filter(x => D.has(x)), raras: w.filter(x => !/^([bcdfglmnprstvñz]|br|pl|tr|cr|gr|bl|pr|dr)?([aeiou]([bcdfglmnprstvñz]|br|pl|tr|cr|gr|bl|pr|dr))*[aeiou][nsrl]?$/.test(x)) }; }, w);
  ok(!r.reales.length && !r.raras.length, JSON.stringify(r).slice(0, 200));
});
await prueba('K07', 'Con pocas letras no entra en bucle', async () => {
  const r = await page.evaluate(() => [MECA.gen.pseudo('a'), MECA.gen.pseudo('sa')]); ok(r.every(Boolean), JSON.stringify(r));
});
await prueba('K08', 'Repetir ×2 duplica cada palabra; 0 % no añade mayúsculas ni signos', async () => {
  const w = await generar('palabras', { repPalabra: 2, capsPct: 0, punctPct: 0, caps: true, punct: true }, 100);
  const pares = w.every((x, i) => i % 2 || x === w[i + 1]);
  ok(pares && !w.some(x => /[A-ZÁÉÍÓÚÑ,.;:¿?¡!]/.test(x)), w.slice(0, 8).join(' '));
});
await prueba('K10', 'Cambiar de lenguaje cambia los ejercicios y los signos', async () => {
  const h = (await generar('codigo', { lenguaje: 'html' }, 80)).join(' '), p = (await generar('codigo', { lenguaje: 'py' }, 80)).join(' ');
  ok(/</.test(h) && !/def /.test(h) && /def|import|for/.test(p) && !/<\w/.test(p), h.slice(0, 60) + ' | ' + p.slice(0, 60));
});
await prueba('K11', 'Serie de cifras: solo dígitos, con la longitud elegida', async () => {
  const w = await generar('cifras', { cifrasLong: 6 }, 50); ok(w.every(x => /^\d{6}$/.test(x)), w.slice(0, 5).join(' '));
});
await prueba('M05', '«Sin fallos» termina en el primer error; «Palabra perfecta» al confirmar una palabra errónea', async () => {
  await motor({ texto: 'casa mesa silla', fallo: 'seguir', reto: { tipo: 'sinfallos' } });
  await page.keyboard.type('cx'); await page.waitForFunction(() => window.__res);
  const a = await page.evaluate(() => ({ pos: __res.chars, m: __res.motivoFin }));
  await motor({ texto: 'casa mesa silla', fallo: 'seguir', reto: { tipo: 'perfecta' } });
  await page.keyboard.type('caxa'); const sigue = await page.evaluate(() => !window.__res);
  await page.keyboard.type(' '); await page.waitForFunction(() => window.__res);
  const b = await page.evaluate(() => __res.motivoFin);
  ok(a.pos === 2 && /fallo/i.test(a.m) && sigue && /palabra/i.test(b), JSON.stringify({ a, sigue, b }));
});
await prueba('M06', 'Mínimos con periodo de gracia: la primera pulsación no suspende; después muestra umbral y motivo', async () => {
  const c2 = await nav.newContext(); const p2 = await c2.newPage();
  await p2.clock.install({ time: new Date('2026-12-15T10:00:00') }); await p2.goto(URL); await listo(p2); await p2.clock.runFor(1000);
  await p2.evaluate(() => { localStorage.clear(); MECA.alm.crear('R', {}); });
  await motor({ texto: 'palabra '.repeat(50).trim(), inactividad: 0, reto: { tipo: 'minimos', ppm: 30 } }, p2);
  await p2.keyboard.press('p'); await p2.clock.runFor(5000);
  const antes = await p2.evaluate(() => !window.__res && /mínimo 30 ppm/.test(document.querySelector('#pz .hint').textContent));
  await p2.clock.runFor(6000); const m = await p2.evaluate(() => window.__res && __res.motivoFin); await c2.close();
  ok(antes && /30 ppm/.test(m), JSON.stringify({ antes, m }));
});
await prueba('M07', 'Mayús contraria: A con Mayús derecha pasa; con la izquierda es error (y se puede desactivar)', async () => {
  await motor({ texto: 'AA', fallo: 'seguir', mayusOpuesta: true });
  await page.keyboard.down('ShiftRight'); await page.keyboard.press('KeyA'); await page.keyboard.up('ShiftRight');
  await page.keyboard.down('ShiftLeft'); await page.keyboard.press('KeyA'); await page.keyboard.up('ShiftLeft');
  await page.waitForFunction(() => window.__res); const r = await page.evaluate(() => [__res.correctas, __res.err]);
  await motor({ texto: 'A', mayusOpuesta: false }); await page.keyboard.down('ShiftLeft'); await page.keyboard.press('KeyA'); await page.keyboard.up('ShiftLeft');
  await page.waitForFunction(() => window.__res); const off = await page.evaluate(() => __res.correctas);
  ok(r[0] === 1 && r[1] === 1 && off === 1, JSON.stringify({ r, off }));
});
await prueba('O02', 'Alfabeto: 27 letras con la Ñ entre N y O, récord por variante y fuera de las marcas generales', async () => {
  await preparar({ rapMode: 'alfabeto', alfabeto: 'es' });
  await page.goto(URL + '#/practica/rapidos'); await page.waitForTimeout(300);
  const t = await page.evaluate(() => MECA.motorActivo.estado().text);
  await page.keyboard.type(t, { delay: 15 }); await page.waitForTimeout(300);
  const r = await page.evaluate(() => { const s = MECA.alm.sesiones(); return { n: s.filter(h => h.seccion === 'alfabeto' && h.modo === 'es').length, mejor: MECA.validez.mejor(s).ppm, corta: MECA.validez.mejorCorta(s).ppm, rec: /Récord con Ñ/.test(document.querySelector('.res').textContent) }; });
  ok(t === 'abcdefghijklmnñopqrstuvwxyz' && t.length === 27 && r.n === 1 && r.mejor === null && r.corta === null && r.rec, JSON.stringify({ t, r }));
});

/* ================= Incremento 3: ayuda y aspecto ================= */
await prueba('M11', 'Avisos de pulsación, error y fin de tiempo por separado; en silencio no suena nada', async () => {
  await preparar({ sound: true, sVol: 40, sTeclas: false, sError: false, sFin: false });
  await page.keyboard.press('Shift');
  await motor({ texto: 'ab', fallo: 'seguir' }); const n0 = await page.evaluate(() => MECA.sonido.sonados || 0);
  await page.keyboard.type('xb'); await page.waitForFunction(() => window.__res);
  const n1 = await page.evaluate(() => MECA.sonido.sonados || 0);
  await page.evaluate(() => { const S = MECA.alm.ajustes(); S.sError = true; MECA.alm.guardarAjustes(S); MECA.sonido.olvidar(); });
  await motor({ texto: 'ab', fallo: 'seguir' }); await page.keyboard.type('xb'); await page.waitForFunction(() => window.__res);
  const n2 = await page.evaluate(() => MECA.sonido.sonados || 0);
  await page.evaluate(() => { const S = MECA.alm.ajustes(); S.sound = false; MECA.alm.guardarAjustes(S); MECA.sonido.olvidar(); MECA.sonido.tecla(true); MECA.sonido.fin(); });
  const n3 = await page.evaluate(() => MECA.sonido.sonados || 0);
  ok(n1 === n0 && n2 === n1 + 1 && n3 === n2, JSON.stringify({ n0, n1, n2, n3 }));
});
await prueba('M09', 'Una sola línea que se desliza, con las próximas palabras resaltadas', async () => {
  await preparar({ desplaza: 'continuo', proximas: true });
  await motor({ texto: 'el perro de mi vecino corre cada tarde por la orilla del río y vuelve cansado a casa', fallo: 'seguir' });
  await page.keyboard.type('el perro de mi vecino corre cada tarde por la ');
  const r = await page.evaluate(() => { const sp = [...document.querySelectorAll('#pz .c')]; const tops = new Set(sp.map(x => x.offsetTop)); const cur = document.querySelector('#pz .c.cur').getBoundingClientRect(), v = document.querySelector('#pz .view').getBoundingClientRect(); return { lineas: tops.size, dentro: cur.left >= v.left && cur.right <= v.right, prox: [...document.querySelectorAll('#pz .w.siguiente')].map(w => w.textContent) }; });
  ok(r.lineas === 1 && r.dentro && r.prox.join(' ') === 'orilla del', JSON.stringify(r));
});
await prueba('M10', 'Otra tipografía, espacios con punto y letra equivocada encima; se conserva por perfil', async () => {
  await preparar({ vista: { fuente: 'atkinson', espacios: true, fantasma: 'arriba' } });
  await page.evaluate(() => MECA.aplicarAjustes());
  await motor({ texto: 'ñá ¿qué? sí', fallo: 'seguir' }); await page.keyboard.type('x');
  const r = await page.evaluate(() => { const sp = [...document.querySelectorAll('#pz .c')]; const el = document.documentElement; return { anchos: sp.every(s => s.getBoundingClientRect().width > 0), linea: new Set(sp.map(s => s.offsetTop)).size, punto: getComputedStyle(sp[2], '::after').content, fant: el.dataset.fant, fuente: getComputedStyle(document.querySelector('#pz .txt')).fontFamily }; });
  const otro = await page.evaluate(() => { const A = MECA.alm, p1 = A.activoId(); A.crear('Otro'); const v = A.ajustes().vista; A.cambiar(p1); return v; });
  ok(r.anchos && r.linea === 1 && /·/.test(r.punto) && r.fant === 'arriba' && /Atkinson/i.test(r.fuente) && !otro, JSON.stringify({ r, otro }));
});
await prueba('T03', 'Voz: lee la palabra siguiente con voz española local; sin ella no habla y avisa', async () => {
  const instalar = locales => page.evaluate(locales => {
    window.__dichos = [];
    const fake = { getVoices: () => [{ lang: 'es-ES', localService: locales, name: 'Prueba' }, { lang: 'en-US', localService: true, name: 'En' }], speak: u => __dichos.push(u.text), cancel() { }, addEventListener() { } };
    Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
  }, locales);
  await preparar({ voz: true }); await instalar(true);
  await motor({ texto: 'hola perro azul' }); await page.keyboard.type('hola ');
  const a = await page.evaluate(() => __dichos.slice());
  await instalar(false); await motor({ texto: 'hola perro' }); await page.keyboard.type('hola '); await page.waitForTimeout(50);
  const b = await page.evaluate(() => ({ d: __dichos.length, aviso: document.querySelector('#pz .hint').textContent }));
  ok(a.join() === 'hola,perro' && b.d === 0 && /voz/.test(b.aviso), JSON.stringify({ a, b }));
});
await prueba('OFF', 'Todas las opciones nuevas vienen desactivadas de serie (salvo la repetición temporal)', async () => {
  const r = await page.evaluate(() => { const D = MECA.alm.AJUSTES_DEF; return [D.ritmoCursor, D.mayusOpuesta, D.desplaza, D.proximas, D.voz, D.reto || '', D.repPalabra || 1]; });
  ok(JSON.stringify(r) === '["no",false,"lineas",false,false,"",1]', JSON.stringify(r));
});

await prueba('REG', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.slice(0, 3).join(' | ')); });
await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal} de ${resultados.length} pruebas superadas.`);
process.exit(mal ? 1 : 0);
