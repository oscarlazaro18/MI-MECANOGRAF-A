/* Mi mecanografía · apartado social · FASE 3: duelos asíncronos
   #/duelos                  pendientes, esperando, terminados y balance con cada amigo
   #/duelos/nuevo/<amistad>  retar a un amigo (texto de la web o propio, modalidad y plazo)
   #/duelos/jugar/<id>       jugar tu parte (con registro de pulsaciones y validación)
   La marca de quien reta no se enseña hasta que juega el otro. */
(function () {
  const S = MECA.social, U = MECA.util, K = S.competir;
  const plazo = c => { const h = Math.max(0, Math.round((new Date(c) - Date.now()) / 36e5)); return h < 1 ? 'menos de 1 h' : h + ' h'; };
  const marca = m => m ? (m.validado ? `${U.num(m.ppm)} ppm · ${U.num(m.precision, 1)} %` : 'no validado') : '—';

  MECA.vistas.duelos = {
    titulo: 'Duelos',
    render(main, params) {
      if (!K.activo()) { location.replace('#/liga'); return; }
      if (params[0] === 'nuevo') return nuevo(main, params[1]);
      if (params[0] === 'jugar') return jugar(main, params[1]);
      return lista(main);
    }
  };

  function lista(main) {
    let vivo = true;
    S.ui.marco(main, 'duelos', '⚔️ Duelos', 'Retas a un amigo con un texto, cada uno juega cuando puede y gana quien vaya más rápido con al menos un 90 % de precisión.', '<div class="so-duelos"><p class="mute">Cargando duelos…</p></div>');
    const zona = main.querySelector('.so-duelos');
    async function pintar() {
      try {
        const L = await K.duelos(); if (!vivo) return;
        const toca = L.filter(d => d.puedo_jugar || d.puedo_responder), espera = L.filter(d => d.abierto && !d.puedo_jugar && !d.puedo_responder), fin = L.filter(d => !d.abierto).slice(0, 30);
        const bal = {}; fin.filter(d => d.estado === 'terminado').forEach(d => { const b = bal[d.rival] = bal[d.rival] || [0, 0]; if (d.resultado === 'ganado') b[0]++; if (d.resultado === 'perdido') b[1]++; });
        const fila = d => `<li class="so-duelo">${S.ui.pulpoDe(d.rival_pulpo, { clase: 'so-mini' })}<div><b>${d.soy === 'retador' ? 'Retaste a' : 'Te reta'} ${U.esc(d.rival)}</b>
          <span class="mute">${d.modo === 'tiempo' ? '1 minuto' : 'texto completo'}${d.abierto ? ' · caduca en ' + plazo(d.caduca) : ''}</span>
          ${d.mi_marca || d.su_marca ? `<span class="mute">Tú: ${marca(d.mi_marca)} · ${U.esc(d.rival)}: ${d.su_marca ? marca(d.su_marca) : d.rival_ha_jugado ? 'ya ha jugado (se verá cuando juegues)' : 'aún no ha jugado'}</span>` : ''}
          ${d.estado === 'terminado' ? `<span class="so-res ${d.resultado}">${{ ganado: '🏆 ¡Ganaste!', perdido: 'Esta vez ganó ' + U.esc(d.rival), empate: '🤝 Empate' }[d.resultado]}</span>` : d.estado === 'rechazado' ? '<span class="mute">Rechazado</span>' : d.estado === 'caducado' ? '<span class="mute">Caducó sin terminar (nadie pierde puntos)</span>' : ''}</div>
          <span class="acts">${d.puedo_responder ? `<button class="btn peq" data-si="${d.id}">Aceptar</button><button class="btn alt peq" data-no="${d.id}">Rechazar</button>` : ''}
          ${d.puedo_jugar ? `<a class="btn peq" href="#/duelos/jugar/${d.id}">Jugar</a>` : ''}
          ${!d.abierto && d.amistad ? `<a class="btn alt peq" href="#/duelos/nuevo/${d.amistad}">Revancha</a>` : ''}</span></li>`;
        zona.innerHTML = `${toca.length ? `<div class="panel"><h3>Te toca</h3><ul class="so-lista">${toca.map(fila).join('')}</ul></div>` : ''}
          ${espera.length ? `<div class="panel"><h3>Esperando a tu amigo</h3><ul class="so-lista">${espera.map(fila).join('')}</ul></div>` : ''}
          ${Object.keys(bal).length ? `<p class="mute">Balance: ${Object.entries(bal).map(([a, [g, p]]) => `${U.esc(a)} ${g}-${p}`).join(' · ')}</p>` : ''}
          ${fin.length ? `<div class="panel"><h3>Terminados</h3><ul class="so-lista">${fin.map(fila).join('')}</ul></div>` : ''}
          ${!L.length ? '<p class="mute">No tienes duelos. Reta a un amigo desde su tarjeta en <a href="#/amigos">Amigos</a>.</p>' : ''}
          <p class="peq-txt"><a href="#/amigos">Retar a un amigo →</a></p>`;
        zona.querySelectorAll('[data-si]').forEach(b => b.onclick = async () => { try { await K.responderDuelo(b.dataset.si, true); location.hash = '#/duelos/jugar/' + b.dataset.si; } catch (e) { U.aviso(S.mensaje(e)); } });
        zona.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { try { await K.responderDuelo(b.dataset.no, false); pintar(); } catch (e) { U.aviso(S.mensaje(e)); } });
      } catch (e) { if (vivo) zona.innerHTML = S.ui.error(e); }
    }
    pintar();
    return () => { vivo = false; };
  }

  function nuevo(main, amistad) {
    let vivo = true, azar = K.textoAzar();
    S.ui.marco(main, 'duelos', '⚔️ Nuevo duelo', '', `<form class="panel" id="dNuevo">
      <fieldset class="so-opciones col"><legend>Texto</legend>
        <label><input type="radio" name="tipo" value="web" checked> Un texto de la web: <i class="so-titulo-azar">${U.esc(azar ? azar.titulo : '')}</i> <button type="button" class="enlace" data-otro>otro</button></label>
        <label><input type="radio" name="tipo" value="propio"> Mi propio texto</label>
        <textarea name="propio" rows="3" maxlength="600" placeholder="De 20 a 600 caracteres" hidden></textarea></fieldset>
      <fieldset class="so-opciones"><legend>Modalidad</legend><label><input type="radio" name="modo" value="texto" checked> Texto completo</label><label><input type="radio" name="modo" value="tiempo"> 1 minuto</label></fieldset>
      <fieldset class="so-opciones"><legend>Plazo para jugar</legend><label><input type="radio" name="horas" value="24" checked> 24 horas</label><label><input type="radio" name="horas" value="48"> 48 horas</label></fieldset>
      <p class="so-error" hidden></p>
      <div class="acts"><button class="btn">Crear el duelo y jugar mi parte</button><a class="btn alt" href="#/duelos">Cancelar</a></div></form>`);
    const f = U.$('#dNuevo', main);
    f.querySelector('[data-otro]').onclick = () => { azar = K.textoAzar(); f.querySelector('.so-titulo-azar').textContent = azar ? azar.titulo : ''; };
    f.onchange = () => { f.propio.hidden = f.tipo.value !== 'propio'; };
    f.onsubmit = async e => {
      e.preventDefault();
      const propio = f.tipo.value === 'propio', t = propio ? U.limpiarTexto(f.propio.value) : azar && azar.texto;
      const err = f.querySelector('.so-error');
      if (!t || t.length < 20) { err.hidden = false; err.textContent = 'El texto necesita al menos 20 caracteres.'; return; }
      if (!S.filtro.limpio(t)) { err.hidden = false; err.textContent = S.mensaje({ codigo: 'texto_no_valido' }); return; }
      try {
        const d = await K.crearDuelo(amistad, t, propio ? null : azar.id, f.modo.value, +f.horas.value);
        if (vivo) location.hash = '#/duelos/jugar/' + d.id;
      } catch (er) { err.hidden = false; err.textContent = S.mensaje(er); }
    };
    return () => { vivo = false; };
  }

  function jugar(main, id) {
    let vivo = true, limpiar = null;
    S.ui.marco(main, 'duelos', '⚔️ Duelo', '', '<div class="so-juego"><p class="mute">Preparando el duelo…</p></div>');
    const zona = main.querySelector('.so-juego');
    (async () => {
      try {
        const b = await K.billete('duelo', id); if (!vivo) return;
        limpiar = K.jugarTexto(zona, {
          billete: b.billete, texto: b.texto, modo: b.modo, segundos: b.segundos || 60, titulo: 'Duelo',
          meta: { seccion: 'competir', modo: 'duelo', titulo: 'Duelo', textoId: b.texto_id },
          botones: '<a class="btn" href="#/duelos">Ver mis duelos</a>',
          alTerminar: async (res, v, tras) => {
            if (!v.subido) return;
            try {
              const d = (await K.duelos()).find(x => x.id === id);
              if (!d || !vivo) return;
              if (d.estado === 'terminado') tras.insertAdjacentHTML('beforeend', `<div class="saludo">${MECA.avatar ? MECA.avatar.miPulpo({ animo: d.resultado === 'perdido' ? 'feliz' : 'animo', clase: 'bota' }) : ''}
                ${S.ui.pulpoDe(d.rival_pulpo, { clase: 'bota', titulo: 'Pulpo de ' + d.rival })}<p>${{ ganado: '🏆 ¡Has ganado el duelo!', perdido: `Esta vez gana ${U.esc(d.rival)}. ¿Revancha?`, empate: '🤝 ¡Empate!' }[d.resultado]}<br>
                <span class="mute">Tú: ${marca(d.mi_marca)} · ${U.esc(d.rival)}: ${marca(d.su_marca)}</span></p></div>${d.amistad ? `<div class="acts"><a class="btn alt" href="#/duelos/nuevo/${d.amistad}">Revancha</a></div>` : ''}`);
              else tras.insertAdjacentHTML('beforeend', `<p>Ahora le toca a ${U.esc(d.rival)}. Te avisaremos en Duelos cuando juegue.</p>`);
            } catch (e) { }
          }
        });
      } catch (e) { if (vivo) zona.innerHTML = S.ui.error(e) + '<div class="acts"><a class="btn" href="#/duelos">Volver a Duelos</a></div>'; }
    })();
    return () => { vivo = false; limpiar && limpiar(); };
  }
})();
