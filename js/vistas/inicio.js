/* Pantalla de inicio, compacta y pensada para enganchar: tu pulpo, el bocadillo de Octavio
   («Seguimos donde lo dejamos» + un mini reto en una línea, js/guia.js) con la rueda del objetivo de hoy a la derecha, y accesos pequeños a todo (los objetivos y el reto del día van en la pestaña Objetivos). */
(function () {
  const U = MECA.util, A = MECA.alm;
  /* Mismo orden que las pestañas del menú (16/12/2026) */
  const ACCESOS = [
    ['#/objetivos', '🏁', 'Objetivos', 'Semana, mes y reto del día'],
    ['#/iniciacion', '🐙', 'Aprender', 'Lecciones con minijuegos'],
    ['#/juegos', '🎮', 'Minijuegos', 'Burbujas, cangrejos y más'],
    ['#/entrenar', '💪', 'Entrenador personal', 'Tu tecla más floja, en 15 min'],
    ['#/practica', '⌨️', 'Práctica', 'Textos de tus temas'],
    ['#/historias', '📖', 'Crea historias', 'Tú decides cómo sigue'],
    ['#/examen', '⏱️', 'Examen', '¿Cuánto has mejorado?'],
    ['#/fallos', '🎯', 'Mis fallos', 'Repasa lo que se resiste'],
    ['#/evolucion', '📈', 'Evolución', 'Tu progreso y tu uso'],
    ['#/perfil/pulpo', '🎩', 'Mi pulpo', 'Ropa, colores y niveles']
  ];
  MECA.vistas.inicio = {
    titulo: 'Inicio',
    render(main) {
      const p = A.activo(), S = A.ajustes(), ses = A.sesiones();
      if (S.sabe === 'algo') ACCESOS[1][0] = '#/intermedio';
      const guia = MECA.guia && S.guia !== false;
      const sug = MECA.hola && MECA.hola.sugerencia ? MECA.hola.sugerencia() : { href: '#/practica', txt: 'Practicar con un texto' };
      const hoy = MECA.estad.segundosDia(U.hoy(), ses), racha = MECA.estad.racha(ses);
      const animo = !ses.length ? '¡Tu pulpo está deseando empezar!' : hoy >= 60 ? `Hoy ya llevas ${U.minutos(hoy)}. ¡Qué bien!` : racha >= 2 ? `¡${racha} días seguidos! No rompas la racha.` : '¿Unos minutos hoy? Tu pulpo te lo agradecerá.';
      main.innerHTML = `<section class="band oscuro compacta inicio"><div class="wrap">
        <div class="ini-top">
          ${MECA.avatar ? MECA.avatar.tarjeta(p.nombre) : MECA.pulpo({ animo: 'feliz' })}
          <div class="ini-sig"><h1>¡Hola, ${U.esc(p.nombre)}!</h1>${guia ? `<div class="ini-bur">${MECA.guia.bocadillo()}${MECA.metas ? MECA.metas.tarjetaHoy(ses).replace('mt-tarjeta hoy-obj', 'mt-tarjeta hoy-obj junto') : ''}</div>` : `<div class="ini-bur"><p class="mute">${U.esc((MECA.mascota && MECA.mascota.estado(ses).frase) || animo)}</p>${MECA.metas ? MECA.metas.tarjetaHoy(ses).replace('mt-tarjeta hoy-obj', 'mt-tarjeta hoy-obj junto') : ''}</div>
            <div class="acts"><a class="btn grande" href="${sug.href}">▶ ${U.esc(sug.txt)}</a></div>`}</div>
        </div>
        <!-- Los objetivos de la semana y del mes y el reto del día viven en la pestaña Objetivos (MECA.vistas.objetivos, en js/vistas/evolucion.js) -->
        <div class="ini-accesos">${ACCESOS.map(([h, i, t, d]) => `<a class="acc-mini" href="${h}"><span class="ico" aria-hidden="true">${i}</span><span><b>${t}</b><small>${d}</small></span></a>`).join('')}</div>
      </div></section>`;
      if (MECA.mascota) MECA.mascota.enlazar(main);
      if (MECA.guia) MECA.guia.enlazar(main);
      if (MECA.pulpoArrastre) MECA.pulpoArrastre.enlazar(main);
    }
  };
})();
