/* Service worker de Octavio (modo sin conexión e instalable).
 *
 * Qué hace:
 *  - Al instalarse guarda en el dispositivo TODOS los archivos de la web: la portada, el CSS, las imágenes, el
 *    código (lista leída de js/datos.js) y los datos (lista leída de data/indice.js). Así no hay que mantener aquí
 *    ninguna lista: al añadir un archivo a esos dos sitios, se guarda solo.
 *  - Con conexión: pide siempre la versión más reciente al servidor (revalidando) y actualiza la copia guardada.
 *    Sin conexión (o si el servidor tarda más de 4 s): usa la copia guardada. Por eso una actualización de la web
 *    llega en la siguiente carga y nunca se mezclan versiones a medias.
 *  - Las tipografías de Google se guardan la primera vez que se ven; sin ellas la web usa la letra del sistema.
 *  - NO toca localStorage (los datos de Oscar, prefijo meca2.), ni intercepta nada de otros dominios salvo las
 *    tipografías (contador de visitas, y en el futuro el multijugador, van siempre por la red).
 *
 * Cuándo cambiar VERSION: solo para purgar archivos que se hayan BORRADO de la web (cambia el nombre y se tira la
 * copia vieja). Para actualizar contenido no hace falta tocarlo.
 *
 * Cómo quitarlo: borrar sw.js, manifest.webmanifest, js/conexion.js y sus líneas en index.html y js/datos.js.
 * Los navegadores que ya lo tengan lo desregistran con: navigator.serviceWorker.getRegistrations().then(r => r.forEach(x => x.unregister()))
 */
const VERSION = 'meca-sw-1';
const FUENTES = 'meca-fuentes';
const NUBE = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const BASE = [
  './', 'index.html', 'manifest.webmanifest',
  'css/base.css', 'css/app.css', 'css/teclado.css', 'css/juegos.css',
  'img/favicon.svg', 'img/apple-touch-icon.png', 'img/octavio.svg',
  'img/icono-192.png', 'img/icono-512.png', 'img/icono-maskable-512.png',
  'js/tema.js', 'js/visitas.js', 'js/nucleo.js', 'data/indice.js', 'js/datos.js'
];

function nuevo(u) { return new Request(u, { cache: 'reload' }); }

async function listaCompleta() {
  const lista = new Set(BASE);
  for (const [archivo, patron] of [['data/indice.js', /'(data\/[^']+)'/g], ['js/datos.js', /'(js\/[^']+)'/g]]) {
    try {
      const txt = await (await fetch(nuevo(archivo))).text();
      let m; while ((m = patron.exec(txt))) lista.add(m[1]);
    } catch (e) { /* si falla una lista, el resto se guarda igual y lo demás entra al usarlo */ }
  }
  return [...lista];
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    const lista = await listaCompleta();
    let ok = 0;
    /* de 12 en 12 para no saturar la red; un fallo suelto no impide instalar */
    for (let i = 0; i < lista.length; i += 12) {
      await Promise.all(lista.slice(i, i + 12).map(async (u) => {
        try { const r = await fetch(nuevo(u)); if (r.ok) { await c.put(u, r); ok++; } } catch (e) {}
      }));
    }
    if (!ok) throw new Error('Sin red al instalar');
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('meca-sw-') && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function redConCopia(req) {
  const c = await caches.open(VERSION);
  const desdeRed = fetch(req, { cache: 'no-cache' }).then((r) => {
    if (r.ok && r.type === 'basic') c.put(req, r.clone());
    return r;
  });
  const copia = () => c.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === 'navigate' ? c.match('index.html') : undefined));
  const plazo = new Promise((res) => setTimeout(() => res(null), 4000));
  try {
    const r = await Promise.race([desdeRed, plazo.then(async () => (await copia()) || desdeRed)]);
    return r;
  } catch (err) {
    const r = await copia();
    if (r) return r;
    throw err;
  }
}

async function fuente(req) {
  const c = await caches.open(FUENTES);
  const guardada = await c.match(req);
  const red = fetch(req).then((r) => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => guardada);
  return guardada || red;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) e.respondWith(redConCopia(req));
  else if (NUBE.includes(url.hostname)) e.respondWith(fuente(req));
});
