/* Mi mecanografía · apartado social · PRUEBAS AUTOMÁTICAS
   1) Interruptor apagado: la web publicada (sin tocar) y una copia con las 2 líneas puestas
      pero activado:false se comportan igual: ni archivos sociales ni peticiones a la nube.
   2) Interruptor encendido contra el servidor simulado (Postgres real + SQL de supabase/):
      retos, cola sin conexión, nube caída, amigos, competir (liga, texto de la semana,
      trampas, duelo, minijuego con semilla, cierre de semana) y borrar la cuenta.
   Uso: ver social/pruebas/LEEME.md */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.join(aqui, '..', '..');
const NUBE = process.env.NUBE || 'http://localhost:54321';
const WEB_ORIGINAL = process.env.WEB_ORIGINAL || 'http://localhost:8101/';
const WEB_LINEAS = process.env.WEB_LINEAS || 'http://localhost:8102/';
const WEB_SOCIAL = process.env.WEB_SOCIAL || 'http://localhost:8103/';
const CAPTURAS = process.env.CAPTURAS || '';

let fallos = 0, pasos = 0, paginas = [];
const ok = (c, nombre) => { pasos++; if (c) console.log('  ✓ ' + nombre); else { fallos++; console.log('  ✗ FALLA: ' + nombre); } };
const espera = ms => new Promise(r => setTimeout(r, ms));
const pruebas = (ruta, op) => fetch(NUBE + '/__pruebas/' + ruta, op).then(r => r.json());

