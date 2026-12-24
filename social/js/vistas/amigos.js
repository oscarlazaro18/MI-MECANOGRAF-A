/* Mi mecanografía · apartado social · FASE 2: #/amigos
   Solicitudes recibidas, tarjetas de amigos (solo lo que cada uno comparte), añadir por
   código y tu propio código para pasarlo. Sin conexión: la última lista guardada. */
(function () {
  const S = MECA.social, U = MECA.util, F = S.amigos;

  MECA.vistas.amigos = {
    titulo: 'Amigos',
    render(main) {
      let vivo = true;
      if (!F.activos()) {
        S.ui.marco(main, 'amigos', '🐙 Amigos', 'Añade amigos con un código y mirad cómo vais.', `
          <div class="panel so-invita"><div class="saludo">${MECA.pulpo({ animo: 'animo', clase: 'bota' })}<div>
            <p>Con amigos podéis ver la racha, el nivel o la velocidad del otro (solo lo que cada uno elija compartir) y animaros a practicar.</p>
            <p class="mute">Es opcional y gratis. Hace falta un correo para recibir un código de acceso (sin contraseña) y tener ${S.cfg.edadMinima} años o más.</p>
            <div class="acts"><a class="btn grande" href="#/social">Activar amigos</a></div></div></div></div>`);
        return;
      }
      const d = S.datos();
      S.ui.marco(main, 'amigos', '🐙 Amigos', '', `
        <div class="so-rejilla">
          <div class="panel"><h3>Añadir un amigo</h3>
            <form class="so-fila" id="aAdd"><input name="c" placeholder="PULPO-7K2QX" aria-label="Código de amigo" autocomplete="off" class="so-codigo-inp"><button class="btn">Enviar solicitud</button></form>
            <p class="mute peq-txt">Pídele su código (lo tiene en Amigos). Solo se puede añadir con código: no hay buscador de personas.</p></div>
          <div class="panel"><h3>Tu código de amigo</h3>
            <p><b class="so-codigo">${U.esc(d.codigoAmigo || '…')}</b></p>
            <div class="acts"><button class="btn alt peq" data-copiar>Copiar</button><button class="btn alt peq" data-compartir>Compartir</button></div></div>
        </div>
        <div class="so-solicitudes"></div>
        <div class="so-lista-amigos"><p class="mute">Cargando amigos…</p></div>
        <p class="peq-txt"><a href="#/social">Elegir qué compartes</a></p>`);
      const codigo = d.codigoAmigo || '';
      main.querySelector('[data-copiar]').onclick = () => S.ui.copiar(codigo);
      main.querySelector('[data-compartir]').onclick = () => S.ui.compartir({ title: 'Mi mecanografía', text: `Añádeme en Mi mecanografía con mi código de amigo: ${codigo}`, url: S.ui.enlace('amigos') });
      U.$('#aAdd', main).onsubmit = async e => {
        e.preventDefault(); const c = e.target.c.value.trim();
        if (!/^PULPO-?[2-9A-HJKMNP-Z]{5}$/i.test(c.replace(/\s+/g, ''))) { U.aviso('El código es como PULPO-7K2QX.'); return; }
        try { await F.solicitar(c.replace(/^pulpo-?/i, 'PULPO-')); e.target.reset(); U.aviso('Solicitud enviada. Cuando la acepte, aparecerá aquí.'); pintarSolicitudes(); }
        catch (er) { U.aviso(S.mensaje(er)); }
      };

      async function pintarSolicitudes() {
        const el = main.querySelector('.so-solicitudes');
        try {
          const s = await F.solicitudes(); if (!vivo) return;
          el.innerHTML = (s.recibidas.length ? `<div class="panel"><h3>Solicitudes recibidas</h3><ul class="so-lista">${s.recibidas.map(x => `<li>${S.ui.pulpoDe(x.pulpo, { clase: 'so-mini' })}<b>${U.esc(x.alias)}</b> quiere ser tu amigo
              <span class="acts"><button class="btn peq" data-si="${x.id}">Aceptar</button><button class="btn alt peq" data-no="${x.id}">Rechazar</button><button class="enlace" data-bl="${x.id}">Bloquear</button></span></li>`).join('')}</ul></div>` : '') +
            (s.enviadas.length ? `<p class="mute peq-txt">Esperando respuesta: ${s.enviadas.map(x => `${U.esc(x.alias)} <button class="enlace" data-cancelar="${x.id}">cancelar</button>`).join(' · ')}</p>` : '');
          el.querySelectorAll('[data-si]').forEach(b => b.onclick = async () => { await F.responder(b.dataset.si, true).catch(er => U.aviso(S.mensaje(er))); pintarSolicitudes(); pintarAmigos(); });
          el.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { await F.responder(b.dataset.no, false).catch(er => U.aviso(S.mensaje(er))); pintarSolicitudes(); });
          el.querySelectorAll('[data-bl]').forEach(b => U.confirmarDoble(b, async () => { await F.bloquear(b.dataset.bl).catch(er => U.aviso(S.mensaje(er))); pintarSolicitudes(); }));
          el.querySelectorAll('[data-cancelar]').forEach(b => b.onclick = async () => { await F.eliminar(b.dataset.cancelar).catch(er => U.aviso(S.mensaje(er))); pintarSolicitudes(); });
        } catch (er) { if (vivo) el.innerHTML = er.sinNube ? '' : S.ui.error(er); }
      }

      async function pintarAmigos() {
        const el = main.querySelector('.so-lista-amigos');
        S.resumen.subir();
        try {
          const r = await F.lista(); if (!vivo) return;
          const nov = F.novedad(r.lista);
          el.innerHTML = (r.local ? `<p class="mute">Sin conexión: lista guardada ${U.fechaCorta(r.t)} a las ${U.hora(r.t)}.</p>` : '') +
            (nov ? `<div class="saludo so-novedad">${MECA.pulpo({ animo: 'animo', clase: 'so-mini' })}<p>${U.esc(nov)}</p></div>` : '') +
            (r.lista.length ? `<div class="so-amigos">${r.lista.map(F.tarjeta).join('')}</div>` : '<p class="mute">Todavía no tienes amigos aquí. Pásale tu código a alguien o escribe el suyo arriba.</p>');
          el.querySelectorAll('[data-quitar]').forEach(b => U.confirmarDoble(b, async () => { await F.eliminar(b.dataset.quitar).catch(er => U.aviso(S.mensaje(er))); pintarAmigos(); }));
          el.querySelectorAll('[data-bloquear]').forEach(b => U.confirmarDoble(b, async () => { await F.bloquear(b.dataset.bloquear).catch(er => U.aviso(S.mensaje(er))); pintarAmigos(); }));
        } catch (er) { if (vivo) el.innerHTML = S.ui.error(er); }
      }
      pintarSolicitudes(); pintarAmigos();
      return () => { vivo = false; };
    }
  };
})();
