/* Contador de visitas con GoatCounter (https://www.goatcounter.com).
 *
 * - Sin cookies y sin datos personales: GoatCounter solo recibe la página vista
 *   (por ejemplo «/MI-MECANOGRAF-A/#/juegos»), el tamaño de pantalla, el navegador
 *   y de qué web viene la visita. Nada del perfil ni de lo que se escribe.
 * - Mientras NOMBRE esté vacío no hace nada.
 * - No cuenta al abrir la web desde el ordenador (file://) ni en localhost.
 * - Para que no cuenten TUS visitas en un navegador: abre la web con
 *   #no-contarme al final de la dirección (otra vez para volver a contar).
 *
 * CÓMO QUITARLO: borrar este archivo y la línea <script src="js/visitas.js"> de index.html.
 */
(function () {
  'use strict';

  // ▼▼▼ ÚNICO SITIO QUE HAY QUE TOCAR: el nombre elegido en goatcounter.com ▼▼▼
  var NOMBRE = 'oscarlazaro';
  // ▲▲▲ Ejemplo: si tu panel es https://octavio.goatcounter.com, pon 'octavio' ▲▲▲

  var CLAVE_NO = 'skipgc'; // la misma clave que usa GoatCounter para no contar

  function local() {
    var h = location.hostname;
    return location.protocol === 'file:' || !h ||
      /(localhost$|^127\.|^10\.|^172\.(1[6-9]|2\d|3[01])\.|^192\.168\.|^0\.0\.0\.0$|^\[?::1\]?$)/.test(h);
  }
  function guardado(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  // Interruptor «no contarme» (lo resolvemos aquí, sin ventanas emergentes).
  if (location.hash === '#no-contarme' || location.hash === '#toggle-goatcounter') {
    var yaNo = guardado(CLAVE_NO) === 't';
    try { yaNo ? localStorage.removeItem(CLAVE_NO) : localStorage.setItem(CLAVE_NO, 't'); } catch (e) {}
    history.replaceState(null, '', location.pathname + location.search + '#/inicio');
    var msg = yaNo ? 'Contador de visitas activado otra vez en este navegador.'
                   : 'Listo: tus visitas desde este navegador ya no se cuentan.';
    window.addEventListener('load', function () {
      setTimeout(function () { var U = window.MECA && MECA.util; if (U && U.aviso) U.aviso(msg); }, 600);
    });
  }

  var nombre = String(NOMBRE || '').trim().toLowerCase();
  if (!nombre || !/^[a-z0-9-]+$/.test(nombre) || local() || guardado(CLAVE_NO) === 't') return;

  // La web usa rutas con # (#/juegos). GoatCounter, por sí solo, ignora lo que va
  // tras el #, así que le pasamos nosotros la ruta. Solo los 2 primeros tramos
  // (#/practica/texto) para que las estadísticas salgan agrupadas y limpias.
  function ruta() {
    var partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).slice(0, 2);
    var h = partes.length ? '#/' + partes.join('/') : '#/inicio';
    return location.pathname + h;
  }

  var ultima = null;
  function contar() {
    var r = ruta();
    if (r === ultima || !window.goatcounter || !window.goatcounter.count) return;
    ultima = r;
    window.goatcounter.count({ path: r });
  }

  function arrancar() {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + nombre + '.goatcounter.com/count');
    s.setAttribute('data-goatcounter-settings', '{"no_onload": true, "no_events": true}');
    s.onload = function () {
      contar();
      window.addEventListener('hashchange', function () { setTimeout(contar, 50); });
    };
    document.head.appendChild(s);
  }

  // Esperamos a que la web haya cargado y elegido su primera pantalla.
  if (document.readyState === 'complete') arrancar();
  else window.addEventListener('load', arrancar);
})();
