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

/* ================= Incremento B: enseñanza ================= */
await prueba('T04', 'Una mano: al cambiar de mano cambian los dedos de todo el teclado y la Mayús', async () => {
  const r = await page.evaluate(() => {
    const out = {};
    for (const mano of ['izquierda', 'derecha']) {
      const d = document.createElement('div'); document.body.append(d);
      const kb = MECA.Teclado(d, { mano, barra: false, encajar: false, manosKb: false });
      kb.resaltar('P'); const sh = [...d.querySelectorAll('.k.next2')].map(e => e.dataset.k).join();
      out[mano] = { a: MECA.unaMano.dedo('a', mano), j: d.querySelector('.k[data-k="j"]').dataset.f, sh }; d.remove();
    }
    return out;
  });
  ok(r.izquierda.a === 0 && r.derecha.a === 7 && r.izquierda.j === '3' && r.derecha.j === '4' && r.izquierda.sh === 'ShiftL' && r.derecha.sh === 'ShiftR', JSON.stringify(r));
});
await prueba('T04', 'Recorrido por niveles con estrellas propias, sin tocar las lecciones', async () => {
  await page.goto(URL + '#/unamano/derecha/1'); await page.waitForTimeout(250);
  const t = await page.evaluate(() => MECA.motorActivo.estado().text); await page.keyboard.type(t); await page.waitForTimeout(250);
  const r = await page.evaluate(() => { const p = MECA.progreso.get(); return { um: p.unaMano && p.unaMano['um-derecha-1'], lec: Object.keys(p.lecciones).length, letras: /^[hjklñ ]+$/.test(MECA.alm.sesiones().slice(-1)[0] ? 'hjkl' : '') }; });
  ok(r.um && r.um.estrellas === 3 && r.lec === 0 && /^[hjklñ ]+$/.test(t), JSON.stringify({ r, t: t.slice(0, 40) }));
});
await prueba('T02', 'Demostraciones con subtítulos, teclas resaltadas y botón para saltarlas', async () => {
  await page.goto(URL + '#/iniciacion'); await page.waitForTimeout(250);
  await page.click('[data-demo=tildes]'); await page.waitForTimeout(100);
  const a = await page.evaluate(() => ({ sub: document.querySelector('.demo-sub').textContent, k: [...document.querySelectorAll('.demo .k.next, .demo .k.next2')].map(e => e.dataset.k) }));
  await page.click('.demo [data-a=sig]'); const b = await page.evaluate(() => [...document.querySelectorAll('.demo .k.next, .demo .k.next2')].map(e => e.dataset.k).join());
  await page.click('.demo [data-a=saltar]'); const c = await page.evaluate(() => !document.querySelector('dialog.demo'));
  ok(/tilde/.test(a.sub) && a.k.includes('´') && /a/.test(b) && c, JSON.stringify({ a, b, c }));
});
await prueba('T05', 'Unidad de tildes: explicación, práctica, repaso y evaluación con texto nuevo; estrellas aparte', async () => {
  await page.goto(URL + '#/tildes/explica'); await page.waitForTimeout(200);
  const pasos = [];
  for (const p of ['practica', 'repaso', 'evaluacion']) {
    await page.goto(URL + '#/tildes/' + p); await page.waitForTimeout(250);
    const t = await page.evaluate(() => MECA.motorActivo.estado().text); pasos.push(t);
    await page.keyboard.type(t); await page.waitForTimeout(250);
  }
  const r = await page.evaluate(([pr, re, ev]) => { const u = new Set((pr + ' ' + re).split(' ')); const st = MECA.progreso.get().micro.tildes; return { nuevo: !ev.toLowerCase().split(/[^a-zñáéíóúü]+/).some(w => u.has(w)), tildes: /[áéíóú]/.test(ev), st, lec: Object.keys(MECA.progreso.get().lecciones).length }; }, pasos);
  ok(r.nuevo && r.tildes && r.st.estrellas === 3 && Object.keys(r.st.pasos).length === 4 && r.lec === 0, JSON.stringify(r));
});

