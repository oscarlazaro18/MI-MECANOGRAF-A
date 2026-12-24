/* Mi mecanografía · apartado social · FASE 4: red social sin texto libre (lógica)
   Logros que se publican solos al conseguirlos (si marcas «Mis logros»), muro de amigos y
   compañeros de grupo, reacciones con 8 emojis y grupos con código (clases, equipos).
   Nadie escribe texto libre: los logros son una lista cerrada y el único texto es el
   nombre del grupo (con filtro). */
(function () {
  const S = MECA.social, U = MECA.util;
  const EMOJIS = ['👏', '🔥', '🐙', '💪', '🎉', '⭐', '😮', '❤️'];
  const RACHAS = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365, 500, 730, 1000];

  const frase = (tipo, dato) => ({
    racha: `lleva ${dato} días de racha 🔥`,
    nivel: `ha llegado al nivel ${dato} 🐙`,
    obj_semana: `ha cumplido su objetivo semanal (${dato} en total) 🎯`,
    obj_mes: `ha cumplido su objetivo mensual (${dato} en total) 🏔️`,
    record_ppm: `ha batido su récord: ${dato} ppm ⚡`,
    medalla_oro: `ha ganado una medalla de oro en la liga (${dato} en total) 🥇`,
    duelo_ganado: `ha ganado ${dato} ${dato === 1 ? 'duelo' : 'duelos'} ⚔️`
  }[tipo] || 'ha conseguido algo');

  const R = S.red = {
    EMOJIS, frase,
    /* Compara el resumen con lo ya publicado en este perfil y publica lo nuevo (como mucho 3 cada vez).
       La primera vez solo toma nota (no publica de golpe todo el pasado). */
    async revisarLogros(r) {
      const d = S.datos();
      if (!d.comparte || !d.comparte.logros) return;
      const hecho = d.logrosPub;
      const ahora = { racha: Math.max(0, ...RACHAS.filter(n => r.mejor_racha >= n && r.racha >= n)), nivel: r.nivel, obj_semana: r.obj_semana_ok, obj_mes: r.obj_mes_ok, record_ppm: Math.floor(r.ppm_mejor / 5) * 5 };
      if (!hecho) { S.cambiar(x => { x.logrosPub = ahora; }); return; }
      const nuevos = [];
      if (ahora.racha > (hecho.racha || 0)) nuevos.push(['racha', ahora.racha]);
      if (ahora.nivel > (hecho.nivel || 1)) nuevos.push(['nivel', ahora.nivel]);
      if (ahora.obj_semana > (hecho.obj_semana || 0)) nuevos.push(['obj_semana', ahora.obj_semana]);
      if (ahora.obj_mes > (hecho.obj_mes || 0)) nuevos.push(['obj_mes', ahora.obj_mes]);
      if (ahora.record_ppm >= 10 && ahora.record_ppm > (hecho.record_ppm || 0)) nuevos.push(['record_ppm', ahora.record_ppm]);
      if (!nuevos.length) return;
      for (const [t, v] of nuevos.slice(0, 3)) {
        try { await S.rpc('publicar_logro', { p_tipo: t, p_dato: v }); } catch (e) { if (e.sinNube) return; }
      }
      S.cambiar(x => { x.logrosPub = Object.assign({}, x.logrosPub, ahora); });
    },
    publicar: (tipo, dato) => S.rpc('publicar_logro', { p_tipo: tipo, p_dato: dato }),
    muro: grupo => S.rpc('muro', { p_grupo: grupo || null }),
    reaccionar: (id, emoji) => S.rpc('reaccionar', { p_logro: id, p_emoji: emoji }),

    crearGrupo: nombre => S.rpc('crear_grupo', { p_nombre: nombre }),
    unirse: codigo => S.rpc('unirse_grupo', { p_codigo: String(codigo || '').toUpperCase().replace(/[^2-9A-HJKMNP-Z]/g, '') }),
    grupos: () => S.rpc('mis_grupos'),
    grupo: id => S.rpc('ver_grupo', { p_grupo: id }),
    salir: id => S.rpc('salir_grupo', { p_grupo: id }),
    expulsar: miembro => S.rpc('expulsar_de_grupo', { p_miembro: miembro }),
    cambiarCodigo: id => S.rpc('cambiar_codigo_grupo', { p_grupo: id }),

    htmlLogro(l) {
      const reac = EMOJIS.map(e => `<button class="so-reac${l.mi_reaccion === e ? ' on' : ''}" data-reac="${e}" data-logro="${l.id}" aria-pressed="${l.mi_reaccion === e}" aria-label="Reaccionar con ${e}">${e}${l.reacciones && l.reacciones[e] ? `<b>${l.reacciones[e]}</b>` : ''}</button>`).join('');
      return `<article class="so-logro">${S.ui.pulpoDe(l.pulpo, { clase: 'so-mini', titulo: 'Pulpo de ' + l.alias })}<div>
        <p><b>${U.esc(l.alias)}${l.mio ? ' (tú)' : ''}</b> ${U.esc(frase(l.tipo, l.dato))} <span class="mute peq-txt">${U.fechaCorta(l.creado)}</span></p>
        <div class="so-reacs">${reac}</div></div>
        ${l.mio ? '' : `<button class="enlace peq-txt so-rep" data-reportar-logro="${l.id}">Avisar</button>`}</article>`;
    }
  };
})();
