/* Mi mecanografía · apartado social · FASE 4: pantallas
   #/muro            logros de tus amigos y compañeros, con reacciones de emojis
   #/grupos          tus grupos, crear uno o unirte con un código
   #/grupos/<id>     un grupo: ranking de la semana, muro del grupo, código y administración */
(function () {
  const S = MECA.social, U = MECA.util, R = S.red;

  function enlazarMuro(el, recargar) {
    el.querySelectorAll('[data-reac]').forEach(b => b.onclick = async () => {
      const quitar = b.classList.contains('on');
      try { await R.reaccionar(b.dataset.logro, quitar ? null : b.dataset.reac); recargar(); } catch (e) { U.aviso(S.mensaje(e)); }
    });
  }
  const sinAmigos = () => !S.amigos || !S.amigos.activos();
  const invitar = (main, tab, titulo) => S.ui.marco(main, tab, titulo, '', `<div class="panel so-invita"><div class="saludo">${MECA.pulpo({ animo: 'animo', clase: 'bota' })}<div>
    <p>Primero activa amigos (necesita un correo y tener ${S.cfg.edadMinima} años o más).</p><div class="acts"><a class="btn grande" href="#/social">Activar amigos</a></div></div></div></div>`);

  MECA.vistas.muro = {
    titulo: 'Muro',
    render(main) {
      if (sinAmigos()) { invitar(main, 'muro', '🌟 Muro'); return; }
      let vivo = true;
      S.ui.marco(main, 'muro', '🌟 Muro', 'Lo que han conseguido tus amigos y tus compañeros de grupo en los últimos 30 días. Anímales con un emoji.', '<div class="so-muro"><p class="mute">Cargando…</p></div>');
      const zona = main.querySelector('.so-muro');
      async function pintar() {
        try {
          const L = await R.muro(); if (!vivo) return;
          const comp = S.datos().comparte || {};
          zona.innerHTML = (comp.logros ? '' : '<p class="mute">Tus logros no se publican: puedes activar «Mis logros» en <a href="#/social">Ajustes</a>.</p>') +
            (L.length ? `<div class="so-logros">${L.map(R.htmlLogro).join('')}</div>` : '<p class="mute">Todavía no hay logros. Cuando un amigo o compañero consiga algo (y comparta sus logros), saldrá aquí.</p>');
          enlazarMuro(zona, pintar);
        } catch (e) { if (vivo) zona.innerHTML = S.ui.error(e); }
      }
      pintar();
      return () => { vivo = false; };
    }
  };

  MECA.vistas.grupos = {
    titulo: 'Grupos',
    render(main, params) {
      if (sinAmigos()) { invitar(main, 'grupos', '👥 Grupos'); return; }
      return params[0] ? uno(main, params[0]) : lista(main);
    }
  };

  function lista(main) {
    let vivo = true;
    S.ui.marco(main, 'grupos', '👥 Grupos', 'Para una clase, un equipo o un grupo de amigos: se entra con un código y se ve el ranking de la semana y el muro del grupo.', `
      <div class="so-rejilla"><div class="panel"><h3>Unirme con un código</h3><form class="so-fila" id="gUnir"><input name="c" maxlength="7" placeholder="K7PQ2M" class="so-codigo-inp" aria-label="Código del grupo" autocomplete="off"><button class="btn">Unirme</button></form></div>
      <div class="panel"><h3>Crear un grupo</h3><form class="so-fila" id="gNuevo"><input name="n" maxlength="30" placeholder="Clase 3.º B" aria-label="Nombre del grupo" autocomplete="off"><button class="btn alt">Crear</button></form></div></div>
      <div class="so-grupos"><p class="mute">Cargando…</p></div>`);
    const zona = main.querySelector('.so-grupos');
    async function pintar() {
      try {
        const G = await R.grupos(); if (!vivo) return;
        zona.innerHTML = G.length ? `<ul class="so-lista panel">${G.map(g => `<li><a href="#/grupos/${g.id}"><b>${U.esc(g.nombre)}</b></a><span class="mute">${g.miembros} ${g.miembros === 1 ? 'persona' : 'personas'}${g.rol === 'admin' ? ' · administras tú' : ''}</span></li>`).join('')}</ul>` : '<p class="mute">Todavía no estás en ningún grupo.</p>';
      } catch (e) { if (vivo) zona.innerHTML = S.ui.error(e); }
    }
    U.$('#gUnir', main).onsubmit = async e => { e.preventDefault(); try { const g = await R.unirse(e.target.c.value); location.hash = '#/grupos/' + g.id; } catch (er) { U.aviso(S.mensaje(er)); } };
    U.$('#gNuevo', main).onsubmit = async e => {
      e.preventDefault();
      if (!S.filtro.limpio(e.target.n.value)) { U.aviso(S.mensaje({ codigo: 'nombre_no_valido' })); return; }
      try { const g = await R.crearGrupo(e.target.n.value); location.hash = '#/grupos/' + g.id; } catch (er) { U.aviso(S.mensaje(er)); }
    };
    pintar();
    return () => { vivo = false; };
  }

  function uno(main, id) {
    let vivo = true;
    S.ui.marco(main, 'grupos', '👥 Grupo', '', '<div class="so-grupo"><p class="mute">Cargando…</p></div>');
    const zona = main.querySelector('.so-grupo');
    async function pintar() {
      try {
        const [g, muro] = await Promise.all([R.grupo(id), R.muro(id)]); if (!vivo) return;
        main.querySelector('h1').textContent = '👥 ' + g.nombre;
        zona.innerHTML = `<p><a href="#/grupos">← Mis grupos</a></p>
          ${g.codigo ? `<p>Código para invitar: <b class="so-codigo">${g.codigo}</b> <button class="btn alt peq" data-copiar>Copiar</button> <button class="enlace" data-nuevo>Cambiar código</button></p>` : ''}
          <div class="panel"><h3>Ranking de esta semana <small>${U.esc(g.semana)} · solo quien participa en competiciones</small></h3>
          <table class="so-tabla"><tbody>${g.miembros.map((m, i) => `<tr class="${m.yo ? 'yo' : ''}"><td class="so-con-pulpo">${S.ui.pulpoDe(m.pulpo, { clase: 'so-mini' })}${U.esc(m.alias)}${m.rol === 'admin' ? ' <span class="etq">admin</span>' : ''}${m.yo ? ' <span class="etq">tú</span>' : ''}</td>
            <td>${m.puntos === null || m.puntos === undefined ? '<span class="mute">no compite</span>' : `<b>${m.puntos}</b> puntos`}</td>
            <td>${g.soy_admin && !m.yo ? `<button class="enlace peq-txt" data-expulsar="${m.miembro}">Quitar del grupo</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
          <div class="panel"><h3>Muro del grupo</h3>${muro.length ? `<div class="so-logros">${muro.map(R.htmlLogro).join('')}</div>` : '<p class="mute">Aún no hay logros compartidos en este grupo.</p>'}</div>
          <p class="peq-txt"><button class="enlace" data-salir>Salir del grupo</button> · <button class="enlace" data-avisar="grupo" data-ref="${g.id}">Avisar de algo raro</button></p>`;
        enlazarMuro(zona, pintar);
        const c = zona.querySelector('[data-copiar]'); if (c) c.onclick = () => S.ui.copiar(g.codigo);
        const n = zona.querySelector('[data-nuevo]'); if (n) U.confirmarDoble(n, async () => { try { await R.cambiarCodigo(id); pintar(); } catch (e) { U.aviso(S.mensaje(e)); } }, '¿Seguro? El código anterior dejará de valer');
        zona.querySelectorAll('[data-expulsar]').forEach(b => U.confirmarDoble(b, async () => { try { await R.expulsar(b.dataset.expulsar); pintar(); } catch (e) { U.aviso(S.mensaje(e)); } }));
        U.confirmarDoble(zona.querySelector('[data-salir]'), async () => { try { await R.salir(id); location.hash = '#/grupos'; } catch (e) { U.aviso(S.mensaje(e)); } });
      } catch (e) { if (vivo) zona.innerHTML = S.ui.error(e) + '<p><a href="#/grupos">← Mis grupos</a></p>'; }
    }
    pintar();
    return () => { vivo = false; };
  }

  /* «Avisar» en el muro */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-reportar-logro]');
    if (b && S.moderacion) S.moderacion.avisar('logro', b.dataset.reportarLogro);
  });
})();
