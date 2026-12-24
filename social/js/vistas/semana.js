/* Mi mecanografía · apartado social · FASE 3: partidas que compiten
   #/semana          El texto de la semana (1 minuto, igual para todos, cuenta para la liga de velocidad)
   #/semana/<juego>  Partida de minijuego con la semilla de la semana (cuenta para el marcador de amigos)
   También define S.competir.jugarTexto, que usan los duelos. */
(function () {
  const S = MECA.social, U = MECA.util, K = S.competir;
  const V = { escenario: (...a) => MECA.vistaUtil.escenario(...a) };   /* js/app.js se carga después */

  /* Juega un texto que compite: motor sin «parar en el error» ni pausas (el servidor reproduce
     las pulsaciones así), registro de pulsaciones y envío a validar. */
  K.jugarTexto = function (zona, op) {
    zona.innerHTML = `<h2 class="titulo-texto">${U.esc(op.titulo)}</h2><p class="mute peq-txt">Cuenta para la competición: el tiempo corre desde la primera tecla y no se puede pausar.</p><div class="so-escena"></div>`;
    let fuera = false;
    const esc = V.escenario(zona.querySelector('.so-escena'), {
      modo: op.modo === 'tiempo' ? 'tiempo' : 'texto', duracion: op.segundos || 60, texto: op.texto,
      stop: false, pausable: false, inactividad: 0, retroceso: true,
      onEmpezar: () => {},
      onReiniciar: () => { if (!fuera) U.aviso('En una partida que compite no se puede reiniciar: termina el texto.'); },
      onFin: async res => {
        const registro = S.registro.terminar();
        esc.zona.hidden = true;
        esc.res.innerHTML = MECA.motorUI.htmlResultado(res, { botones: op.botones || '' }) + '<div class="panel so-tras"><p class="mute">Comprobando tu intento…</p></div>';
        MECA.motorUI.dibujarSpark(esc.res.querySelector('.spark'), res.secs);
        esc.teclado.calor();
        if (res.ks >= 10) MECA.estad.registrar(op.meta, res);
        MECA.refrescarCabecera();
        const tras = esc.res.querySelector('.so-tras');
        try {
          const v = await K.validarTexto(op.billete, registro, res);
          if (!v.subido) tras.innerHTML = S.htmlAviso('Sin conexión: tu intento se comprobará y contará en cuanto vuelva (tienes 2 horas).');
          else if (v.validado) tras.innerHTML = '<p>✅ Intento comprobado: cuenta para la competición.</p>';
          else tras.innerHTML = `<p>Este intento no ha podido validarse (${U.esc(K.motivo(v.motivo))}). Se ha guardado como práctica normal.</p>`;
          op.alTerminar && op.alTerminar(res, v, tras, esc);
        } catch (e) { tras.innerHTML = S.ui.error(e); }
      }
    });
    S.registro.empezar('texto');
    esc.motor.foco();
    return () => { fuera = true; S.registro.terminar(); };
  };

  MECA.vistas.semana = {
    titulo: 'Texto de la semana',
    render(main, params) {
      if (!K.activo()) { location.replace('#/liga'); return; }
      return params[0] ? juego(main, params[0]) : texto(main);
    }
  };

  function texto(main) {
    let vivo = true, limpiar = null;
    S.ui.marco(main, 'liga', '📜 Texto de la semana', 'El mismo texto para todos durante la semana. 1 minuto. Cuenta tu mejor intento con al menos un 90 % de precisión.', '<div class="so-juego"><p class="mute">Preparando…</p></div>');
    const zona = main.querySelector('.so-juego');
    (async () => {
      try {
        const b = await K.billete('semana'); if (!vivo) return;
        limpiar = K.jugarTexto(zona, {
          billete: b.billete, texto: b.texto, modo: 'tiempo', segundos: 60, titulo: 'Texto de la semana',
          meta: { seccion: 'competir', modo: 'semana', titulo: 'Texto de la semana', textoId: b.texto_id },
          botones: '<a class="btn" href="#/liga/velocidad">Ver la liga de velocidad</a><button class="btn alt" data-otra>Otro intento</button>',
          alTerminar: (res, v, tras, esc) => { const o = esc.res.querySelector('[data-otra]'); if (o) o.onclick = () => MECA.ir(); }
        });
      } catch (e) { if (vivo) zona.innerHTML = S.ui.error(e); }
    })();
    return () => { vivo = false; limpiar && limpiar(); };
  }

  function juego(main, id) {
    const J = MECA.juegos, inf = J && J.info && J.info[id];
    if (!inf || !J[id] || !K.JUEGOS.includes(id)) { location.replace('#/juegos'); return; }
    let vivo = true, parar = null, quitarSemilla = null;
    main.innerHTML = `<section class="band"><div class="wrap">
      <p><a href="#/juegos">← Minijuegos</a></p>
      <div class="vista-hd"><div><h1>${inf.icono} ${U.esc(inf.nombre)} · partida de la semana</h1><p>${U.esc(inf.ayuda)} Todas las letras y velocidad normal: la misma partida para todos.</p></div></div>
      <div class="so-estado"></div><div class="jg-zona"><p class="mute">Preparando la partida…</p></div><div class="kbwrap${MECA.alm.ajustes().kb || inf.necesitaTeclado ? '' : ' nokb'}"><div class="kbz"></div></div>
      <div class="panel so-marc-juego"></div></div></section>`;
    S.ui.vigilarEstado(main.querySelector('.so-estado'));
    const zona = U.$('.jg-zona', main);
    const teclado = MECA.Teclado(U.$('.kbz', main), { columna: true, ancla: () => zona });
    const marc = U.$('.so-marc-juego', main);

    async function pintarMarcador() {
      try {
        const m = await K.marcadorJuego(id, 'semana'); if (!vivo) return;
        marc.innerHTML = `<h3>Marcador de amigos · esta semana</h3>${m.filas.some(f => f.puntos !== null && f.puntos !== undefined) ? `<table class="so-tabla"><tbody>${m.filas.filter(f => f.puntos !== null && f.puntos !== undefined).map((f, i) => `<tr class="${f.yo ? 'yo' : ''}"><td>${S.ui.puesto(i + 1)}</td><td>${U.esc(f.alias)}</td><td><b>${f.puntos}</b> puntos</td></tr>`).join('')}</tbody></table>` : '<p class="mute">Nadie ha jugado esta semana todavía.</p>'}`;
      } catch (e) { if (vivo) marc.innerHTML = e.sinNube ? '' : S.ui.error(e); }
    }

    async function jugar() {
      let b;
      try { b = await K.billete('juego', id); } catch (e) { zona.innerHTML = S.ui.error(e); return; }
      if (!vivo) return;
      zona.innerHTML = '<div class="juego"></div>';
      teclado.reencajar(); requestAnimationFrame(() => teclado.enfocar());
      quitarSemilla = S.semilla.activar(b.semilla);
      S.registro.empezar('juego');
      parar = J[id](U.$('.juego', zona), Object.assign({ teclado }, K.opcionesJuego(id)), async res => {
        parar = null; quitarSemilla(); quitarSemilla = null;
        const registro = S.registro.terminar();
        const puntos = res.puntos ?? res.good * 5;
        const rec = MECA.avatar ? MECA.avatar.partida(id, puntos) : { record: puntos, nuevo: false };
        if (res.ks >= 10) MECA.estad.registrar({ seccion: 'juegos', modo: id, titulo: 'Minijuego: ' + inf.nombre + ' (semana)', longitud: 'corto', puntos }, res);
        else MECA.estad.sumarTeclas(res.teclas);
        MECA.sonido.fin && MECA.sonido.fin();
        zona.innerHTML = `<div class="mini-res jg-res"><h3>${U.esc(inf.fin)}</h3>
          <p class="jg-puntos"><b>${puntos}</b> puntos ${rec.nuevo ? '<span class="nuevo-rec">¡Nuevo récord!</span>' : ''}</p>
          <p class="so-validacion mute">Comprobando la partida…</p>
          <div class="acts"><button class="btn" data-otra>Otra partida</button><a class="btn alt" href="#/juegos">Minijuegos</a></div></div>`;
        U.$('[data-otra]', zona).onclick = jugar;
        MECA.refrescarCabecera();
        const pv = U.$('.so-validacion', zona);
        try {
          const v = await K.validarPartida(b.billete, registro, puntos);
          if (!vivo) return;
          pv.textContent = !v.subido ? 'Sin conexión: la partida contará cuando vuelva.' : v.validado ? '✅ Cuenta para el marcador de amigos.' : `Esta partida no ha podido validarse (${K.motivo(v.motivo)}).`;
          pintarMarcador();
        } catch (e) { if (vivo) pv.textContent = S.mensaje(e); }
      });
    }
    jugar(); pintarMarcador();
    return () => { vivo = false; if (parar) parar(); if (quitarSemilla) quitarSemilla(); S.registro.terminar(); MECA.teclaJuego = null; };
  }
})();
