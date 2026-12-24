/* Sin conexión e instalar (PWA).
 *
 * - Registra sw.js (solo en http/https; en file:// no hace nada y la web funciona igual de siempre).
 * - Avisa con amabilidad cuando se pierde o vuelve la conexión, y cuando hay una versión nueva de la web.
 * - Ofrece instalar la web como aplicación (Chrome/Edge/Android con botón; en iPhone, con las instrucciones).
 * - Para el futuro multijugador: MECA.conexion.enLinea() y MECA.conexion.requiere('Las salas') devuelven
 *   false y avisan si no hay red; el evento 'meca:conexion' (detail.enLinea) avisa de los cambios.
 *
 * Qué funciona SIN conexión (todo lo que usa solo este dispositivo): lecciones, práctica, historias, examen,
 * fallos, minijuegos, pase, estadísticas, perfil, exportar/importar. Qué necesita internet: el contador de
 * visitas (GoatCounter), las tipografías la primera vez y, cuando exista, el multijugador.
 *
 * Guarda solo una clave global meca2.instalar (si se pulsó «Ahora no»). No toca los datos de ningún perfil.
 * CÓMO QUITARLO: borrar este archivo, sw.js, manifest.webmanifest, su línea en js/datos.js, la línea
 * <link rel="manifest"> y el span #estadoRed de index.html, el bloque «Sin conexión» de css/app.css y
 * el panel de js/vistas/perfil.js (busca MECA.conexion).
 */
