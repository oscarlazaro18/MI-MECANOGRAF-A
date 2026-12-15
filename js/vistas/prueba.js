/* Primeros pasos de un perfil nuevo: tras elegir nombre y temas, dos pruebas de 1 minuto para
   saber tu nivel y después eliges tu objetivo de la semana y del mes (js/metas.js).
   Estado en la clave «alta»: { pruebas: 0-2, metas: bool, saltado: bool }. Los perfiles que ya
   existían antes no tienen «alta» y no pasan por aquí. */
(function () {
  const U = MECA.util, A = MECA.alm, VU = () => MECA.vistaUtil;
  const N = 2, SEG = 60;
  const alta = () => A.get('alta', null);
  const guardarAlta = a => A.set('alta', a);
  MECA.alta = { pendiente: () => { const a = alta(); return !!a && !a.metas && !a.saltado; } };

  function pasos(a) {
    const p = i => `<li class="${i < a.pruebas ? 'hecho' : i === a.pruebas ? 'act' : ''}">${i < N ? 'Prueba ' + (i + 1) : 'Tus objetivos'}</li>`;
    return `<ol class="pasos-alta">${[0, 1, 2].map(p).join('')}</ol>`;
  }

  function textoPrueba() {
    const temas = MECA.gen.temasDeGustos ? MECA.gen.temasDeGustos() : [];
    let l = U.barajar(MECA.gen.textos(temas.length ? temas : null, 'corto'));
    if (!l.length) l = U.barajar(MECA.gen.textos(null));
    let txt = ''; const ids = [];
    for (const t of l) { if (txt.length >= SEG * 9) break; txt += (txt ? ' ' : '') + U.limpiarTexto(t.texto); ids.push(t.id); }
    return { txt, ids };
  }

  MECA.vistas.prueba = {
    titulo: 'Tu punto de partida',
    render(main) {
      const a = alta() || { pruebas: 0, metas: false };
      if (!alta()) guardarAlta(a);
      const p = A.activo();
      if (a.pruebas >= N) return objetivos(main, a);
      const i = a.pruebas;
      main.innerHTML = `<section class="band stage pegado"><div class="wrap">
        ${pasos(a)}
        <div class="saludo compacto" id="pIntro">${MECA.avatar ? MECA.avatar.miPulpo({ animo: 'animo', clase: 'bota' }) : MECA.pulpo({ animo: 'animo', clase: 'bota' })}<div>
          <h1>${i === 0 ? `¡Encantado, ${U.esc(p.nombre)}! Vamos a ver cómo escribes` : '¡Una más y listo!'}</h1>
          <p class="mute">${i === 0 ? 'Son dos pruebas cortas de 1 minuto con textos de tus temas. No es un examen de verdad: escribe tranquilo, como te salga. Con esto sé de dónde partes y te propongo un objetivo a tu medida.' : 'La segunda prueba confirma tu nivel. Igual que antes: 1 minuto, a tu ritmo.'}</p>
          <div class="acts"><button class="btn" id="pGo">Empezar la prueba ${i + 1} de ${N}</button>${i === 0 ? '<button class="btn alt peq" id="pSaltar">Ahora no</button>' : ''}</div></div></div>
        <div id="pEsc"></div></div></section>`;
      const saltar = U.$('#pSaltar', main);
      if (saltar) U.confirmarDoble(saltar, () => { a.saltado = true; guardarAlta(a); location.hash = '#/inicio'; }, '¿Seguro? Pulsa otra vez');
      U.$('#pGo', main).onclick = () => {
        const { txt, ids } = textoPrueba();
        U.$('#pIntro', main).hidden = true;
        const esc = VU().escenario(U.$('#pEsc', main), {
          modo: 'tiempo', duracion: SEG, texto: txt, retroceso: true, pausable: false, inactividad: 0, fallo: MECA.alm.ajustes().modoFallo === 'parar' ? 'segundo' : MECA.alm.ajustes().modoFallo,
          etiqueta: `Prueba ${i + 1}: escribe aquí`,
          onReiniciar: () => MECA.ir(),
          onFin: res => {
            MECA.estad.registrar({ seccion: 'examen', modo: '1 min', titulo: `Prueba de nivel ${i + 1}`, textos: ids, longitud: 'medio', prueba: true }, res);
            a.pruebas = i + 1; guardarAlta(a);
            VU().mostrarResultado(esc, res, {
              titulo: 'palabras por minuto',
              nota: i + 1 < N ? '¡Prueba hecha! Ahora la segunda.' : '¡Hecho! Ya sé tu nivel. Vamos a elegir tus objetivos.',
              botones: `<button class="btn" data-a="sig">${i + 1 < N ? 'Ir a la prueba 2' : 'Elegir mis objetivos'}</button>`
            });
            esc.res.querySelector('[data-a=sig]').onclick = () => MECA.ir();
          }
        });
        esc.motor.foco();
      };
    }
  };

  function objetivos(main, a) {
    const pr = A.sesiones().filter(h => h.prueba);
    const b = MECA.metas.base();
    main.innerHTML = `<section class="band"><div class="wrap estrecho">
      ${pasos(a)}
      <div class="saludo compacto">${MECA.avatar ? MECA.avatar.miPulpo({ animo: 'feliz', clase: 'bota' }) : MECA.pulpo({ animo: 'feliz' })}<div>
        <h1>${pr.length ? `Escribes a unas ${Math.round(b.ppm)} palabras por minuto` : 'Elige tus objetivos'}</h1>
        <p class="mute">Ahora elige un objetivo para esta semana y otro para este mes. Te recomiendo «Fácil» para empezar: cuando lo consigas, tu pulpo gana experiencia y podrás subir de nivel.</p></div></div>
      <div id="pMetas"></div></div></section>`;
    MECA.metas.selector(U.$('#pMetas', main), ok => {
      a.metas = true; guardarAlta(a);
      U.aviso('¡Objetivos guardados! Los verás siempre en Inicio.');
      location.hash = '#/inicio';
    }, { forzar: true, sinBase: true, textoBoton: '¡A por ellos!' });
  }
})();
