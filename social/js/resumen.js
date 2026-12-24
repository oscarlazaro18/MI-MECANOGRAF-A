/* Mi mecanografía · apartado social · FASE 2: resumen público
   Se calcula SIEMPRE en local con lo que ya guarda la web (sesiones, pulpo y objetivos).
   Solo se sube este resumen (cifras), nunca el historial, los textos ni las teclas falladas.
   Se sube como mucho cada 10 minutos (y al entrar en Amigos o en Liga). Qué ven los amigos
   lo decide cada persona con sus casillas; el filtrado lo hace el servidor. */
(function () {
  const S = MECA.social, U = MECA.util;
  const A = { sesiones: () => MECA.alm.sesiones() };   /* MECA.alm se carga después: se lee al usarlo */
  const CADA = 10 * 60 * 1000, PREC_MIN = 85;
  let ultimo = 0;

  function mejorRacha(ses) {
    const dias = [...new Set(ses.map(h => h.dia))].sort();
    let mejor = 0, act = 0, prev = null;
    dias.forEach(d => { act = prev && U.diasEntre(prev, d) === 1 ? act + 1 : 1; mejor = Math.max(mejor, act); prev = d; });
    return mejor;
  }

  const Rz = S.resumen = {
    calcular() {
      const ses = A.sesiones(), hoy = U.hoy(), hace7 = U.sumarDias(hoy, -6), lunes = U.lunes(hoy);
      const medibles = ses.filter(h => h.s >= 20 && h.prec >= PREC_MIN && !['leccion', 'juegos'].includes(h.seccion));
      const ult7 = medibles.filter(h => h.dia >= hace7);
      const av = MECA.avatar ? MECA.avatar.estado() : null;
      const metas = MECA.metas ? MECA.metas.leer() : { logrados: [] };
      const logr = metas.logrados || [];
      return {
        nivel: av ? av.nv.n : 1,
        xp: av ? Math.round(av.nv.xp) : 0,
        racha: MECA.estad.racha(ses),
        mejor_racha: mejorRacha(ses),
        ppm_7d: ult7.length ? Math.round(U.media(ult7.map(h => h.ppm))) : 0,
        ppm_mejor: medibles.reduce((a, h) => Math.max(a, h.ppm || 0), 0),
        prec_7d: ult7.length ? Math.round(U.media(ult7.map(h => h.prec)) * 10) / 10 : 0,
        obj_semana_ok: logr.filter(x => x.tipo === 'semana').length,
        obj_mes_ok: logr.filter(x => x.tipo === 'mes').length,
        min_semana: Math.round(ses.filter(h => h.dia >= lunes).reduce((a, h) => a + (h.s || 0), 0) / 60),
        obj_semana_esta: logr.some(x => x.tipo === 'semana' && x.dia >= lunes),
        ultima_actividad: ses.length ? ses[ses.length - 1].dia : null
      };
    },
    /* Sube el resumen si toca (o siempre con forzar). Sin cuenta con correo no hace nada. */
    async subir(forzar) {
      if (!S.conCorreo() || !S.datos().amigosActivos) return false;
      if (!forzar && Date.now() - ultimo < CADA) return false;
      ultimo = Date.now();
      try { const r = Rz.calcular(); await S.rpc('guardar_resumen', { p: r }); if (S.red) S.red.revisarLogros(r); return true; }
      catch (e) { if (!e.sinNube) console.warn('Resumen no subido:', e.codigo); return false; }
    },
    /* «Así te ven tus amigos»: lo mismo que devolverá el servidor con tus casillas */
    vistaPrevia(comparte) {
      const r = Rz.calcular(), c = comparte || {};
      const f = { alias: S.datos().alias, pulpo: S.ui.miPulpoJson() };
      if (c.nivel) Object.assign(f, { nivel: r.nivel, xp: r.xp });
      if (c.racha) Object.assign(f, { racha: r.racha, mejor_racha: r.mejor_racha });
      if (c.velocidad) Object.assign(f, { ppm_7d: r.ppm_7d, ppm_mejor: r.ppm_mejor });
      if (c.precision) f.prec_7d = r.prec_7d;
      if (c.objetivos) Object.assign(f, { obj_semana_ok: r.obj_semana_ok, obj_mes_ok: r.obj_mes_ok, min_semana: r.min_semana });
      if (c.actividad && r.ultima_actividad) f.actividad = r.ultima_actividad >= U.hoy() ? 'hoy' : r.ultima_actividad >= U.sumarDias(U.hoy(), -6) ? 'semana' : 'mas';
      return f;
    }
  };
})();