/* Perfil local de ejemplo (sin pasar por la bienvenida ni la prueba de nivel) */
function sembrar(nombre) {
  localStorage.clear();
  const A = MECA.alm, U = MECA.util;
  A.crear(nombre, { gustos: ['perros', 'animales'] });
  const hoy = U.hoy(), ses = [];
  for (let d = 9; d >= 0; d--) ses.push({ id: U.uid(), t: Date.now() - d * 864e5, dia: U.sumarDias(hoy, -d), seccion: 'practica', modo: 'texto', titulo: 'Texto', longitud: 'medio', chars: 900, s: 300, ppm: 30 + (9 - d), bruto: 33, prec: 95, err: 8, ks: 940 });
  A.guardarSesiones(ses);
}
async function nuevaPagina(nav, base, nombre, errores) {
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 860 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push(nombre + ': ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_INTERNET_DISCONNECTED|ERR_CONNECTION_REFUSED|status of 540/.test(m.text())) errores.push(nombre + ' consola: ' + m.text()); });
  await p.goto(base + '#/inicio');
  await p.waitForFunction(() => window.MECA && MECA.alm && MECA.vistas.inicio);
  await p.evaluate(sembrar, nombre);
  await p.goto(base + '#/inicio'); await p.reload();
  await p.waitForSelector('#navLinks');
  return { ctx, p };
}
const ir = async (p, ruta) => { await p.evaluate(r => { location.hash = r; }, ruta); await espera(350); };
/* Teclea con ritmo humano (intervalos irregulares) */
async function teclear(p, texto, { min = 45, max = 120 } = {}) {
  await p.focus('.hid');
  for (const ch of texto) { await p.keyboard.type(ch); await espera(min + Math.random() * (max - min)); }
}
const captura = async (p, nombre) => { if (CAPTURAS) { fs.mkdirSync(CAPTURAS, { recursive: true }); await p.screenshot({ path: path.join(CAPTURAS, nombre + '.png') }); } };

async function apagado(nav) {
  console.log('\n1) Interruptor apagado: la web sigue igual');
  const resultados = {};
  for (const [nombre, base] of [['original', WEB_ORIGINAL], ['con líneas y activado:false', WEB_LINEAS]]) {
    const errores = [], peticiones = [];
    const ctx = await nav.newContext({ viewport: { width: 1280, height: 860 } });
    const p = await ctx.newPage();
    p.on('request', r => peticiones.push(r.url()));
    p.on('pageerror', e => errores.push(e.message));
    await p.goto(base + '#/inicio'); await p.waitForFunction(() => window.MECA && MECA.alm);
    await p.evaluate(sembrar, 'Ana'); await p.reload(); await p.waitForSelector('#navLinks a');
    for (const r of ['#/inicio', '#/practica', '#/examen', '#/juegos', '#/perfil', '#/evolucion', '#/reto/K7PQ2M']) await ir(p, r);
    const trasReto = await p.evaluate(() => location.hash);
    const menu = await p.$$eval('#navLinks a', l => l.map(a => a.textContent.trim()).join('|'));
    const social = peticiones.filter(u => u.includes('/social/'));
    resultados[nombre] = { trasReto, menu, social, nube: peticiones.filter(u => u.startsWith(NUBE) || /supabase/.test(u)), errores, scripts: await p.$$eval('script', l => l.length), mecaSocial: await p.evaluate(() => !!MECA.social) };
    await ctx.close();
  }
  const o = resultados.original, l = resultados['con líneas y activado:false'];
  ok(o.social.length === 0, 'web original: no pide ningún archivo de social/');
  ok(o.nube.length === 0 && l.nube.length === 0, 'ninguna de las dos hace peticiones a la nube');
  ok(!o.mecaSocial && !l.mecaSocial, 'el código social no se carga');
  ok(l.social.every(u => /social\/(config|indice)\.js$/.test(u)), 'con las líneas puestas solo se leen config.js e indice.js (' + l.social.length + ')');
  ok(o.menu === l.menu && !/Amigos|Retos/.test(o.menu), 'mismo menú, sin «Amigos»: ' + o.menu);
  ok(o.scripts + 2 === l.scripts, 'mismos scripts cargados (más las 2 líneas)');
  ok(!o.errores.length && !l.errores.length, 'sin errores de JavaScript ' + JSON.stringify(o.errores.concat(l.errores)));
  ok(o.trasReto === '#/inicio' && l.trasReto === '#/inicio', 'un enlace de reto con el interruptor apagado lleva a Inicio, como cualquier ruta desconocida');
}

async function encendido(nav) {
  console.log('\n2) Interruptor encendido contra el servidor simulado');
  const errores = [];
  const A = await nuevaPagina(nav, WEB_SOCIAL, 'Ana', errores);
  const B = await nuevaPagina(nav, WEB_SOCIAL, 'Bruno', errores);
  const pa = A.p, pb = B.p; paginas = [pa, pb];
  ok(await pa.$eval('#navLinks [data-r="so"]', a => a.textContent) === 'Amigos', 'aparece la pestaña «Amigos» en el menú');

  /* --- Fase 1: retos --- */
  console.log(' Fase 1 · retos por enlace');
  await ir(pa, '#/examen'); await pa.click('#xGo'); await espera(300);
  const txtEx = await pa.evaluate(() => MECA.motorActivo.estado().text.slice(0, 60));
  await teclear(pa, txtEx); await pa.evaluate(() => MECA.motorActivo.terminar()); await espera(400);
  const boton = await pa.$('text=🏁 Retar a alguien');
  ok(!!boton, 'el resultado del examen tiene el botón «Retar a alguien»');
  await boton.click(); await espera(300);
  ok(await pa.$('dialog.so-dialogo [name=edad]') !== null, 'la primera vez pide aviso de datos, alias y edad');
  await pa.fill('dialog.so-dialogo [name=alias]', 'Ana Pulpo'); await pa.check('dialog.so-dialogo [name=edad]');
  await pa.click('dialog.so-dialogo button[value=si]'); await espera(500);
  await pa.click('dialog.so-dialogo button[value=crear]');
  await pa.waitForSelector('.so-hecho .so-codigo', { timeout: 8000 });
  const codigo = await pa.$eval('.so-hecho .so-codigo', e => e.textContent);
  ok(/^[2-9A-HJKMNP-Z]{6}$/.test(codigo), 'reto creado con código ' + codigo);
  await captura(pa, '01-reto-creado');
  await pa.click('.so-hecho button[value=no]');

  await ir(pb, '#/reto/' + codigo);
  await pb.waitForSelector('[data-entrar]'); await pb.click('[data-entrar]');
  await pb.fill('dialog.so-dialogo [name=alias]', 'Bruno'); await pb.check('dialog.so-dialogo [name=edad]'); await pb.click('dialog.so-dialogo button[value=si]');
  await pb.waitForSelector('[data-jugar]');
  ok((await pb.textContent('.so-reto')).includes('Ana Pulpo'), 'quien abre el enlace ve quién le reta');
  await captura(pb, '02-portada-reto');
  await pb.click('[data-jugar]'); await espera(300);
  const txtReto = await pb.evaluate(() => MECA.motorActivo.estado().text);
  await teclear(pb, txtReto, { min: 50, max: 110 });
  await pb.waitForSelector('.so-tras .so-tabla', { timeout: 10000 });
  ok(await pb.$$eval('.so-tras .so-tabla tbody tr', l => l.length) >= 1 && /Bruno/.test(await pb.textContent('.so-tras .so-tabla')), 'el marcador muestra a Bruno (la marca de Ana, al ser un examen por tiempo, no entra)');
  await captura(pb, '03-marcador');
  ok(await pb.evaluate(() => MECA.alm.sesiones().some(s => s.seccion === 'reto')), 'el intento se guarda también en local como sesión');

  /* Sin conexión: cola */
  console.log(' Fase 1 · sin conexión y nube caída');
  await B.ctx.setOffline(true);
  await pb.click('[data-otra]'); await espera(300);
  await teclear(pb, txtReto, { min: 40, max: 90 });
  await pb.waitForSelector('.so-tras .so-aviso', { timeout: 8000 });
  ok(await pb.evaluate(() => MECA.social.cola.pendientes()) === 1, 'sin red el resultado queda en la cola local');
  await B.ctx.setOffline(false); await pb.evaluate(() => { MECA.social.reintentarYa(); return MECA.social.cola.procesar(); });
  ok(await pb.evaluate(() => MECA.social.cola.pendientes()) === 0, 'al volver la red se sube solo');
  const n = await pb.evaluate(c => MECA.social.retos.marcador(c).then(m => m.find(f => f.mio).intentos), codigo);
  ok(n === 2, 'el servidor tiene los 2 intentos de Bruno');

  await pruebas('apagar?si=1');
  await pa.evaluate(() => MECA.social.reintentarYa());
  await ir(pa, '#/reto/' + codigo); await pa.waitForSelector('.so-aviso', { timeout: 8000 });
  ok(await pa.$('[data-jugar]') !== null, 'con la nube pausada se ve el aviso amable y el reto guardado se puede jugar');
  await captura(pa, '04-nube-caida');
  await ir(pa, '#/practica'); await espera(300);
  ok(await pa.$('.so-aviso') === null && (await pa.textContent('main')).length > 50, 'el resto de la web funciona igual');
  await pruebas('apagar?si=0'); await pa.evaluate(() => MECA.social.reintentarYa());

  /* --- Fase 2: amigos --- */
  console.log(' Fase 2 · amigos');
  async function activarAmigos(p, correo, alias, casillas) {
    await ir(p, '#/social'); await p.waitForSelector('#sCorreo');
    await p.fill('#sCorreo [name=correo]', correo); await p.click('#sCorreo button');
    await p.waitForSelector('#sCodigo:not([hidden])');
    const c = await pruebas('codigo?correo=' + encodeURIComponent(correo));
    await p.fill('#sCodigo [name=codigo]', c.codigo); await p.click('#sCodigo button');
    await p.waitForSelector('#sActivar', { timeout: 8000 });
    await p.fill('#sActivar [name=alias]', alias);
    for (const k of casillas) await p.check(`#sActivar [name=${k}]`);
    await p.check('#sActivar [name=edad]'); await p.click('#sActivar button.btn:not(.peq)');
    await p.waitForSelector('#sComparte', { timeout: 8000 });
    return p.evaluate(() => MECA.social.datos().codigoAmigo);
  }
  const codA = await activarAmigos(pa, 'ana@prueba.test', 'Ana Pulpo', ['racha', 'velocidad']);
  ok(/^PULPO-/.test(codA), 'Ana vincula el correo con código y activa amigos: ' + codA);
  ok(await pa.evaluate(() => MECA.social.usuario().is_anonymous) === false, 'la cuenta anónima de los retos pasa a tener correo (no pierde nada)');
  await captura(pa, '05-ajustes-social');
  const codB = await activarAmigos(pb, 'bruno@prueba.test', 'Bruno', ['nivel', 'racha', 'velocidad', 'precision', 'objetivos', 'actividad']);
  await ir(pb, '#/amigos'); await pb.waitForSelector('#aAdd');
  await pb.fill('#aAdd [name=c]', codA); await pb.click('#aAdd button'); await espera(800);
  await ir(pa, '#/amigos'); await pa.waitForSelector('[data-si]', { timeout: 8000 });
  await pa.click('[data-si]'); await pa.waitForSelector('.so-amigo', { timeout: 8000 });
  const tarjetaB = await pa.textContent('.so-amigo');
  ok(tarjetaB.includes('Bruno') && /ppm/.test(tarjetaB) && /nivel/.test(tarjetaB), 'Ana ve la tarjeta de Bruno con lo que él comparte');
  await captura(pa, '06-amigos');
  await ir(pb, '#/inicio'); await ir(pb, '#/amigos'); await pb.waitForSelector('.so-amigo', { timeout: 8000 });
  const tarjetaA = await pb.textContent('.so-amigo');
  ok(tarjetaA.includes('Ana Pulpo') && /racha/.test(tarjetaA) && !/nivel/.test(tarjetaA), 'Bruno ve la racha de Ana pero no su nivel (no lo comparte)');

  /* --- Fase 3: competir --- */
  console.log(' Fase 3 · competir');
  for (const p of [pa, pb]) { await ir(p, '#/social'); await p.waitForSelector('#sCompite'); await p.check('#sCompite'); await espera(700); }
  await ir(pa, '#/liga'); await pa.waitForSelector('.so-liga-tabla', { timeout: 8000 });
  ok(await pa.$$eval('.so-liga-tabla tr', l => l.length) === 2, 'la liga de Ana tiene a Ana y a Bruno');
  ok(/puntos/.test(await pa.textContent('.so-liga')), 'la liga del esfuerzo muestra puntos (minutos de la semana subidos con el resumen)');
  await captura(pa, '07-liga');
  await ir(pa, '#/semana'); await pa.waitForSelector('.hid', { timeout: 8000 });
  const txtSem = await pa.evaluate(() => MECA.motorActivo.estado().text);
  await teclear(pa, txtSem, { min: 25, max: 75 });
  await pa.waitForSelector('.so-tras p', { timeout: 15000 }); await espera(800);
  ok(/Intento comprobado/.test(await pa.textContent('.so-tras')), 'texto de la semana: intento con ritmo humano validado por el servidor');
  const trampa = await pa.evaluate(async () => {
    const K = MECA.social.competir, b = await K.billete('semana');
    const reg = [...b.texto.slice(0, 200)].map(c => [0, c]);
    return K.validarTexto(b.billete, reg, { ppm: 200, prec: 100 });
  });
  ok(trampa.validado === false && trampa.motivo === 'texto_pegado', 'trampa (texto pegado) rechazada: ' + trampa.motivo);
  const robot = await pa.evaluate(async () => {
    const K = MECA.social.competir, b = await K.billete('semana');
    const reg = [...b.texto.slice(0, 120)].map((c, i) => [i * 80, c]);
    return K.validarTexto(b.billete, reg, { ppm: 150, prec: 100 });
  });
  ok(robot.validado === false && robot.motivo === 'ritmo_de_programa', 'trampa (ritmo de programa) rechazada: ' + robot.motivo);
  const editado = await pa.evaluate(async () => {
    const K = MECA.social.competir, b = await K.billete('semana');
    let t = 0; const reg = [...b.texto.slice(0, 30)].map(c => [t += 120 + Math.round(Math.random() * 90), c]);
    return K.validarTexto(b.billete, reg, { ppm: 200, prec: 100 });
  });
  ok(editado.validado === false && editado.motivo === 'cifras_no_coinciden', 'trampa (cifras editadas) rechazada: ' + editado.motivo);
  await ir(pa, '#/liga/velocidad'); await pa.waitForSelector('.so-liga-tabla', { timeout: 8000 });
  ok(/ppm/.test(await pa.textContent('.so-liga-tabla tr.yo')), 'la liga de velocidad muestra la marca validada de Ana');

  /* Duelo */
  const amistad = await pa.evaluate(() => MECA.social.datos().amigos.lista[0].id);
  await ir(pa, '#/duelos/nuevo/' + amistad); await pa.waitForSelector('#dNuevo');
  await pa.check('#dNuevo [name=tipo][value=propio]');
  await pa.fill('#dNuevo [name=propio]', 'El pulpo y el delfín escriben un mensaje a la vez.');
  await pa.click('#dNuevo button.btn'); await pa.waitForSelector('.hid', { timeout: 8000 });
  await teclear(pa, await pa.evaluate(() => MECA.motorActivo.estado().text), { min: 25, max: 70 });
  await pa.waitForSelector('.so-tras p', { timeout: 10000 }); await espera(1200);
  ok(/Ahora le toca a Bruno/.test(await pa.textContent('.so-tras')), 'Ana juega su parte del duelo y espera a Bruno');
  await ir(pb, '#/duelos'); await pb.waitForSelector('[data-si]', { timeout: 8000 });
  ok(!/ppm ·/.test(await pb.textContent('.so-duelos')), 'Bruno no ve la marca de Ana antes de jugar');
  await captura(pb, '08-duelo-recibido');
  await pb.click('[data-si]'); await pb.waitForSelector('.hid', { timeout: 8000 });
  await teclear(pb, await pb.evaluate(() => MECA.motorActivo.estado().text), { min: 120, max: 220 });
  await pb.waitForSelector('.so-tras .saludo', { timeout: 10000 });
  ok(/gana Ana Pulpo|Has ganado|Empate/.test(await pb.textContent('.so-tras')), 'duelo terminado con ganador: ' + (await pb.textContent('.so-tras .saludo p')).trim().slice(0, 60));
  await captura(pb, '09-duelo-resultado');

  /* Minijuego con semilla compartida */
  const sem = await Promise.all([pa, pb].map(p => p.evaluate(() => MECA.social.competir.billete('juego', 'sprint').then(b => b.semilla))));
  ok(sem[0] === sem[1], 'Ana y Bruno reciben la misma semilla para la partida de la semana');
  const seq = await Promise.all([pa, pb].map(p => p.evaluate(s => { const q = MECA.social.semilla.activar(s); const r = [1, 2, 3].map(() => Math.random()); q(); return r.join(','); }, sem[0])));
  ok(seq[0] === seq[1], 'misma semilla = misma secuencia de azar (mismas letras en el juego)');
  await ir(pa, '#/juegos'); await espera(400);
  ok(await pa.$('.so-semana-juegos') !== null, 'la sala de minijuegos muestra «Partidas de la semana»');
  await ir(pa, '#/semana/sprint'); await espera(800);
  for (let i = 0; i < 40; i++) { const k = await pa.evaluate(() => (document.querySelector('.sp-letra') || {}).textContent || 'a'); await pa.keyboard.type((k.trim()[0] || 'a').toLowerCase()); await espera(90 + Math.random() * 80); }
  await pa.waitForSelector('.so-validacion', { timeout: 40000 }); await espera(1500);
  ok(/Cuenta para el marcador|no ha podido validarse/.test(await pa.textContent('.so-validacion')), 'partida de la semana enviada: ' + (await pa.textContent('.so-validacion')));
  await pa.waitForSelector('.so-marc-juego h3', { timeout: 8000 });
  await captura(pa, '10-minijuego-semana');

  /* Fase 4: muro, reacciones y grupos */
  console.log(' Fase 4 · muro y grupos');
  await pa.evaluate(() => MECA.social.amigos.guardarComparte({ racha: true, velocidad: true, logros: true }));
  await pa.evaluate(() => MECA.social.red.publicar('racha', 10));
  await ir(pb, '#/muro'); await pb.waitForSelector('.so-logro', { timeout: 8000 });
  ok(/Ana Pulpo/.test(await pb.textContent('.so-logro')) && /10 días de racha/.test(await pb.textContent('.so-logro')), 'Bruno ve en el muro la racha de Ana');
  await pb.click('.so-reac[data-reac="🔥"]'); await pb.waitForSelector('.so-reac.on', { timeout: 8000 });
  ok(await pb.$eval('.so-reac.on', e => e.textContent.includes('🔥')), 'Bruno reacciona con 🔥');
  await captura(pb, '14-muro');
  await ir(pa, '#/grupos'); await pa.waitForSelector('#gNuevo');
  await pa.fill('#gNuevo [name=n]', 'Clase 3B'); await pa.click('#gNuevo button'); await pa.waitForSelector('.so-grupo [data-copiar]', { timeout: 8000 });
  const codG = await pa.$eval('.so-grupo .so-codigo', e => e.textContent);
  ok(/^[2-9A-HJKMNP-Z]{6}$/.test(codG), 'Ana crea el grupo «Clase 3B» con código ' + codG);
  await ir(pb, '#/grupos'); await pb.waitForSelector('#gUnir'); await pb.fill('#gUnir [name=c]', codG); await pb.click('#gUnir button');
  await pb.waitForSelector('.so-grupo .so-tabla', { timeout: 8000 });
  ok(await pb.$$eval('.so-grupo .so-tabla tr', l => l.length) === 2, 'Bruno se une con el código y ve a las 2 personas');
  await captura(pb, '15-grupo');

  /* Fase 5: carrera en directo */
  console.log(' Fase 5 · carrera en directo y moderación');
  await ir(pa, '#/carrera'); await pa.waitForSelector('#cCrear'); await pa.click('#cCrear');
  await pa.waitForSelector('.so-carrera .so-codigo', { timeout: 8000 });
  const codC = await pa.$eval('.so-carrera .so-codigo', e => e.textContent);
  await ir(pb, '#/carrera'); await pb.waitForSelector('#cUnir'); await pb.fill('#cUnir [name=c]', codC); await pb.click('#cUnir button');
  await pb.waitForSelector('.so-carrera .so-lista', { timeout: 8000 });
  await pa.waitForSelector('[data-salida]:not([disabled])', { timeout: 8000 });
  ok(true, 'la sala se llena y la anfitriona puede dar la salida');
  await captura(pa, '16-sala-carrera');
  await pa.click('[data-salida]');
  await pa.waitForSelector('.so-cuenta', { timeout: 8000 }); await captura(pa, '17-cuenta-atras');
  await pa.waitForSelector('.so-escena .hid', { timeout: 15000 }); await pb.waitForSelector('.so-escena .hid', { timeout: 15000 });
  const txtC = await pa.evaluate(() => MECA.motorActivo.estado().text);
  const tb = teclear(pb, txtC, { min: 130, max: 220 });
  await teclear(pa, txtC, { min: 60, max: 110 });
  await pa.waitForFunction(() => document.querySelector('.so-carril .so-res-j') && /ppm/.test(document.querySelector('.so-carril .so-res-j').textContent), null, { timeout: 15000 });
  await tb;
  await pb.waitForSelector('.so-carrera h2', { timeout: 20000 }); await pa.waitForSelector('.so-carrera h2', { timeout: 20000 });
  ok(/ganado/.test(await pa.textContent('.so-carrera h2')), 'Ana (más rápida) gana la carrera: ' + (await pa.textContent('.so-carrera h2')));
  ok(/2\.º/.test(await pb.textContent('.so-carrera h2')), 'Bruno llega en 2.º lugar');
  await captura(pa, '18-carrera-final');

  /* Moderación: Bruno avisa de Ana desde su tarjeta de amigo */
  await ir(pb, '#/amigos'); await pb.waitForSelector('.so-amigo [data-avisar]', { state: 'attached', timeout: 8000 });
  await pb.evaluate(() => document.querySelector('.so-mas').open = true);
  await pb.click('.so-amigo [data-avisar]'); await pb.waitForSelector('dialog.so-dialogo [name=m]');
  await pb.check('dialog.so-dialogo [name=m][value=trampas]'); await pb.click('dialog.so-dialogo button[value=ok]'); await espera(800);
  const av = await pruebas('sql', { method: 'POST', body: JSON.stringify({ sql: "select avisos::int a, alias from public.moderacion_pendientes" }) });
  ok(av.length === 1 && av[0].a === 1 && av[0].alias === 'Ana Pulpo', 'el aviso llega al panel de moderación de Oscar');
  await pruebas('sql', { method: 'POST', body: JSON.stringify({ sql: "select public.suspender((select usuario from public.perfiles where alias = 'Ana Pulpo'), 2, 'prueba')" }) });
  await pa.evaluate(() => MECA.social.reintentarYa());
  await ir(pa, '#/muro'); await pa.waitForSelector('.so-error, .so-aviso', { timeout: 8000 });
  ok(/en pausa/.test(await pa.textContent('.so-muro')), 'una cuenta suspendida ve un aviso amable en lo social');
  ok((await pa.textContent('#navLinks')).includes('Práctica'), 'y el resto de la web sigue igual');
  await pruebas('sql', { method: 'POST', body: JSON.stringify({ sql: "select public.levantar_suspension((select usuario from public.perfiles where alias = 'Ana Pulpo'))" }) });

  /* Cierre de semana con el reloj adelantado */
  await pb.evaluate(() => MECA.social.resumen.subir(true));
  await pruebas('reloj?t=' + encodeURIComponent(new Date(Date.now() + 8 * 864e5).toISOString()));
  await ir(pb, '#/inicio'); await ir(pb, '#/liga'); await pb.waitForSelector('.so-liga', { timeout: 8000 }); await espera(1000);
  ok(await pb.$('.so-medallas') !== null, 'al cerrar la semana aparecen las medallas nuevas');
  await captura(pb, '11-medallas');
  await pruebas('reloj');

  /* Borrar la cuenta */
  console.log(' Borrar la cuenta');
  await ir(pb, '#/social'); await pb.waitForSelector('[data-borrar]');
  await pb.click('[data-borrar]'); await pb.click('[data-borrar]'); await espera(1500);
  ok(await pb.evaluate(() => !MECA.social.sesion() && MECA.alm.sesiones().length > 5), 'Bruno borra su cuenta: sin sesión y con sus datos locales intactos');
  const quedan = await pruebas('sql', { method: 'POST', body: JSON.stringify({ sql: "select count(*)::int n from auth.users where email = 'bruno@prueba.test'" }) });
  ok(quedan[0].n === 0, 'en la nube no queda el usuario de Bruno');
  await ir(pa, '#/amigos'); await pa.waitForSelector('.so-lista-amigos p, .so-amigos', { timeout: 8000 }); await espera(500);
  ok(await pa.$('.so-amigo') === null, 'Ana ya no ve a Bruno');

  /* Modo oscuro y móvil (solo capturas y que no haya errores) */
  await pa.evaluate(() => { const S = MECA.alm.ajustes(); S.tema = 'oscuro'; MECA.alm.guardarAjustes(S); MECA.aplicarAjustes(); });
  await ir(pa, '#/liga'); await espera(800); await captura(pa, '12-liga-oscuro');
  await pa.setViewportSize({ width: 390, height: 844 }); await ir(pa, '#/retos'); await espera(500); await captura(pa, '13-retos-movil');

  ok(!errores.length, 'sin errores de JavaScript en todo el recorrido ' + JSON.stringify(errores.slice(0, 5)));
  await A.ctx.close(); await B.ctx.close();
}

const nav = await chromium.launch();
try {
  if (!process.env.SOLO_ENCENDIDO) await apagado(nav);
  if (!process.env.SOLO_APAGADO) await encendido(nav);
} catch (e) {
  fallos++; console.error('ERROR:', e);
  for (const [i, p] of paginas.entries()) { try { await p.screenshot({ path: `/tmp/error-${i}.png` }); console.error(`Captura del error: /tmp/error-${i}.png`); } catch (x) { } }
}
await nav.close();
console.log(`\n${pasos - fallos} de ${pasos} comprobaciones correctas${fallos ? ` · ${fallos} FALLAN` : ''}`);
process.exit(fallos ? 1 : 0);
