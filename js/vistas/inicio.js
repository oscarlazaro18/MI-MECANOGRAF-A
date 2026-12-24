/* Pantalla de inicio, compacta y pensada para enganchar: tu pulpo, el bocadillo de Octavio
   («Seguimos donde lo dejamos» + un mini reto en una línea, js/guia.js) con la rueda del objetivo de hoy a la derecha, y tarjetas grandes con una explicación de cada modo (los objetivos y el reto del día van en la pestaña Objetivos). */
(function () {
  const U = MECA.util, A = MECA.alm;
  /* Mismo orden que las pestañas del menú (16/12/2026). Cada tarjeta: ruta, icono, título, color y una
     explicación corta de en qué consiste el modo (tarjetas grandes del 16/12/2026; ver PLAN.md §24). */
  const ACCESOS = [
    ['#/objetivos', '🏁', 'Objetivos', '#f59e0b', 'Elige cuánto quieres practicar esta semana y este mes, y mira cuánto te falta. Aquí también está el reto del día, uno nuevo cada día y con premio.'],
    ['#/iniciacion', '🐙', 'Aprender', '#ff6a3d', 'Lecciones cortas que te enseñan el teclado poco a poco, letra a letra y con el dedo correcto. Cada lección mezcla ejercicios y minijuegos para que no se haga pesado.'],
    ['#/juegos', '🎮', 'Minijuegos', '#a855f7', 'Explota burbujas, salva cangrejos o salta rocas escribiendo. La forma más divertida de coger soltura casi sin darte cuenta.'],
    ['#/entrenar', '💪', 'Entrenador personal', '#ef4444', 'Mira en qué teclas fallas o vas más lento y te prepara una sesión a tu medida. En unos 15 minutos trabajas justo lo que más te cuesta.'],
    ['#/practica', '⌨️', 'Práctica', '#3b82f6', 'Textos de verdad sobre los temas que te gustan, ordenados en carpetas. Si no sabes cuál elegir, pide uno al azar.'],
    ['#/practica/historias', '📖', 'Crea historias', '#14b8a6', 'Escribe una historia por partes y, al acabar cada una, decide qué pasa después. Cada historia tiene varios finales: ¿los descubrirás todos?'],
    ['#/practica/examen', '⏱️', 'Examen', '#64748b', 'Una prueba con reloj para saber tu velocidad y tu precisión de verdad. Repítela de vez en cuando y comprueba cuánto has mejorado.'],
    ['#/fallos', '🎯', 'Mis fallos', '#e11d48', 'Aquí se juntan las letras y palabras que más se te resisten. Repásalas con ejercicios cortos hasta que dejen de costarte.'],
    ['#/evolucion', '📈', 'Evolución', '#22c55e', 'Gráficas sencillas de tu velocidad, tu precisión y el tiempo que practicas. Así ves de un vistazo todo lo que has avanzado.'],
    ['#/perfil/pulpo', '🎩', 'Mi pulpo', '#ec4899', 'Viste a tu pulpo con ropa, colores y accesorios. Cuanto más practicas, más sube de nivel y más cosas desbloqueas.']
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
        <div class="ini-accesos grandes">${ACCESOS.map(([h, i, t, c, d]) => `<a class="acc-grande" href="${h}" style="--c:${c}"><span class="ag-cab"><span class="ico" aria-hidden="true">${i}</span><b>${t}</b></span><span class="ag-txt">${d}</span><span class="ag-ir">Entrar →</span></a>`).join('')}</div>
      </div></section>`;
      if (MECA.mascota) MECA.mascota.enlazar(main);
      if (MECA.guia) MECA.guia.enlazar(main);
      if (MECA.pulpoArrastre) MECA.pulpoArrastre.enlazar(main);
    }
  };
})();