/* ================= Incremento C: herramientas ================= */
await prueba('T06', 'Editor de cursos: ordenar y guardar; exportar e importar conserva reglas y orden', async () => {
  await preparar();
  const id = await page.evaluate(() => MECA.cursosPropios.crear({ nombre: 'Prueba', niveles: [{ texto: 'uno uno', prec: 95, ppm: 10, retroceso: false }, { texto: 'dos dos', prec: 80, ppm: 0, retroceso: true }] }));
  await page.goto(URL + '#/cursos/editar/' + id); await page.waitForTimeout(200);
  await page.click('[data-i="0"] [data-m=abajo]'); await page.fill('#cNom', 'Prueba editada'); await page.click('#cGuardar'); await page.waitForTimeout(200);
  const r = await page.evaluate(id => { const C = MECA.cursosPropios, c = C.lista().find(x => x.id === id); const id2 = C.importar(C.exportar(id)); const c2 = C.lista().find(x => x.id === id2); let mal = ''; try { C.importar('{"formato":"otro","niveles":[]}'); } catch (e) { mal = 'rechazado'; } return { c, igual: JSON.stringify(c.niveles) === JSON.stringify(c2.niveles) && c2.nombre === c.nombre, mal }; }, id);
  await page.goto(URL + '#/cursos/jugar/' + id + '/1'); await page.waitForTimeout(200);
  const back = await page.evaluate(() => { const m = MECA.motorActivo; return m.estado().text; });
  ok(r.c.nombre === 'Prueba editada' && r.c.niveles[0].texto === 'dos dos' && r.c.niveles[1].retroceso === false && r.igual && r.mal && back === 'uno uno', JSON.stringify({ r, back }));
});
await prueba('R01', 'Informe imprimible solo para pruebas válidas, con todos los datos y el aviso de práctica privada', async () => {
  const ids = await page.evaluate(() => { const b = { v: 2, dia: MECA.util.hoy(), t: Date.now(), seccion: 'examen', titulo: 'Examen de 1 min', ks: 300, err: 6, fallo: 'segundo', borrado: 'si', idioma: 'es' }; MECA.alm.guardarSesiones([Object.assign({ id: 'ok1', s: 60, sReal: 60, ppm: 42, cpm: 210, prec: 96.5 }, b), Object.assign({ id: 'no1', s: 30, sReal: 30, ppm: 60, prec: 99 }, b)]); return ['ok1', 'no1']; });
  await page.goto(URL + '#/informe/ok1'); await page.waitForTimeout(200);
  const a = await page.evaluate(() => document.querySelector('.informe') && document.querySelector('.informe').textContent);
  await page.goto(URL + '#/informe/no1'); await page.waitForTimeout(200);
  const b = await page.evaluate(() => ({ inf: !!document.querySelector('.informe'), txt: document.querySelector('#iNo') && document.querySelector('#iNo').textContent }));
  ok(a && ['Prueba', '60,0 s', 'Español', '42 palabras/min', '210 caracteres/min', '96,5 %', 'Examen de 1 min', 'con retroceso', 'no es una acreditación oficial'].every(x => a.includes(x)) && !b.inf && /1 minuto/.test(b.txt), JSON.stringify({ a: (a || '').slice(0, 300), b }));
});

/* ================= Ajustes de Oscar: Contrarreloj ================= */
await prueba('CR1', 'Contrarreloj solo en lecciones con 8 o más letras conocidas', async () => {
  const r = await page.evaluate(() => { const I = MECA.iniciacion, L = I.lista(); let conoc = '';
    return L.map(l => { conoc += l.nuevas.toLowerCase(); const n = new Set([...conoc].filter(c => /[a-zñ]/.test(c))).size;
      const ps = I.generar(l); return { id: l.id, n, sprint: ps.some(p => p.tipo === 'sprint'), ej: ps.filter(p => !['intro', 'presenta', 'cierre'].includes(p.tipo)).length }; }); });
  const malos = r.filter(x => x.sprint && x.n < 8), conSprint = r.filter(x => x.sprint).length, no6 = r.filter(x => x.ej !== 6 && x.id !== 'ini-20');
  ok(!malos.length && conSprint > 0 && !no6.length, JSON.stringify({ malos, conSprint, no6 }));
  return `${conSprint} lecciones con Contrarreloj; la primera con ${r.find(x => x.sprint).n} letras`;
});
await prueba('CR2', 'Contrarreloj marca en verde la letra acertada', async () => {
  await page.evaluate(() => { document.querySelector('main').innerHTML = '<div id="spz"></div>'; MECA.juegos.sprint(document.getElementById('spz'), { letras: 'f', segundos: 30 }, () => {}); });
  await page.keyboard.press('f'); await page.waitForTimeout(50);
  const r = await page.evaluate(() => ({ bien: document.querySelector('.sp-letra').classList.contains('bien'), hechas: document.querySelector('.sp-hechas').textContent, color: getComputedStyle(document.querySelector('.sp-hechas b')).color }));
  await page.evaluate(() => { MECA.teclaJuego = null; });
  ok(r.bien && r.hechas === 'f', JSON.stringify(r)); return r.color;
});

await prueba('REG', 'Sin errores de JavaScript', async () => { ok(!errores.length, errores.slice(0, 3).join(' | ')); });
await nav.close(); srv.kill();
const mal = resultados.filter(r => !r[1]).length;
console.log(`\n${resultados.length - mal} de ${resultados.length} pruebas superadas.`);
process.exit(mal ? 1 : 0);
