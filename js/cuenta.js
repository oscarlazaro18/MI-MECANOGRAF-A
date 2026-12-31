/* «Cuenta para mi media de PPM y precisión» (31/12/2026, PLAN.md §73).
   Un interruptor por texto o ejercicio. Si está apagado, la sesión se guarda igual en el historial,
   la racha y la XP, pero validez.js la deja fuera de las medias, marcas, objetivos y gráficas de ppm.
   Datos: clave de perfil «cuentaMedia» = { clave: true|false } (solo lo que el usuario ha cambiado).
   Sin entrada guardada se usa el valor de serie: apagado en entrenador personal, letras débiles y
   práctica de fallos, y en palabras sueltas, inventadas, tildes, números/signos, cifras y código; encendido en todo lo demás.
   No se modifica ninguna sesión: se calcula al leer, así que cambiar el interruptor vale también para las sesiones
   anteriores de ese texto y los perfiles antiguos no necesitan migración.
   CÓMO QUITARLO: borrar este archivo, su línea en js/datos.js, las llamadas a MECA.cuenta en validez.js,
   evolucion.js, estad-mas.js, pase.js, metas.js, practica.js, fallos.js y entrenar.js, y la clave 'cuentaMedia' en almacen.js. */
(function () {
  const A = MECA.alm;
  const SUELTOS = ['palabras', 'inventadas', 'acentos', 'numeros', 'cifras'];
  let memo = { k: null, s: null, o: {} };

  /* clave del ejercicio: el texto, o «sección:modo» si no es un texto concreto */
  const clave = h => h.textoId ? 't:' + h.textoId : (h.seccion || '') + ':' + (h.modo || '');
  /* valor de serie */
  function defecto(h) {
    if (h.seccion === 'fallos' || h.seccion === 'entreno') return false;
    if (h.seccion === 'practica' && !h.textoId && (SUELTOS.includes(h.modo) || /^codigo/.test(h.modo || ''))) return false;
    return true;
  }
  function mapa() {
    let k = null, s = null;
    try { k = A.clave('cuentaMedia'); s = localStorage.getItem(k); } catch (e) { return {}; }
    if (memo.k === k && memo.s === s) return memo.o;
    let o = {}; try { o = s ? JSON.parse(s) || {} : {}; } catch (e) { }
    memo = { k, s, o }; return o;
  }
  const C = MECA.cuenta = {
    clave, defecto,
    /* ¿esta sesión (o meta) cuenta para las medias? */
    cuenta(h) { const v = mapa()[clave(h)]; return v === undefined ? defecto(h) : !!v; },
    poner(h, v) { const m = Object.assign({}, mapa()); if (!!v === defecto(h)) delete m[clave(h)]; else m[clave(h)] = !!v; A.set('cuentaMedia', m); },
    /* Interruptor para ponerlo junto al texto. meta: {seccion, modo, textoId}. Devuelve el elemento. */
    interruptor(meta) {
      const el = document.createElement('label');
      el.className = 'sw cuenta-sw';
      el.innerHTML = '<input type="checkbox"><span>Cuenta para mi media de PPM y precisión</span>';
      const i = el.querySelector('input');
      const pinta = () => { el.title = i.checked ? 'Esta práctica entra en tu media de ppm y precisión.' : 'Esta práctica se guarda en el historial, la racha y la XP, pero no entra en tu media de ppm y precisión.'; };
      i.checked = C.cuenta(meta); pinta();
      i.onchange = () => { C.poner(meta, i.checked); pinta(); };
      return el;
    }
  };
})();
