/* Pruebas de regresión de la fase 0 (B01–B05 y definiciones numéricas).
   Uso: NODE_PATH=$(npm root -g) node pruebas/fase0.mjs   (necesita Playwright con Chromium; levanta un servidor local en el puerto 8765)
   Cada prueba imprime OK / FALLA. Sale con código 1 si alguna falla. */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); /* si no lo encuentra: NODE_PATH=$(npm root -g) */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'http://127.0.0.1:8765/index.html';
const srv = spawn('python3', ['-m', 'http.server', '8765', '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));

const resultados = [];
async function prueba(id, nombre, fn) {
  try { const extra = await fn(); resultados.push([id, nombre, true, extra || '']); console.log(`OK    ${id} ${nombre}${extra ? ' · ' + extra : ''}`); }
  catch (e) { resultados.push([id, nombre, false, e.message]); console.log(`FALLA ${id} ${nombre} · ${e.message.split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };

const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 720 }, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));

/* Página limpia con un perfil de prueba */
async function preparar(nombre = 'Prueba', ajustes = {}) {
  await page.goto(URL);
  await page.waitForFunction(() => window.MECA && MECA.alm && MECA.vistas && MECA.vistas.practica);
  await page.evaluate(([n, aj]) => { localStorage.clear(); MECA.alm.crear(n, { ajustes: aj }); }, [nombre, ajustes]);
  await page.goto(URL + '#/inicio'); await page.reload();
  await page.waitForFunction(() => window.MECA && MECA.vistas && MECA.vistas.practica && MECA.alm.activo());
}
/* Monta un motor suelto al final de la página */
async function motor(op) {
  await page.evaluate(op => {
    MECA.ir = () => { }; window.__res = null;
    const d = document.createElement('div'); d.id = 'pz'; document.body.prepend(d);
    document.querySelector('main').innerHTML = '';
    window.__m = MECA.Motor(d, Object.assign({ modo: 'texto', onFin: r => window.__res = r }, op));
    window.__m.foco();
  }, op);
}
const T = () => page.evaluate(() => { const t = __m.estado(); return { pos: t.pos, ks: t.ks, good: t.good, err: t.err }; });
const enfocado = () => page.evaluate(() => document.activeElement && document.activeElement.className);

await preparar();

/* ---------- Definiciones numéricas ---------- */
await prueba('DEF', '250 caracteres en 60 s = 50 palabras/min y 250 caracteres/min; 0 s sin dato', async () => {
  const r = await page.evaluate(() => { const V = MECA.validez; return [V.metricas(250, 60), V.metricas(10, 0), V.metricas(0, 0)]; });
  ok(r[0].ppm === 50 && r[0].cpm === 250, JSON.stringify(r[0])); ok(r[1].ppm === null && r[2].ppm === null, 'con 0 s debe salir sin dato');
});
await prueba('DEF', '0, 1, 59,9 y 60 s: solo 60 s reales con ≥90 % habilita la marca principal', async () => {
  const r = await page.evaluate(() => [0, 1, 59.9, 60].map(s => MECA.validez.vale({ v: 2, seccion: 'practica', s: Math.round(s), sReal: s, ks: 300, prec: 95, ppm: 50 }, 'marca')));
  ok(JSON.stringify(r) === '[false,false,false,true]', JSON.stringify(r));
});
await prueba('DEF', '«casa mesa» con «caxa» + 2 borrados: 9 correctos, 10/11, 90,9 %, 1 corregido', async () => {
  await motor({ texto: 'casa mesa', fallo: 'seguir' });
  await page.keyboard.type('caxa'); await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace');
  await page.keyboard.type('sa mesa');
  await page.waitForFunction(() => window.__res);
  const r = await page.evaluate(() => __res);
  ok(r.correctas === 9 && r.ks === 11 && r.prec === 90.9, `correctas ${r.correctas}, intentos ${r.ks}, precisión ${r.prec}`);
  ok(r.corregidos === 1 && r.pendientes === 0 && r.correcciones === 2, `corregidos ${r.corregidos}, pendientes ${r.pendientes}, correcciones ${r.correcciones}`);
});

/* ---------- B01 · Pegado ---------- */
await prueba('B01', 'Pegar en un ejercicio no suma caracteres', async () => {
  await motor({ texto: 'El niño pidió té.' });
  await page.evaluate(() => navigator.clipboard.writeText('El niño pidió té.'));
  await page.keyboard.press('Control+V'); await page.waitForTimeout(150);
  const t = await T(); ok(t.pos === 0 && t.ks === 0, `pos ${t.pos}, intentos ${t.ks}`);
});
await prueba('B01', 'Arrastrar texto al ejercicio no suma caracteres', async () => {
  await motor({ texto: 'El niño pidió té.' });
  await page.evaluate(() => {
    const h = document.querySelector('#pz .hid'); const dt = new DataTransfer(); dt.setData('text/plain', 'El niño');
    const ev = new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }); h.dispatchEvent(ev);
    if (!ev.defaultPrevented) { h.value = 'El niño'; h.dispatchEvent(new InputEvent('input', { inputType: 'insertFromDrop', data: 'El niño', bubbles: true })); }
  });
  const t = await T(); ok(t.pos === 0 && t.ks === 0, `pos ${t.pos}, intentos ${t.ks}`);
});
await prueba('B01', 'Pegar en Examen no avanza el cursor', async () => {
  await preparar();
  await page.goto(URL + '#/examen'); await page.click('#xGo');
  await page.evaluate(() => navigator.clipboard.writeText('hola que tal estas'));
  await page.keyboard.press('Control+V'); await page.waitForTimeout(150);
  const t = await page.evaluate(() => MECA.motorActivo.estado().pos); ok(t === 0, 'pos ' + t);
});
await prueba('B01', 'ñ, á, ü, ¿, ¡ y AltGr (@) se cuentan una sola vez', async () => {
  await preparar();
  await motor({ texto: 'ñá ü¿¡@' });
  await page.keyboard.type('ñá ü¿¡@');
  await page.waitForFunction(() => window.__res);
  const r = await page.evaluate(() => __res); ok(r.correctas === 7 && r.ks === 7, `correctas ${r.correctas}, intentos ${r.ks}`);
});
await prueba('B01', 'Tecla muerta / composición (´ + a = á) sin duplicar', async () => {
  await motor({ texto: 'áb' });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.imeSetComposition', { text: '´', selectionStart: 1, selectionEnd: 1 });
  await cdp.send('Input.insertText', { text: 'á' });
  await page.waitForTimeout(80);
  const t = await T(); ok(t.pos === 1 && t.ks === 1 && t.good === 1, JSON.stringify(t));
});
await prueba('B01', 'Una entrada de varios caracteres sin pegar sí cuenta (no es pegado por sí sola)', async () => {
  await motor({ texto: 'casa' });
  await page.evaluate(() => { const h = document.querySelector('#pz .hid'); h.value = 'ca'; h.dispatchEvent(new InputEvent('input', { inputType: 'insertText', data: 'ca', bubbles: true })); });
  const t = await T(); ok(t.pos === 2 && t.ks === 2, JSON.stringify(t));
});
await prueba('B01', 'Pegar en el editor de Mis textos sigue funcionando', async () => {
  await page.goto(URL + '#/practica/mistextos'); await page.click('#mTa');
  await page.evaluate(() => navigator.clipboard.writeText('Texto pegado.'));
  await page.keyboard.press('Control+V'); await page.waitForTimeout(100);
  ok((await page.inputValue('#mTa')).includes('Texto pegado.'), 'no se pegó');
});

/* ---------- B02 · Coherencia ---------- */
await prueba('B02', 'Una práctica de 1 s jamás eleva la marca principal (Gráficas y Resumen)', async () => {
  await preparar();
  await page.evaluate(() => {
    const U = MECA.util, d = U.hoy(), t = Date.now();
    MECA.alm.guardarSesiones([
      { id: 'a', t: t - 9e5, dia: d, seccion: 'practica', modo: 'texto', s: 1, ppm: 204, prec: 100, ks: 17, chars: 17 },
      { id: 'b', t: t - 8e5, dia: d, seccion: 'examen', modo: '1 min', s: 60, ppm: 31, prec: 95, ks: 170, chars: 160 },
      { id: 'c', t: t - 7e5, dia: d, seccion: 'practica', modo: 'texto', s: 30, ppm: 45, prec: 97, ks: 120, chars: 115 }]);
  });
  await page.goto(URL + '#/evolucion/graficas'); await page.waitForTimeout(300);
  const g = await page.evaluate(() => document.querySelector('main .tile.hi b')?.textContent);
  ok(g === '31', 'Gráficas muestra ' + g);
  const r = await page.evaluate(() => MECA.validez.mejor(MECA.alm.sesiones()).ppm); ok(r === 31, 'mejor() = ' + r);
});
await prueba('B02', 'Una práctica corta queda en su categoría separada', async () => {
  const r = await page.evaluate(() => MECA.validez.mejorCorta(MECA.alm.sesiones()).ppm); ok(r === 45, 'mejorCorta() = ' + r);
});
await prueba('B02', 'Las sesiones antiguas se conservan y se etiquetan', async () => {
  const r = await page.evaluate(() => [MECA.alm.sesiones().length, MECA.validez.etiqueta(MECA.alm.sesiones()[1])]);
  ok(r[0] === 3 && /antigu/i.test(r[1]), JSON.stringify(r));
});

/* ---------- B03 · Teclado ---------- */
await prueba('B03', 'Tab sale del campo sin reiniciar y Mayús+Tab vuelve', async () => {
  await preparar();
  await motor({ texto: 'hola mundo' });
  await page.keyboard.type('hol');
  await page.keyboard.press('Tab');
  const fuera = await enfocado(); const t = await T();
  ok(fuera !== 'hid' && t.pos === 3, `foco ${fuera}, pos ${t.pos}`);
  await page.keyboard.press('Shift+Tab');
  ok((await enfocado()) === 'hid', 'Mayús+Tab no vuelve al campo: ' + await enfocado());
  ok((await T()).pos === 3, 'se perdió el avance');
});
await prueba('B03', 'Botón «Reiniciar» accesible y atajo Ctrl+Intro', async () => {
  await motor({ texto: 'hola mundo' });
  await page.keyboard.type('ho');
  await page.keyboard.press('Control+Enter'); ok((await T()).pos === 0, 'Ctrl+Intro no reinicia');
  await page.keyboard.type('ho');
  const b = await page.$('#pz button.reini'); ok(b, 'no hay botón Reiniciar');
  await b.focus(); await page.keyboard.press('Enter'); ok((await T()).pos === 0, 'el botón no reinicia');
});
await prueba('B03', 'Examen: al salir del campo el reloj sigue y avisa', async () => {
  await page.goto(URL + '#/examen'); await page.click('#xGo');
  await page.keyboard.type('a');
  await page.keyboard.press('Tab'); await page.waitForTimeout(500);
  const r = await page.evaluate(() => { const T = MECA.motorActivo.estado(); return { corre: T.corriendo, aviso: document.querySelector('#xEsc .live .hint').textContent }; });
  ok(r.corre && /reloj/i.test(r.aviso), JSON.stringify(r));
});

/* ---------- B04 · Contraste ---------- */
function lum(c) { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const tema of ['light', 'dark']) {
  await prueba('B04', `Contraste ≥4,5 en botones, texto, error y selección (${tema === 'light' ? 'claro' : 'oscuro'})`, async () => {
    await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), tema);
    await page.goto(URL + '#/examen'); await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), tema);
    const c = await page.evaluate(() => {
      const rgb = s => { const x = document.createElement('i'); x.style.color = s; document.body.append(x); const v = getComputedStyle(x).color; x.remove(); const m = v.match(/[\d.]+/g).map(Number); return m.slice(0, 3); };
      const cs = getComputedStyle(document.querySelector('#xGo')), root = getComputedStyle(document.documentElement), bodyC = getComputedStyle(document.body);
      const v = k => root.getPropertyValue(k).trim();
      return { btn: [rgb(cs.color), rgb(cs.backgroundColor)], texto: [rgb(bodyC.color), rgb(bodyC.backgroundColor)], mute: [rgb(v('--mute')), rgb(v('--bg'))],
        error: [rgb(v('--t-no')), rgb(v('--band'))], foco: [rgb(v('--acc')), rgb(v('--bg'))], sel: (() => { const x = getComputedStyle(document.body, '::selection'); return [rgb(x.color), rgb(x.backgroundColor)]; })() };
    });
    const r = Object.fromEntries(Object.entries(c).map(([k, [a, b]]) => [k, Math.round(ratio(a, b) * 100) / 100]));
    const minimos = { btn: 4.5, texto: 4.5, mute: 4.5, error: 4.5, foco: 3, sel: 4.5 };
    const malos = Object.entries(minimos).filter(([k, m]) => r[k] < m);
    ok(!malos.length, 'por debajo: ' + malos.map(([k]) => `${k} ${r[k]}`).join(', '));
    return Object.entries(r).map(([k, v]) => `${k} ${v}`).join(', ');
  });
}
await prueba('B04', 'Error con señal además del color y movimiento reducido', async () => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await preparar(); await motor({ texto: 'ab', fallo: 'seguir' }); await page.keyboard.type('x');
  const r = await page.evaluate(() => { const s = document.querySelector('#pz .c.no'); return { deco: getComputedStyle(s).textDecorationLine, anim: getComputedStyle(document.querySelector('#pz .c.cur'), '::before').animationName }; });
  await page.emulateMedia({ reducedMotion: null });
  ok(r.deco !== 'none' && r.anim === 'none', JSON.stringify(r));
});

/* ---------- B05 · Comparabilidad ---------- */
await prueba('B05', 'La sesión guarda modo, duraciones, idioma, distribución, ayudas, borrado, contenido y versión', async () => {
  await preparar();
  await motor({ texto: 'casa mesa casa mesa', fallo: 'seguir' });
  await page.keyboard.type('casa mesa casa mesa'); await page.waitForFunction(() => window.__res);
  const s = await page.evaluate(() => MECA.estad.registrar({ seccion: 'practica', modo: 'texto', textoId: 'x1', titulo: 'X' }, __res));
  const faltan = ['v', 'tipo', 'durConf', 'sReal', 'idioma', 'distribucion', 'ayudas', 'borrado', 'fallo', 'contenido', 'rep'].filter(k => s[k] === undefined);
  ok(!faltan.length, 'faltan: ' + faltan.join(', '));
});
await prueba('B05', 'Examen con y sin retroceso no compiten en la misma marca; repetir texto se cuenta', async () => {
  const r = await page.evaluate(() => {
    const V = MECA.validez, base = { v: 2, seccion: 'examen', tipo: 'tiempo', durConf: 60, idioma: 'es', distribucion: 'es-ISO', fallo: 'segundo', contenido: 'textos' };
    const a = V.clave(Object.assign({ borrado: 'si' }, base)), b = V.clave(Object.assign({ borrado: 'no' }, base));
    MECA.estad.registrar({ seccion: 'practica', modo: 'texto', textoId: 'x1', titulo: 'X' }, __res);
    return { distintas: a !== b, rep: MECA.alm.sesiones().slice(-1)[0].rep };
  });
  ok(r.distintas && r.rep === 2, JSON.stringify(r));
});

/* ---------- Regresiones que no se deben romper ---------- */
await prueba('REG', 'Modo «segundo fallo»: el segundo error seguido bloquea sin contar otro error', async () => {
  await preparar();
  await motor({ texto: 'casa', fallo: 'segundo' });
  await page.keyboard.type('xx'); const t = await T();
  ok(t.pos === 1 && t.err === 1, JSON.stringify(t));
});
await prueba('REG', 'Dos perfiles aislados', async () => {
  const r = await page.evaluate(() => {
    const A = MECA.alm; const p1 = A.activoId(); A.guardarSesiones([{ id: 'z', dia: '2026-12-01', s: 60, ppm: 30, prec: 95, ks: 100 }]);
    A.crear('Otro'); const n2 = A.sesiones().length; A.cambiar(p1); return [n2, A.sesiones().length];
  });
  ok(r[0] === 0 && r[1] === 1, JSON.stringify(r));
});
await prueba('REG', 'Sin errores de JavaScript en la página', async () => { ok(!errores.length, errores.slice(0, 3).join(' | ')); });

await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[2]).length;
console.log(`\n${resultados.length - mal} de ${resultados.length} pruebas superadas.`);
process.exit(mal ? 1 : 0);
