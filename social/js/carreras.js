/* Mi mecanografía · apartado social · FASE 5: carreras en directo (lógica)
   2 a 5 personas escriben el mismo texto a la vez y se ve cómo avanza cada pulpo.
   La web pregunta el estado cada segundo y manda su progreso cada medio segundo
   (ver supabase/007_carreras.sql). Las carreras son informales: no puntúan en la liga. */
(function () {
  const S = MECA.social, U = MECA.util;
  S.carreras = {
    crear: (texto, textoId) => S.rpc('crear_carrera', { p_texto: texto, p_texto_id: textoId || null }),
    unirse: codigo => S.rpc('unirse_carrera', { p_codigo: String(codigo || '').toUpperCase().replace(/[^2-9A-HJKMNP-Z]/g, '') }),
    iniciar: codigo => S.rpc('iniciar_carrera', { p_codigo: codigo }),
    estado: codigo => S.rpc('estado_carrera', { p_codigo: codigo }),
    progreso: (codigo, pos, errores) => S.rpc('progreso_carrera', { p_codigo: codigo, p_pos: pos, p_errores: errores }),
    salir: codigo => S.rpc('salir_carrera', { p_codigo: codigo }),
    enlace: codigo => S.ui.enlace('carrera/' + codigo),
    /* Pista: una fila por jugador con su pulpo avanzando según el progreso */
    htmlPista(jugadores, largo) {
      return `<div class="so-pista">${jugadores.map(j => {
        const pct = largo ? Math.min(100, j.progreso / largo * 100) : 0;
        return `<div class="so-carril${j.yo ? ' yo' : ''}${j.desconectado ? ' off' : ''}"><span class="so-nom">${U.esc(j.alias)}</span>
          <div class="so-via"><div class="so-corre" style="left:calc(${pct.toFixed(1)}% - ${(pct * 0.44).toFixed(1)}px)">${S.ui.pulpoDe(j.pulpo, { clase: 'so-mini', titulo: j.alias })}</div><span class="so-meta">🏁</span></div>
          <span class="so-res-j">${j.puesto ? S.ui.puesto(j.puesto) + ` ${U.num(j.ppm)} ppm` : j.desconectado ? 'sin conexión' : Math.round(pct) + ' %'}</span></div>`;
      }).join('')}</div>`;
    }
  };
})();
