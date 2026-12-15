/* Mi mecanografía · apartado social · FASE 3: #/liga (y #/liga/velocidad)
   Liga semanal entre amigos que compiten: Esfuerzo (la principal: practicar y mejorar)
   y Velocidad (texto de la semana). Nunca se dice «último»: se dice cuánto falta para subir. */
(function () {
  const S = MECA.social, U = MECA.util, K = S.competir;

  MECA.vistas.liga = {
    titulo: 'Liga',
    render(main, params) {
      let vivo = true;
      if (!K.activo()) {
        S.ui.marco(main, 'liga', '🏆 Liga semanal', '', `<div class="panel so-invita"><div class="saludo">${MECA.pulpo({ animo: 'animo', clase: 'bota' })}<div>
          <p>Cada semana, una liga con tus amigos. La principal premia <b>practicar y mejorar</b>, así que cualquiera puede ganar.</p>
          <p class="mute">${S.amigos && S.amigos.activos() ? 'Activa «Participar en competiciones» en Ajustes.' : 'Primero activa amigos y después «Participar en competiciones».'}</p>
          <div class="acts"><a class="btn grande" href="#/social">Ir a Ajustes</a></div></div></div></div>`);
        return;
      }
      const tipo = params[0] === 'velocidad' ? 'velocidad' : 'esfuerzo';
      S.ui.marco(main, 'liga', '🏆 Liga semanal', '', `<div class="so-medallas-zona"></div>
        <div class="chips so-subtabs"><a class="chip" href="#/liga" aria-pressed="${tipo === 'esfuerzo'}">💪 Esfuerzo</a><a class="chip" href="#/liga/velocidad" aria-pressed="${tipo === 'velocidad'}">⚡ Velocidad</a></div>
        <div class="so-liga"><p class="mute">Cargando la liga…</p></div>`);
      const zona = main.querySelector('.so-liga');
      (async () => {
        await S.resumen.subir(true);
        try {
          const m = await K.medallas(true);
          if (vivo) main.querySelector('.so-medallas-zona').innerHTML = K.htmlMedallas(m);
        } catch (e) { }
        try {
          const L = await K.liga(tipo); if (!vivo) return;
          const s = L.semana, filas = L.filas, yo = filas.find(f => f.yo), d = L.desglose || {};
          const quedan = s.quedan_dias === 1 ? 'Termina hoy a medianoche (hora de España).' : `Quedan ${s.quedan_dias} días (cierra el domingo a medianoche, hora de España).`;
          let animo = '';
          if (filas.length < 2) animo = 'Todavía estás solo en tu liga. Añade amigos que compitan para que tenga gracia.';
          else if (yo && yo.puesto === 1 && yo.valor) animo = '¡Vas primero! Sigue así.';
          else if (yo) {
            const arriba = filas.filter(f => f.valor !== null && f.valor !== undefined && (yo.valor === null || yo.valor === undefined || f.valor > yo.valor)).pop();
            if (arriba) animo = tipo === 'esfuerzo' ? `Te faltan ${arriba.valor - yo.valor} puntos para adelantar a ${arriba.alias}.` : yo.valor ? `Te faltan ${Math.ceil(arriba.valor - yo.valor)} ppm para adelantar a ${arriba.alias}.` : 'Escribe el texto de la semana para entrar en la clasificación.';
          }
          zona.innerHTML = `<p class="mute">${U.esc(s.id)} · ${quedan}</p>
            ${animo ? `<div class="saludo so-novedad">${MECA.pulpo({ animo: 'animo', clase: 'so-mini' })}<p>${U.esc(animo)}</p></div>` : ''}
            <table class="so-tabla so-liga-tabla"><tbody>${filas.map(f => `<tr class="${f.yo ? 'yo' : ''}"><td>${S.ui.puesto(f.puesto)}</td>
              <td class="so-con-pulpo">${S.ui.pulpoDe(f.pulpo, { clase: 'so-mini' })}${U.esc(f.alias)}${f.yo ? ' <span class="etq">tú</span>' : ''}</td>
              <td>${f.valor === null || f.valor === undefined ? '<span class="mute">sin intento</span>' : tipo === 'esfuerzo' ? `<b>${f.valor}</b> puntos` : `<b>${U.num(f.valor)}</b> ppm`}</td></tr>`).join('')}</tbody></table>
            ${tipo === 'esfuerzo' ? `<div class="panel"><h3>Cómo has sumado tus puntos</h3><ul class="so-desglose">
              <li>Minutos practicados esta semana: <b>${Math.floor(d.minutos || 0)}</b> (1 punto por minuto, máximo 150)</li>
              <li>Objetivo semanal cumplido: <b>${d.obj_semana ? '+20' : 'todavía no'}</b></li>
              <li>Mejora sobre tu media de las 4 semanas anteriores: <b>${d.mejora ? '+' + U.num(d.mejora, 1) + ' ppm' : '—'}</b> (2 puntos por ppm, máximo 40)</li>
              <li>Duelos: <b>${d.duelos_jugados || 0}</b> jugados (+3 cada uno) y <b>${d.duelos_ganados || 0}</b> ganados (+10)</li>
              <li>Total: <b>${d.puntos || 0}</b> puntos. Con 30 o más ganas la medalla de participación.</li></ul>
              <p class="mute peq-txt">Los minutos y el objetivo se actualizan solos al practicar (como mucho cada 10 minutos).</p></div>`
              : `<p>Tu mejor intento: <b>${d.ppm_semana ? U.num(d.ppm_semana) + ' ppm' : 'ninguno todavía'}</b>${d.prec_semana ? ` con un ${U.num(d.prec_semana, 1)} % de precisión` : ''}.</p>`}
            <div class="acts"><a class="btn grande" href="#/semana">📜 Escribir el texto de la semana</a><a class="btn alt" href="#/duelos">⚔️ Duelos</a></div>`;
        } catch (e) { if (vivo) zona.innerHTML = S.ui.error(e); }
      })();
      return () => { vivo = false; };
    }
  };
})();
