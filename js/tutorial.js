/* Mini tutorial para quien empieza (18/12/2026, PLAN.md §32).
   4 tarjetas cortas con Octavio que agrupan las pestañas en 4 ideas: aprender, practicar,
   medirte y objetivos + tu pulpo. Sale solo UNA vez, justo al terminar las pruebas iniciales y
   elegir objetivos (perfiles nuevos: clave «alta» con metas: true). Se puede saltar y volver a ver
   desde Perfil y ajustes › «Ver el mini tutorial» (o con MECA.tutorial.abrir()).
   Se apunta en los ajustes del perfil: S.tutorialVisto = 'AAAA-MM-DD' (así entra en exportar sin tocar js/almacen.js).
   Si existe la pestaña «Pase» (js/pase.js), la 4.ª tarjeta la menciona sola.
   Para quitarlo: borra este archivo, su línea en js/datos.js, la llamada en js/app.js,
   el botón de js/vistas/perfil.js y el bloque «Mini tutorial» de css/app.css. */
(function () {
  const U = MECA.util, A = MECA.alm;

  /* Cada paso: icono, título, frase y pestañas que se iluminan en el menú (data-r) */
  function pasos() {
    const pase = !!(MECA.pase && document.querySelector('#navLinks [data-r="pase"]'));
    return [
      { ic: '🐙', tit: 'Aprende desde cero', txt: 'En <b>Aprender</b> hay lecciones cortas que te enseñan cada tecla con su dedo, mezcladas con <b>Minijuegos</b>. Si no sabes escribir sin mirar, empieza por aquí.',
        tabs: [['aprender', '🐙 Aprender'], ['juegos', '🎮 Minijuegos']], animo: 'animo' },
      { ic: '⌨️', tit: 'Practica con lo que te gusta', txt: 'El <b>Entrenador personal</b> te prepara la sesión de hoy. En <b>Práctica</b> escribes textos de tus temas y, dentro de Práctica, en <b>Crea historias</b> decides cómo sigue la historia.',
        tabs: [['entrenar', '💪 Entrenador'], ['practica', '⌨️ Práctica']], animo: 'feliz' },
      { ic: '📈', tit: 'Mira cuánto mejoras', txt: 'El <b>Examen</b> (dentro de Práctica) mide tu velocidad de verdad, <b>Fallos</b> te repasa las teclas que se te resisten y <b>Evolución</b> te enseña tus gráficas.',
        tabs: [['practica', '⏱️ Examen'], ['fallos', '🎯 Fallos'], ['evolucion', '📈 Evolución']], animo: 'sorpresa' },
      { ic: '🎩', tit: 'Unos minutos al día y tu pulpo crece', txt: `En <b>Objetivos</b> ves lo que llevas hoy y el reto del día${pase ? ', y en el <b>Pase</b> superas retos de velocidad con premio' : ''}. Todo lo que practicas da puntos: Octavio sube de nivel y desbloquea ropa en <b>Perfil y ajustes</b>.`,
        tabs: [['objetivos', '🏁 Objetivos']].concat(pase ? [['pase', '🏁 Pase']] : [], [['perfil', '🎩 Tu pulpo']]), animo: 'feliz' }
    ];
  }

  function pulpo(animo) {
    try { return MECA.avatar ? MECA.avatar.miPulpo({ animo }) : MECA.pulpo({ animo }); } catch (e) { return MECA.pulpo({ animo }); }
  }
  function iluminar(tabs) {
    U.$$('#navLinks [data-r]').forEach(a => a.classList.toggle('tut-luz', tabs.some(t => t[0] === a.dataset.r)));
  }

  let abierto = null;
  function abrir() {
    if (abierto) return;
    const P = pasos(); let i = 0;
    const previo = document.activeElement;
    const fondo = document.createElement('div');
    fondo.className = 'tut-fondo'; fondo.id = 'tutorial';
    fondo.innerHTML = `<div class="tut" role="dialog" aria-modal="true" aria-labelledby="tutTit">
      <button type="button" class="tut-x" aria-label="Cerrar el tutorial">✕</button>
      <div class="tut-pulpo"></div>
      <div class="tut-cuerpo">
        <p class="tut-num"></p>
        <h2 id="tutTit"></h2>
        <p class="tut-txt"></p>
        <div class="tut-tabs"></div>
        <div class="tut-pie"><div class="tut-puntos" aria-hidden="true">${P.map(() => '<i></i>').join('')}</div>
          <div class="tut-acts"><button type="button" class="btn alt peq" data-t="atras">← Atrás</button><button type="button" class="btn peq" data-t="sig">Siguiente →</button></div></div>
        <button type="button" class="tut-saltar" data-t="saltar">Saltar el tutorial</button>
      </div></div>`;
    document.body.appendChild(fondo);
    document.body.classList.add('con-tutorial');
    const $ = s => fondo.querySelector(s);
    function pintar() {
      const p = P[i], ult = i === P.length - 1;
      $('.tut-pulpo').innerHTML = pulpo(p.animo);
      $('.tut-num').textContent = `${p.ic} ${i + 1} de ${P.length}`;
      $('#tutTit').textContent = p.tit;
      $('.tut-txt').innerHTML = p.txt + (ult ? ' <span class="tut-nota">Puedes volver a ver esto en Perfil y ajustes.</span>' : '');
      $('.tut-tabs').innerHTML = p.tabs.map(t => `<span class="tut-tab">${t[1]}</span>`).join('');
      U.$$('.tut-puntos i', fondo).forEach((x, k) => x.classList.toggle('on', k === i));
      $('[data-t=atras]').hidden = i === 0;
      $('[data-t=sig]').textContent = ult ? '¡A teclear! 🐙' : 'Siguiente →';
      $('.tut-saltar').hidden = ult;
      $('.tut').classList.remove('entra'); void $('.tut').offsetWidth; $('.tut').classList.add('entra');
      iluminar(p.tabs);
      $('[data-t=sig]').focus();
    }
    function cerrar() {
      const S = A.ajustes(); S.tutorialVisto = U.hoy(); A.guardarAjustes(S);
      document.removeEventListener('keydown', teclas, true);
      fondo.remove(); document.body.classList.remove('con-tutorial'); iluminar([]);
      abierto = null;
      if (previo && previo.focus && previo.isConnected) previo.focus();
    }
    function teclas(e) {
      /* el tutorial se queda con las teclas: no llegan a juegos ni al motor */
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); cerrar(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (i < P.length - 1) { i++; pintar(); } }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (i > 0) { i--; pintar(); } }
      else if (e.key === 'Tab') {
        const f = U.$$('button:not([hidden])', fondo); const a = f.indexOf(document.activeElement);
        e.preventDefault(); f[(a + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    }
    fondo.addEventListener('click', e => {
      const b = e.target.closest('[data-t], .tut-x');
      if (!b) { if (e.target === fondo) cerrar(); return; }
      const t = b.dataset.t;
      if (t === 'sig') { if (i < P.length - 1) { i++; pintar(); } else cerrar(); }
      else if (t === 'atras') { i--; pintar(); }
      else cerrar();
    });
    document.addEventListener('keydown', teclas, true);
    abierto = { cerrar };
    pintar();
  }

  /* Se llama tras pintar cada sección (js/app.js). Solo perfiles nuevos que acaban de terminar el alta. */
  function tras(r) {
    if (abierto || r === 'prueba' || r === 'hola' || r === 'bienvenida' || r === 'invitado') return;
    const alta = A.get('alta', null);
    if (!alta || !alta.metas || A.ajustes().tutorialVisto) return;
    setTimeout(() => { if (!abierto && !A.ajustes().tutorialVisto && A.activo()) abrir(); }, 700);
  }

  MECA.tutorial = { abrir, tras, pasos, cerrar: () => abierto && abierto.cerrar() };
})();
