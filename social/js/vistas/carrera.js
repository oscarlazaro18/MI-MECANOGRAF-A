/* Mi mecanografía · apartado social · FASE 5: #/carrera y #/carrera/<código>
   Sala de espera, cuenta atrás de 5 segundos (hora del servidor), carrera y resultado. */
(function () {
  const S = MECA.social, U = MECA.util, K = S.carreras;
  const V = { escenario: (...a) => MECA.vistaUtil.escenario(...a) };   /* js/app.js se carga después */

  MECA.vistas.carrera = {
    titulo: 'Carrera',
    render(main, params) {
      if (!S.amigos || !S.amigos.activos()) {
        S.ui.marco(main, 'carrera', '🏎️ Carrera', '', `<div class="panel so-invita"><p>Primero activa amigos en <a href="#/social">Ajustes</a>.</p></div>`);
        return;
      }
      return params[0] ? sala(main, params[0].toUpperCase()) : inicio(main);
    }
  };

  function inicio(main) {
    S.ui.marco(main, 'carrera', '🏎️ Carrera en directo', 'Escribid el mismo texto a la vez, de 2 a 5 personas. Se juega por diversión: no cuenta para la liga.', `
      <div class="so-rejilla"><div class="panel"><h3>Crear una carrera</h3><p class="mute">Se elige un texto de la web al azar. Pasa el código a tus amigos.</p>
        <button class="btn grande" id="cCrear">Crear sala</button></div>
      <div class="panel"><h3>Unirme con un código</h3><form class="so-fila" id="cUnir"><input name="c" maxlength="7" placeholder="K7PQ2M" class="so-codigo-inp" aria-label="Código de la carrera" autocomplete="off"><button class="btn">Entrar</button></form></div></div>`);
    U.$('#cCrear', main).onclick = async () => {
      const t = S.competir ? S.competir.textoAzar() : null;
      const texto = t ? t.texto : 'El pulpo escribe con sus ocho brazos y cada día lo hace un poco mejor que ayer.';
      try { const r = await K.crear(texto, t && t.id); location.hash = '#/carrera/' + r.codigo; } catch (e) { U.aviso(S.mensaje(e)); }
    };
    U.$('#cUnir', main).onsubmit = async e => { e.preventDefault(); try { const r = await K.unirse(e.target.c.value); location.hash = '#/carrera/' + r.codigo; } catch (er) { U.aviso(S.mensaje(er)); } };
  }

  function sala(main, codigo) {
    let vivo = true, timer = null, esc = null, enviado = 0, offset = 0, terminado = false, ultimoPos = -1;
    S.ui.marco(main, 'carrera', '🏎️ Carrera ' + codigo, '', '<div class="so-carrera"><p class="mute">Entrando…</p></div>');
    const zona = main.querySelector('.so-carrera');
    const salir = () => { vivo = false; clearTimeout(timer); };

    async function sondear() {
      if (!vivo) return;
      let e;
      try { e = await K.estado(codigo); }
      catch (er) {
        if (er.codigo === 'carrera_no_existe') { try { await K.unirse(codigo); return sondear(); } catch (x) { er = x; } }
        if (!er.sinNube) { zona.innerHTML = S.ui.error(er) + '<p><a class="btn" href="#/carrera">Volver</a></p>'; return; }
        timer = setTimeout(sondear, 3000); return;
      }
      if (!vivo) return;
      offset = new Date(e.ahora).getTime() - Date.now();
      pintar(e);
      timer = setTimeout(sondear, e.estado === 'cuenta' && !esc ? 250 : 1000);
    }

    function pintar(e) {
      if (e.estado === 'sala') {
        if (esc) return;
        zona.innerHTML = `<p>Código: <b class="so-codigo">${codigo}</b> <button class="btn alt peq" data-copiar>Copiar enlace</button></p>
          <p class="mute">Esperando jugadores (${e.jugadores.length} de 5)…</p>
          <ul class="so-lista">${e.jugadores.map(j => `<li>${S.ui.pulpoDe(j.pulpo, { clase: 'so-mini' })}<b>${U.esc(j.alias)}</b>${j.yo ? ' <span class="etq">tú</span>' : ''}</li>`).join('')}</ul>
          <div class="acts">${e.soy_anfitrion ? `<button class="btn grande" data-salida ${e.jugadores.length < 2 ? 'disabled' : ''}>¡Salida!</button>` : '<p class="mute">Cuando todos estéis, la persona anfitriona dará la salida.</p>'}
          <button class="btn alt" data-salir>Salir</button></div>`;
        zona.querySelector('[data-copiar]').onclick = () => S.ui.copiar(K.enlace(codigo));
        const b = zona.querySelector('[data-salida]'); if (b) b.onclick = async () => { b.disabled = true; try { await K.iniciar(codigo); } catch (er) { U.aviso(S.mensaje(er)); b.disabled = false; } };
        zona.querySelector('[data-salir]').onclick = async () => { try { await K.salir(codigo); } catch (er) { } location.hash = '#/carrera'; };
        return;
      }
      if (e.estado === 'cancelada') { zona.innerHTML = '<p>La sala se ha cancelado.</p><p><a class="btn" href="#/carrera">Volver</a></p>'; return; }
      if (e.estado === 'terminada') { final(e); return; }
      /* cuenta atrás y carrera */
      const falta = new Date(e.empieza).getTime() - (Date.now() + offset);
      if (!esc) {
        if (falta > 0) { zona.innerHTML = `<div class="so-cuenta"><b>${Math.ceil(falta / 1000)}</b><p class="mute">¡Prepárate! Manos en la fila central.</p></div>${K.htmlPista(e.jugadores, e.largo)}`; return; }
        zona.innerHTML = `<div class="so-pistaz"></div><div class="so-escena"></div>`;
        esc = V.escenario(zona.querySelector('.so-escena'), {
          modo: 'texto', texto: e.texto, stop: false, pausable: false, inactividad: 0, retroceso: true,
          onReiniciar: () => U.aviso('En una carrera no se puede reiniciar.'),
          onProgreso: p => enviarProgreso(p.pos),
          onFin: res => { terminado = true; enviarProgreso(e.largo, true); MECA.estad.registrar({ seccion: 'competir', modo: 'carrera', titulo: 'Carrera en directo' }, res); MECA.refrescarCabecera(); }
        });
        esc.motor.foco();
      }
      const pz = zona.querySelector('.so-pistaz'); if (pz) pz.innerHTML = K.htmlPista(e.jugadores, e.largo);
    }

    function enviarProgreso(pos, ya) {
      const ahora = performance.now();
      if (!ya && (ahora - enviado < 500 || pos === ultimoPos)) return;
      enviado = ahora; ultimoPos = pos;
      const err = esc && esc.motor.estado() ? esc.motor.estado().err : 0;
      K.progreso(codigo, pos, err).catch(() => { });
    }

    async function final(e) {
      clearTimeout(timer);
      if (esc) { esc.motor.destruir(); }
      const yo = e.jugadores.find(j => j.yo);
      zona.innerHTML = `<h2>${yo && yo.puesto === 1 ? '🏆 ¡Has ganado!' : yo && yo.puesto ? `Has llegado en ${yo.puesto}.º lugar` : 'Carrera terminada'}</h2>${K.htmlPista(e.jugadores, e.largo)}
        <div class="acts"><a class="btn" href="#/carrera">Otra carrera</a><a class="btn alt" href="#/amigos">Amigos</a>
        <button class="enlace" data-avisar="carrera" data-ref="${codigo}">Avisar de algo raro</button></div>`;
    }

    sondear();
    return salir;
  }
})();
