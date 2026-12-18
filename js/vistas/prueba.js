/* Primeros pasos de un perfil nuevo: tras elegir nombre y temas, dos pruebas de 30 segundos para
   saber tu nivel y después eliges tu objetivo de la semana y del mes (js/metas.js).
   Desde el 16/12/2026: 30 s (antes 60; cambia SEG), las hace TODO perfil nuevo (también quien
   empieza de cero, con texto sencillo: textoSencillo) y son obligatorias (sin «Ahora no»; js/app.js
   devuelve aquí desde cualquier sección). Se guardan con prueba:true y metas.base() las usa aunque
   no lleguen al minuto de la marca principal (js/validez.js no cambia: no suben la marca).
   Estado en la clave «alta»: { pruebas: 0-2, metas: bool, saltado: bool, principiante: bool }.
   Los perfiles que ya existían antes no tienen «alta» y no pasan por aquí. */
(function () {
  const U = MECA.util, A = MECA.alm, VU = () => MECA.vistaUtil;
  const N = 2, SEG = 30;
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

  /* Quien empieza de cero: palabras cortas y frecuentes, sin tildes ni mayúsculas, para que no se agobie */
  function textoSencillo() {
    const P = (MECA.datos.palabras && MECA.datos.palabras.comunes) || [];
    let l = P.map(w => w.toLowerCase()).filter(w => /^[a-zñ]{2,5}$/.test(w));
    if (l.length < 20) l = ['casa', 'mesa', 'sol', 'mar', 'pan', 'dedo', 'tecla', 'gato', 'luna', 'agua', 'rio', 'pie', 'mano', 'flor', 'dia', 'paso', 'nube', 'rosa', 'lado', 'uno'];
    const out = [];
    while (out.join(' ').length < SEG * 10) out.push(...U.barajar(l.slice()));
    return { txt: out.join(' ').slice(0, SEG * 10).replace(/\s\S*$/, ''), ids: [] };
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
          <p class="mute">${i === 0 ? (a.principiante ? 'Son dos pruebas muy cortas de 30 segundos con palabras sencillas. Si aún no sabes escribir con todos los dedos, no pasa nada: escribe como puedas, despacio. Es solo para saber de dónde partes; después empezamos a aprender paso a paso.' : 'Son dos pruebas cortas de 30 segundos con textos de tus temas. No es un examen de verdad: escribe tranquilo, como te salga. Con esto sé de dónde partes y te propongo un objetivo a tu medida.') : 'La segunda prueba confirma tu nivel. Igual que antes: 30 segundos, a tu ritmo.'}</p>
          <div class="acts"><button class="btn" id="pGo">Empezar la prueba ${i + 1} de ${N}</button></div>
          ${i === 0 && !a.principiante && MECA.ahorro ? MECA.ahorro.tarjetaTecnica() : ''}</div></div>
        <div id="pEsc"></div></div></section>`;
      if (MECA.ahorro) MECA.ahorro.enlazar(main);
      U.$('#pGo', main).onclick = () => {
        const { txt, ids } = a.principiante ? textoSencillo() : textoPrueba();
        U.$('#pIntro', main).hidden = true;
        const esc = VU().escenario(U.$('#pEsc', main), {
          modo: 'tiempo', duracion: SEG, texto: txt, retroceso: true, pausable: false, inactividad: 0, fallo: MECA.alm.ajustes().modoFallo === 'parar' ? 'segundo' : MECA.alm.ajustes().modoFallo,
          etiqueta: `Prueba ${i + 1}: escribe aquí`,
          onReiniciar: () => MECA.ir(),
          onFin: res => {
            MECA.estad.registrar({ seccion: 'examen', modo: '30 s', titulo: `Prueba de nivel ${i + 1}`, textos: ids, longitud: 'corto', prueba: true }, res);
            a.pruebas = i + 1; guardarAlta(a);
            VU().mostrarResultado(esc, res, {
              titulo: 'palabras por minuto',
              nota: (i + 1 < N ? '¡Prueba hecha! Ahora la segunda.' : a.principiante ? '¡Hecho! Ya sé de dónde partes. Elige tus objetivos y empezamos a aprender.' : '¡Hecho! Ya sé tu nivel. Vamos a elegir tus objetivos.') +
                (MECA.ahorro && !a.principiante ? MECA.ahorro.frase(res.ppm, { enlace: false, inicio: null }) : ''),
              botones: `<button class="btn" data-a="sig">${i + 1 < N ? 'Ir a la prueba 2' : 'Elegir mis objetivos'}</button>`
            });
            esc.res.querySelector('[data-a=sig]').onclick = () => MECA.ir();
            if (MECA.ahorro) MECA.ahorro.enlazar(esc.res);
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
      /* quien empieza de cero sigue en Aprender › Iniciación */
      if (a.principiante) { U.aviso('¡Objetivos guardados! Empezamos por lo básico: cada dedo en su tecla.'); location.hash = '#/iniciacion'; }
      else { U.aviso('¡Objetivos guardados! Los verás siempre en Inicio.'); location.hash = '#/inicio'; }
    }, { forzar: true, sinBase: true, textoBoton: '¡A por ellos!' });
  }
})();