(function () {
  'use strict';
  const M = window.MECA = window.MECA || {};
  const CLAVE = 'meca2.instalar';
  const web = /^https?:$/.test(location.protocol);
  let diferido = null;           /* evento beforeinstallprompt guardado */
  let registro = null;
  let hubo = !!(web && navigator.serviceWorker && navigator.serviceWorker.controller);

  const aviso = (m) => { try { M.util.aviso(m); } catch (e) {} };
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } };
  const guardar = (v) => { try { localStorage.setItem(CLAVE, v); } catch (e) {} };

  const C = M.conexion = {
    soportado: web && 'serviceWorker' in navigator,
    enLinea: () => navigator.onLine !== false,
    instalada: () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true,
    instalable: () => !!diferido,
    ios: () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    /* Para funciones que dependen de internet (multijugador, etc.): devuelve true si se puede seguir. */
    requiere(que) {
      if (C.enLinea()) return true;
      aviso((que || 'Esto') + ' necesita conexión a internet. Lo demás de Octavio sigue funcionando sin ella.');
      return false;
    },
    /* Cuántos archivos hay guardados para usar sin conexión (0 si aún no). */
    async guardados() {
      if (!window.caches) return 0;
      try { const ks = await caches.keys(); let n = 0; for (const k of ks) if (k.startsWith('meca-sw-')) n += (await (await caches.open(k)).keys()).length; return n; } catch (e) { return 0; }
    },
    async instalar() {
      if (!diferido) return false;
      diferido.prompt();
      const r = await diferido.userChoice.catch(() => null);
      diferido = null; pintarBarra(); document.dispatchEvent(new Event('meca:instalable'));
      return !!(r && r.outcome === 'accepted');
    },
    async buscarActualizacion() {
      if (!registro) return false;
      try { await registro.update(); return true; } catch (e) { return false; }
    },
    /* HTML del panel de Perfil y ajustes; después, C.enlazarPanel(contenedor). */
    panelHtml() {
      return '<div class="panel seccion-perfil" id="panelConexion"><h2>Sin conexión e instalar</h2>' +
        '<p id="cnEstado" class="mute">Comprobando…</p>' +
        '<p class="mute"><b>Funciona sin conexión:</b> lecciones, práctica, historias, examen, fallos, minijuegos, pase, estadísticas y tu perfil. Tus datos se guardan en este dispositivo.<br>' +
        '<b>Necesita internet:</b> el contador de visitas, las tipografías la primera vez y, cuando llegue, el multijugador.</p>' +
        '<div class="acts" id="cnActs" style="margin-top:8px"></div><div id="cnMsg" class="note" role="status"></div></div>';
    },
    async enlazarPanel(raiz) {
      const est = raiz.querySelector('#cnEstado'), acts = raiz.querySelector('#cnActs'), msg = raiz.querySelector('#cnMsg');
      if (!est) return;
      const pintar = async () => {
        const n = await C.guardados();
        const partes = [];
        if (!web) partes.push('Estás abriendo la web como archivo del ordenador: así ya funciona sin internet, pero no se puede instalar. Para instalarla, ábrela desde su dirección en internet.');
        else if (!C.soportado) partes.push('Este navegador no permite guardar la web para usarla sin conexión.');
        else if (n > 20 && navigator.serviceWorker.controller) partes.push('✅ Lista para usar sin conexión (' + n + ' archivos guardados en este dispositivo).');
        else partes.push('⏳ Preparando el modo sin conexión: se guarda la primera vez que abres la web con internet. Vuelve a abrirla en unos segundos.');
        if (C.instalada()) partes.push('Ya la tienes instalada como aplicación.');
        else if (C.instalable()) partes.push('Puedes instalarla como una aplicación (icono propio y sin barra del navegador).');
        else if (C.ios() && web) partes.push('Para instalarla en iPhone o iPad: pulsa Compartir y luego «Añadir a pantalla de inicio».');
        else if (web && C.soportado) partes.push('Para instalarla, usa el menú del navegador («Instalar aplicación» o «Añadir a pantalla de inicio»).');
        est.textContent = partes.join(' ');
        acts.innerHTML = '';
        if (C.instalable()) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Instalar Octavio'; b.onclick = async () => { if (await C.instalar()) msg.textContent = 'Instalada. Ábrela desde el icono.'; pintar(); }; acts.appendChild(b); }
        if (registro) { const b = document.createElement('button'); b.className = 'btn alt'; b.textContent = 'Buscar versión nueva'; b.onclick = async () => { msg.textContent = (await C.buscarActualizacion()) ? 'Comprobado. Si hay algo nuevo, se aplicará al recargar.' : 'No se ha podido comprobar (¿sin conexión?).'; }; acts.appendChild(b); }
      };
      pintar();
      document.addEventListener('meca:instalable', pintar, { once: true });
    }
  };

  /* ——— Estado de conexión ——— */
  function pintarEstado() {
    document.documentElement.classList.toggle('sin-conexion', !C.enLinea());
    const s = document.getElementById('estadoRed');
    if (s) s.hidden = C.enLinea();
  }
  window.addEventListener('offline', () => {
    pintarEstado();
    aviso('Sin conexión. Puedes seguir practicando: tus datos se guardan en este dispositivo.');
    document.dispatchEvent(new CustomEvent('meca:conexion', { detail: { enLinea: false } }));
  });
  window.addEventListener('online', () => {
    pintarEstado();
    aviso('Conexión recuperada.');
    document.dispatchEvent(new CustomEvent('meca:conexion', { detail: { enLinea: true } }));
  });

  /* ——— Instalar: barra amable, una sola vez si se descarta ——— */
  function pintarBarra() {
    let b = document.getElementById('barraInstalar');
    if (!diferido || leer() === 'no' || C.instalada()) { if (b) b.remove(); return; }
    if (b) return;
    b = document.createElement('div');
    b.id = 'barraInstalar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Instalar Octavio');
    b.innerHTML = '<span>Puedes instalar Octavio y usarlo también sin conexión.</span><button class="btn peq" type="button" data-i="si">Instalar</button><button class="btn alt peq" type="button" data-i="no">Ahora no</button>';
    b.onclick = async (e) => {
      const q = e.target.getAttribute && e.target.getAttribute('data-i');
      if (q === 'si') await C.instalar();
      else if (q === 'no') { guardar('no'); b.remove(); aviso('De acuerdo. Si cambias de idea, está en Perfil y ajustes.'); }
    };
    const f = document.querySelector('footer');
    if (f) f.parentNode.insertBefore(b, f); else document.body.appendChild(b);
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); diferido = e; document.dispatchEvent(new Event('meca:instalable')); setTimeout(pintarBarra, 15000); });
  window.addEventListener('appinstalled', () => { diferido = null; pintarBarra(); aviso('¡Octavio instalada!'); });

  /* ——— Service worker ——— */
  if (C.soportado) {
    const registrar = () => navigator.serviceWorker.register('sw.js').then((r) => {
      registro = r;
      r.addEventListener('updatefound', () => {
        const w = r.installing; if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed') {
            if (hubo) aviso('Hay una versión nueva de Octavio. Recarga la página para usarla.');
            else aviso('Octavio ya funciona sin conexión.');
          }
        });
      });
    }).catch(() => {});
    if (document.readyState === 'complete') registrar(); else window.addEventListener('load', registrar);
  }
  document.addEventListener('DOMContentLoaded', () => { pintarEstado(); if (!C.enLinea()) setTimeout(() => aviso('Sin conexión: la web sigue funcionando con lo guardado.'), 1200); });
})();
