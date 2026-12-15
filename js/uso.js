/* Uso de la web: cuenta el tiempo que la web está abierta y en uso (pestaña visible y con
   actividad en los últimos 2 minutos), por perfil y por día. Se guarda en la clave «uso»:
   { desde: 'AAAA-MM-DD', dias: { 'AAAA-MM-DD': segundos } }.
   Los días anteriores a que existiera esta función se estiman con el tiempo de las sesiones.
   Para quitarlo: borra este archivo, su línea en js/datos.js y la pestaña «Uso» de Evolución. */
(function () {
  const U = MECA.util, A = MECA.alm;
  const PASO = 15;              /* cada cuántos segundos se apunta */
  const INACTIVO = 120 * 1000;  /* sin tocar nada durante 2 min = no cuenta */
  let ultimaActividad = Date.now();
  ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchstart', 'scroll'].forEach(ev =>
    window.addEventListener(ev, () => { ultimaActividad = Date.now(); }, { passive: true, capture: true }));

  const leer = () => Object.assign({ desde: null, dias: {} }, A.get('uso', {}));
  function apuntar(seg) {
    if (!A.activo()) return;
    const u = leer(), hoy = U.hoy();
    if (!u.desde) u.desde = hoy;
    u.dias[hoy] = (u.dias[hoy] || 0) + seg;
    A.set('uso', u);
  }
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - ultimaActividad > INACTIVO) return;
    apuntar(PASO);
  }, PASO * 1000);

  /* Segundos por sección y día a partir de las sesiones guardadas */
  function sesionesPorDia(ses) {
    const D = {};
    (ses || A.sesiones()).forEach(h => {
      const d = D[h.dia] || (D[h.dia] = { s: 0, secciones: {}, n: 0 });
      d.s += h.s || 0; d.n++;
      d.secciones[h.seccion] = (d.secciones[h.seccion] || 0) + (h.s || 0);
    });
    return D;
  }

  MECA.uso = {
    /* Lista de días con uso, del más reciente al más antiguo:
       {dia, s (tiempo en la web), escribiendo (s de sesiones), sesiones, secciones, estimado} */
    dias(ses) {
      const u = leer(), S = sesionesPorDia(ses);
      const todos = new Set([...Object.keys(u.dias), ...Object.keys(S)]);
      return [...todos].sort().reverse().map(dia => {
        const sd = S[dia] || { s: 0, secciones: {}, n: 0 };
        const medido = u.desde && dia >= u.desde && u.dias[dia] !== undefined;
        return { dia, s: Math.max(medido ? u.dias[dia] : 0, sd.s), escribiendo: sd.s, sesiones: sd.n, secciones: sd.secciones, estimado: !medido };
      }).filter(d => d.s > 0);
    },
    total(ses) { return MECA.uso.dias(ses).reduce((a, d) => a + d.s, 0); },
    desde() { return leer().desde; },
    apuntar
  };
})();
