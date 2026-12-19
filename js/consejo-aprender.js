/* Aprender, más a la vista:
   1) Quien crea su perfil diciendo que empieza de cero va a Aprender › Iniciación al terminar
      las 2 pruebas de 30 s y sus objetivos (desde el 16/12/2026 ya no se las salta; js/vistas/prueba.js).
   2) Si esa persona entra en Historias o en Práctica antes de terminar Iniciación, sale un aviso
      amable el 75 % de las veces (al azar; PROBABILIDAD). Moverse dentro de la misma sección
      (abrir un texto y volver) no vuelve a tirar el dado. Desde el 16/12/2026 no hay «No volver
      a mostrar»: el aviso deja de salir al terminar Iniciación. Se apunta S.avisoAprender.ultimo.
   3) En el menú, «Aprender» va destacado (sin etiqueta «Empieza aquí» desde el 16/12/2026).
   Para quitarlo: borra este archivo y su línea en js/datos.js (y la llamada en js/app.js). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const PROBABILIDAD = 0.75;  /* antes: como mucho una vez cada 3 días */
  let ultimaSeccion = null;

  function leccionesHechas() {
    const L = MECA.iniciacion ? MECA.iniciacion.lista() : [];
    const pr = MECA.progreso ? MECA.progreso.get().lecciones : {};
    return { hechas: L.filter(l => pr[l.id]).length, total: L.length };
  }
  /* Perfil nuevo: empieza de cero, o creado hace menos de 14 días; y sin terminar Iniciación */
  function novato() {
    const p = A.activo(); if (!p) return false;
    const S = A.ajustes(), { hechas, total } = leccionesHechas();
    if (total && hechas >= total) return false;
    if (S.sabe === 'si') return false;
    if (S.sabe !== 'no' && MECA.estad.medibles(null, 20).slice(-5).some(h => h.ppm >= 25)) return false;
    return S.sabe === 'no' || (Date.now() - (p.creado || 0)) < 14 * 864e5;
  }
  function tocaAviso() {
    const S = A.ajustes();
    if (S.sabe !== 'no') return false;
    const { hechas, total } = leccionesHechas();
    if (!total || hechas >= total) return false;
    return Math.random() < PROBABILIDAD;
  }
  function guardarAv(c) { const S = A.ajustes(); S.avisoAprender = Object.assign({}, S.avisoAprender || {}, c); A.guardarAjustes(S); }

  /* Se llama tras pintar cada sección (js/app.js) */
  function tras(main, r, params) {
    marcarMenu();
    /* Crea historias es una pestaña de Práctica desde el 18/12/2026, pero cuenta como sección aparte */
    if (r === 'practica' && params[0] === 'historias') { r = 'historias'; params = params.slice(1); }
    const vieneDeFuera = r !== ultimaSeccion; ultimaSeccion = r;
    const esLista = (r === 'historias' || r === 'practica') && !params[0];
    if (!esLista || !vieneDeFuera || !tocaAviso()) return;
    const wrap = main.querySelector('.wrap'); if (!wrap) return;
    const { hechas, total } = leccionesHechas();
    const sig = MECA.hola && MECA.hola.sugerencia ? MECA.hola.sugerencia() : { href: '#/iniciacion' };
    const href = sig.href.indexOf('#/iniciacion') === 0 ? sig.href : '#/iniciacion';
    const div = document.createElement('div');
    div.className = 'consejo-apr'; div.setAttribute('role', 'note');
    div.innerHTML = `${MECA.miPulpo({ animo: 'animo', clase: 'mini' })}<div><b>Un consejo de Octavio</b>
      <p>Lo que mejor funciona es aprender primero a teclear con cada dedo en su tecla y después practicar con ${r === 'historias' ? 'historias' : 'textos'}. Así no se cogen malos hábitos y luego vas mucho más rápido.${hechas ? ` Llevas ${hechas} de ${total} lecciones.` : ''}</p>
      <div class="chips"><a class="btn peq" href="${href}">🐙 Ir a Aprender</a><button type="button" class="btn alt peq" data-c="luego">Ahora no</button></div></div>`;
    wrap.prepend(div);
    guardarAv({ ultimo: U.hoy() });
    const cerrar = () => { div.hidden = true; };
    div.querySelector('[data-c=luego]').onclick = cerrar;
  }

  /* Destaca «Aprender» en el menú y apunta su enlace a donde toca */
  function marcarMenu() {
    const n = novato(), S = A.ajustes();
    document.body.classList.toggle('novato', n);
    const dest = S.sabe === 'algo' ? '#/intermedio' : '#/iniciacion';
    U.$$('.apr-link').forEach(a => a.setAttribute('href', dest));
  }

  MECA.consejoAprender = { tras, novato, marcarMenu, tocaAviso, PROBABILIDAD };
})();
