/* Pantalla de inicio: saludo, cuatro accesos grandes y resumen. */
(function () {
  const U = MECA.util, A = MECA.alm;
  MECA.vistas.inicio = {
    titulo: 'Inicio',
    render(main) {
      const p = A.activo(), S = A.ajustes(), ses = A.sesiones();
      const ult = ses[ses.length - 1];
      const st = MECA.objetivos.get() ? MECA.objetivos.estado(null, ses) : null;
      const sugerencia = S.sabe === 'no' ? { r: 'iniciacion', t: 'Te sugiero empezar por Iniciación: lecciones cortas, paso a paso.' }
        : S.sabe === 'algo' ? { r: 'intermedio', t: 'Te sugiero Intermedio para afianzar las filas del teclado.' }
          : { r: 'practica', t: 'Te sugiero un texto largo de tus temas en Práctica.' };
      const destacado = sugerencia.r === 'practica' ? 'practica' : 'aprender';
      const semTxt = { delante: 'Vas por delante', ruta: 'Vas en ruta', detras: 'Vas por detrás' };
      main.innerHTML = `<section class="band oscuro"><div class="wrap">
        <div class="saludo">${MECA.avatar ? MECA.avatar.tarjeta(p.nombre) : MECA.pulpo({ animo: 'feliz' })}<div><h1>${ses.length ? '¡Hola de nuevo, ' : '¡Hola, '}${U.esc(p.nombre)}!</h1><p class="mute">${sugerencia.t}</p>${MECA.avatar ? '<p><a class="btn alt peq" href="#/perfil/pulpo">Personalizar mi pulpo</a></p>' : ''}</div></div>
        <div class="accesos">
          <div class="acceso${destacado === 'aprender' ? ' dest' : ''}"><a href="#/${S.sabe === 'algo' ? 'intermedio' : 'iniciacion'}" style="position:absolute;inset:0" aria-label="Aprender"></a><span class="ico" aria-hidden="true">🐙</span><b>Aprender</b><span>Desde cero con Octavio, por filas y con frases completas.</span>
            <div class="sublinks"><a href="#/iniciacion">Iniciación</a><a href="#/intermedio">Intermedio</a><a href="#/avanzado">Avanzado</a></div></div>
          <a class="acceso" href="#/historias"><span class="ico" aria-hidden="true">📖</span><b>Historias</b><span>Escribe una historia y decide cómo sigue.</span><span class="mas">Elegir historia →</span></a>
          <a class="acceso" href="#/examen"><span class="ico" aria-hidden="true">⏱️</span><b>Modo examen</b><span>Pruebas cronometradas de 1, 3 o 5 minutos.</span><span class="mas">Medirme →</span></a>
          <a class="acceso${destacado === 'practica' ? ' dest' : ''}" href="#/practica"><span class="ico" aria-hidden="true">⌨️</span><b>Práctica</b><span>Textos largos de tus temas, ejercicios rápidos y tus propios textos.</span><span class="mas">Practicar →</span></a>
        </div></div></section>
      <section class="band"><div class="wrap resumen-inicio">
        <div class="panel"><h3>Tu última sesión</h3>${ult ? `<p><b class="mono" style="font-size:28px">${ult.ppm} ppm</b> · ${U.num(ult.prec, 0)}% de precisión</p><p class="mute">${U.fechaCorta(ult.t)} a las ${U.hora(ult.t)} · ${U.esc(ult.titulo || ult.modo || ult.seccion)}</p>` : '<p class="mute">Todavía no has practicado. ¡La primera sesión es la más importante!</p>'}<a class="btn alt peq" href="#/evolucion">Ver evolución</a></div>
        <div class="panel"><h3>Tu objetivo</h3>${st ? `<p><span class="semaforo sem-${st.semaforo || 'ruta'}">${st.semaforo ? semTxt[st.semaforo] : 'Calculando'}</span></p><p class="mute">Meta: ${[st.o.ppmMeta ? st.o.ppmMeta + ' ppm' : '', st.o.precMeta ? U.num(st.o.precMeta, 1) + '% de precisión' : ''].filter(Boolean).join(' y ')} el ${U.fechaLarga(st.o.fin)}.${st.minutosDia ? ` Hoy: ${st.minutosDia} min de práctica.` : ''}</p>` : '<p class="mute">No tienes ninguna meta. Puedes ponerte una con fecha límite y te prepararé un plan.</p>'}<a class="btn alt peq" href="#/evolucion/objetivo">${st ? 'Ver plan' : 'Ponerme un objetivo'}</a></div>
        ${MECA.retos ? MECA.retos.panel() : ''}
        <div class="panel"><h3>Teclas a vigilar</h3>${(() => { const d = MECA.estad.debiles(5); return d.length ? `<p class="chips">${d.map(x => `<span class="k1" style="background:var(--key);color:var(--ink)">${U.esc(x.c)}</span>`).join('')}</p><a class="btn alt peq" href="#/fallos">Practicar mis fallos</a>` : '<p class="mute">Cuando practiques un poco, aquí verás las teclas que más se te resisten.</p>'; })()}</div>
      </div></section>`;
    }
  };
})();
