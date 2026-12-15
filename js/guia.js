/* Guía de Octavio (Inicio): un bocadillo que dice qué hacer ahora según tu nivel.
   - Principiantes: la guía son las lecciones (la siguiente que toca).
   - Con experiencia: una ruta por etapas (técnica → precisión 95% → 25 → 35 → 45 → 60 → 75 ppm)
     y consejos según tus datos: minutos que faltan hoy, teclas débiles o lentas, examen pendiente,
     estancamiento, historias a medias, Intermedio/Avanzado, objetivos sin elegir…
   El botón «Otro consejo» pasa al siguiente. Se desactiva en Perfil y ajustes (S.guia = false).
   Para quitarla: borra este archivo, su línea en js/datos.js y la llamada en js/vistas/inicio.js. */
(function () {
  const U = MECA.util, A = MECA.alm;
  const ETAPAS = [
    { id: 'tecnica', t: 'Técnica' }, { id: 'precision', t: '95% precisión' },
    { id: 25, t: '25 ppm' }, { id: 35, t: '35 ppm' }, { id: 45, t: '45 ppm' }, { id: 60, t: '60 ppm' }, { id: 75, t: '75 ppm' }
  ];

  function datos() {
    const ses = A.sesiones(), S = A.ajustes();
    const med = MECA.estad.medibles(ses, 20);
    const ppm = med.length ? U.media(med.slice(-5).map(h => h.ppm)) : null;
    const prec = med.length ? U.media(med.slice(-10).map(h => h.prec)) : null;
    const L = MECA.iniciacion ? MECA.iniciacion.lista() : [];
    const pr = MECA.progreso ? MECA.progreso.get() : { lecciones: {}, historias: {}, intermedio: {}, avanzado: {} };
    const hechas = L.filter(l => pr.lecciones[l.id]).length;
    const tecnica = S.sabe === 'si' || (L.length && hechas >= L.length) || (ppm !== null && ppm >= 25 && S.sabe !== 'no');
    return { ses, S, med, ppm, prec, L, pr, hechas, tecnica };
  }

  function etapa(d) {
    const ok = e => e.id === 'tecnica' ? d.tecnica : e.id === 'precision' ? d.prec !== null && d.prec >= 95 : d.ppm !== null && d.ppm >= e.id;
    const i = ETAPAS.findIndex(e => !ok(e));
    return { i: i < 0 ? ETAPAS.length : i, ok };
  }

  /* Lista de consejos ordenada de más a menos importante: { txt, href, btn } */
  function consejos() {
    const d = datos(), out = [];
    const et = etapa(d);
    const sig = d.L.find(l => !d.pr.lecciones[l.id]);
    /* principiantes: las lecciones son la guía */
    if (!d.tecnica && sig) {
      out.push({ txt: d.hechas ? `Vas por la lección ${d.hechas + 1} de ${d.L.length}. Lo mejor ahora es seguir: «${sig.titulo}». Cada lección enseña unas teclas nuevas con su dedo.` : 'Empezamos por lo más importante: poner cada dedo en su tecla. La primera lección dura unos minutos y tiene minijuegos.', href: '#/iniciacion/' + sig.id, btn: d.hechas ? 'Seguir la lección' : 'Empezar la primera lección' });
    }
    const dia = MECA.metas ? MECA.metas.diario(d.ses) : null;
    if (dia && dia.hecho < dia.min) { const f = Math.ceil(dia.min - dia.hecho); out.push({ txt: `Te ${f === 1 ? 'falta 1 minuto' : 'faltan ' + f + ' minutos'} para tu objetivo de hoy. Un texto de tus temas y listo.`, href: '#/practica', btn: 'Practicar un texto' }); }
    if (MECA.metas && !MECA.metas.activa('semana')) out.push({ txt: 'Ponte un objetivo para esta semana: con una meta fácil es mucho más fácil volver cada día.', href: '#/evolucion/objetivos', btn: 'Elegir objetivo' });
    if (d.tecnica) {
      if (et.i === 1) out.push({ txt: `Tu precisión media es del ${U.num(d.prec, 1)}%. Antes de correr, apunta al 95%: escribe un poco más despacio y repasa tus fallos. La velocidad llega sola cuando no hay que corregir.`, href: '#/fallos', btn: 'Repasar mis fallos' });
      else if (et.i < ETAPAS.length) {
        const meta = ETAPAS[et.i].id;
        out.push({ txt: `Escribes a unas ${Math.round(d.ppm)} palabras por minuto. Siguiente parada: ${meta}. El truco: 10-15 minutos al día de textos de tus temas, mirando la pantalla y no el teclado, y un examen a la semana para medirte.`, href: '#/practica', btn: 'Ir a Práctica' });
      } else out.push({ txt: `¡Más de 75 ppm! Ahora el reto es la constancia y los signos: prueba Avanzado y los textos largos.`, href: '#/avanzado', btn: 'Ir a Avanzado' });
    }
    const deb = MECA.estad.debiles(3).filter(x => x.r > .06);
    if (d.tecnica && deb.length) out.push({ txt: `Las teclas que más se te resisten: ${deb.map(x => `«${x.c}»`).join(', ')}. Cinco minutos en Mis fallos y las domas.`, href: '#/fallos', btn: 'Practicar mis fallos' });
    if (MECA.estadMas) {
      const lentas = MECA.estadMas.lentas().filter(x => /[a-zñ]/.test(x.c));
      if (d.tecnica && lentas.length >= 5 && lentas[0].ms > 1.4 * U.media(lentas.map(x => x.ms))) out.push({ txt: `La «${lentas[0].c}» es la tecla que más tardas en pulsar. Un minijuego con tus teclas débiles la hará más rápida.`, href: '#/juegos', btn: 'Jugar' });
    }
    const ultEx = d.ses.filter(h => h.seccion === 'examen').pop();
    if (d.tecnica && (!ultEx || U.diasEntre(ultEx.dia, U.hoy()) >= 7)) out.push({ txt: ultEx ? `Hace ${U.diasEntre(ultEx.dia, U.hoy())} días de tu último examen. Haz uno de 1 o 3 minutos para ver cuánto has mejorado.` : 'Haz tu primer examen de 1 minuto: así sabrás tu punto de partida y podrás ver cómo mejoras.', href: '#/examen', btn: 'Hacer un examen' });
    if (d.tecnica && d.med.length >= 15) {
      const ant = U.media(d.med.slice(-15, -5).map(h => h.ppm)), ahora = U.media(d.med.slice(-5).map(h => h.ppm));
      if (ahora - ant < 1) out.push({ txt: `Llevas un tiempo alrededor de ${Math.round(ahora)} ppm. Para romper la meseta cambia de estímulo: textos largos, el minijuego Sprint o Intermedio.`, href: '#/intermedio', btn: 'Probar Intermedio' });
    }
    const hist = Object.entries(d.pr.historias || {}).find(([id, h]) => h.nodo && MECA.datos.historias[id] && !(MECA.datos.historias[id].nodos[h.nodo] || {}).fin);
    if (hist && d.tecnica) out.push({ txt: `Tienes «${MECA.datos.historias[hist[0]].titulo}» a medias. ¿Ves cómo sigue?`, href: '#/historias/' + hist[0], btn: 'Seguir la historia' });
    if (d.tecnica && d.ppm >= 30 && !Object.keys(d.pr.avanzado || {}).length) out.push({ txt: 'Ya vas con soltura: en Avanzado practicas números, signos y mayúsculas, lo que más cuesta en textos reales.', href: '#/avanzado', btn: 'Ir a Avanzado' });
    if (!out.length) out.push({ txt: '¡Todo en orden! Elige lo que más te apetezca: un minijuego, una historia o un texto.', href: '#/juegos', btn: 'Ir a Minijuegos' });
    return { lista: out, d, et };
  }

  function ruta(d, et) {
    if (!d.tecnica) return `<div class="g-ruta" aria-label="Lecciones hechas"><span class="g-et on">Lecciones ${d.hechas}/${d.L.length}</span></div>`;
    return `<ol class="g-ruta" aria-label="Tu ruta para mejorar">${ETAPAS.map((e, i) => `<li class="g-et${i < et.i ? ' hecha' : i === et.i ? ' on' : ''}"${i === et.i ? ' aria-current="step"' : ''}>${i < et.i ? '✓ ' : ''}${e.t}</li>`).join('')}</ol>`;
  }

  /* Bocadillo de Octavio para Inicio. frase = lo que dice el pulpo según su ánimo */
  function bocadillo(frase) {
    const S = A.ajustes();
    if (S.guia === false) return frase ? `<p class="mute">${U.esc(frase)}</p>` : '';
    const { lista, d, et } = consejos();
    const c = lista[0];
    return `<div class="guia-b" data-i="0">${frase ? `<p class="b-animo">${U.esc(frase)}</p>` : ''}
      ${ruta(d, et)}
      <p class="b-txt">${U.esc(c.txt)}</p>
      <div class="chips"><a class="btn peq" href="${c.href}">${U.esc(c.btn)}</a>${lista.length > 1 ? '<button type="button" class="btn alt peq b-otro">Otro consejo ›</button>' : ''}</div></div>`;
  }
  function enlazar(root) {
    const b = root.querySelector('.guia-b'); if (!b) return;
    const otro = b.querySelector('.b-otro'); if (!otro) return;
    otro.onclick = () => {
      const { lista } = consejos(); const i = (+b.dataset.i + 1) % lista.length; b.dataset.i = i;
      b.querySelector('.b-txt').textContent = lista[i].txt;
      const a = b.querySelector('a.btn'); a.href = lista[i].href; a.textContent = lista[i].btn;
    };
  }

  MECA.guia = { consejos, bocadillo, enlazar, ETAPAS };
})();
