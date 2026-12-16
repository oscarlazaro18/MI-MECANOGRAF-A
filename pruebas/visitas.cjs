/* Pruebas del contador de visitas (js/visitas.js).
   Uso: NODE_PATH=$(npm root -g) node pruebas/visitas.cjs   (puerto 8791) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..');
const srv = http.createServer((q, r) => { let f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0].split('#')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.svg')?'image/svg+xml':'text/html'}); r.end(d); }); }).listen(8791);
const orig = fs.readFileSync(RAIZ + '/js/visitas.js', 'utf8');
let ok = 0, mal = 0; const t = (n, c) => { c ? ok++ : mal++; console.log((c ? 'OK ' : 'MAL ') + n); };
(async () => {
  /* count.js real de GoatCounter (sin tocar la red de goatcounter: se sirve desde GitHub y se intercepta) */
  const GC = await (await fetch('https://raw.githubusercontent.com/arp242/goatcounter/master/public/count.js')).text();
  const b = await chromium.launch({ args: ['--host-resolver-rules=MAP prueba.example 127.0.0.1'] });
  async function abrir(url, nombre, despues) {
    const ctx = await b.newContext(); const p = await ctx.newPage(); const golpes = []; let cargaGC = 0;
    await p.route('**/js/visitas.js', r => r.fulfill({ contentType: 'text/javascript', body: orig.replace("var NOMBRE = 'oscarlazaro';", `var NOMBRE = '${nombre}';`) }));
    await p.route('https://gc.zgo.at/count.js', r => { cargaGC++; r.fulfill({ contentType: 'text/javascript', body: GC }); });
    await p.route('https://*.goatcounter.com/**', r => { golpes.push(new URL(r.request().url())); r.fulfill({ status: 200, contentType: 'image/gif', body: '' }); });
    if (url.startsWith('file:')) await p.goto(url); else await p.goto(url);
    await p.waitForTimeout(1500);
    if (despues) await despues(p);
    await p.waitForTimeout(800);
    const cookies = await ctx.cookies(); const toast = await p.evaluate(() => (document.getElementById('toast') || {}).textContent || '');
    const ls = await p.evaluate(() => localStorage.getItem('skipgc'));
    await ctx.close(); return { golpes, cargaGC, cookies, toast, ls, p };
  }
  let r = await abrir('file://' + RAIZ + '/index.html', 'octavio'); t('file:// no carga ni cuenta', r.cargaGC === 0 && r.golpes.length === 0);
  r = await abrir('http://localhost:8791/', 'octavio'); t('localhost no carga ni cuenta', r.cargaGC === 0 && r.golpes.length === 0);
  r = await abrir('http://prueba.example:8791/', ''); t('nombre vacío no carga ni cuenta', r.cargaGC === 0 && r.golpes.length === 0);
  r = await abrir('http://prueba.example:8791/', 'octavio', async p => {
    await p.evaluate(() => { MECA.alm.crear('Prueba'); }); await p.evaluate(() => location.hash = '#/juegos'); await p.waitForTimeout(500); 
    await p.evaluate(() => location.hash = '#/perfil/sonido'); await p.waitForTimeout(500);
    await p.evaluate(() => location.hash = '#/perfil/sonido/extra'); await p.waitForTimeout(500);
  });
  const rutas = r.golpes.map(u => u.searchParams.get('p'));
  console.log('host:', r.golpes[0] && r.golpes[0].host, 'rutas:', rutas);
  t('dominio correcto', r.golpes.length && r.golpes.every(u => u.host === 'octavio.goatcounter.com' && u.pathname === '/count'));
  t('cuenta la primera pantalla con #', /^\/#\/[a-z]+/.test(rutas[0]));
  t('cuenta #/juegos', rutas.includes('/#/juegos'));
  t('2 tramos (#/perfil/sonido) y no repite', rutas.filter(x => x === '/#/perfil/sonido').length === 1 && new Set(rutas).size === rutas.length);
  t('sin cookies', r.cookies.length === 0);
  r = await abrir('http://prueba.example:8791/#no-contarme', 'octavio');
  t('#no-contarme: no cuenta, guarda y avisa', r.golpes.length === 0 && r.ls === 't' && /ya no se cuentan/.test(r.toast));
  await b.close(); srv.close(); console.log(`${ok}/${ok + mal}`); process.exit(mal ? 1 : 0);
})();
