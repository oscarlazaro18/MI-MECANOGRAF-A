/* Estadísticas: guardar sesiones y agregados (teclas, semanas, combinaciones y palabras falladas). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const longitudDe = chars => chars < 400 ? 'corto' : chars < 1000 ? 'medio' : 'largo';

  function recortar(obj, n) {
    const e = Object.entries(obj); if (e.length <= n) return obj;
    return Object.fromEntries(e.sort((a, b) => b[1] - a[1]).slice(0, n));
  }

  const E = MECA.estad = {
    longitudDe,
    /* Guarda una sesión. meta: {seccion, modo, tema, textoId, titulo, longitud} */
    registrar(meta, res) {
      if (!res || !MECA.validez.vale(Object.assign({}, meta, res), 'historial')) return null;
      const t = Date.now(), dia = U.hoy();
      const ses = Object.assign({ id: U.uid(), t, dia }, meta, MECA.validez.ficha(meta, res), {
        longitud: meta.longitud || longitudDe(res.chars), chars: res.chars, s: res.s, ppm: res.ppm, bruto: res.bruto,
        prec: res.prec, err: res.err, ks: res.ks
      });
      const fl = E.filasDe(res.teclas); if (fl) ses.fl = fl;
      const lista = A.sesiones(); lista.push(ses); A.guardarSesiones(lista);
      E.sumarTeclas(res.teclas);
      E.sumarTiempos(res.tiempos);
      if (MECA.ritmo) MECA.ritmo.observar(res.ritmo);
      const F = A.get('fallos', { pares: {}, palabras: {} });
      Object.entries(res.pares || {}).forEach(([p, n]) => F.pares[p] = (F.pares[p] || 0) + n);
      Object.entries(res.palabras || {}).forEach(([w, n]) => F.palabras[w] = (F.palabras[w] || 0) + n);
      F.pares = recortar(F.pares, 200); F.palabras = recortar(F.palabras, 200);
      A.set('fallos', F);
      return ses;
    },
    /* Suma aciertos y fallos por carácter (total y por semana). También lo usan los minijuegos. */
    sumarTeclas(delta) {
      if (!delta) return;
      const K = A.get('teclas', {}), W = A.get('semanas', {}), sem = U.lunes(U.hoy());
      const KW = (W[sem] = W[sem] || { teclas: {} }).teclas;
      Object.entries(delta).forEach(([c, [h, m]]) => {
        const a = K[c] || (K[c] = [0, 0]); a[0] += h; a[1] += m;
        const b = KW[c] || (KW[c] = [0, 0]); b[0] += h; b[1] += m;
      });
      A.set('teclas', K); A.set('semanas', W);
      /* Lo mismo por día (19/12/2026), para que las gráficas de filas y teclas sigan el tramo
         Día/Semana/Mes de Evolución. Clave «teclasDia» {dia: {c: [h, m]}}; se guardan 190 días. */
      const D = A.get('teclasDia', {}), hoy = U.hoy(), KD = D[hoy] = D[hoy] || {};
      Object.entries(delta).forEach(([c, [h, m]]) => { const k = c.toLowerCase(); const a = KD[k] || (KD[k] = [0, 0]); a[0] += h; a[1] += m; });
      Object.keys(D).sort().slice(0, -190).forEach(k => delete D[k]);
      A.set('teclasDia', D);
    },
    /* Aciertos y fallos por fila del teclado [[h, m] × 4] a partir de {c: [h, m]} (null si no hay datos).
       Se guarda en cada sesión como «fl» desde el 19/12/2026. */
    filasDe(teclas) {
      if (!teclas) return null;
      const f = [[0, 0], [0, 0], [0, 0], [0, 0]]; let n = 0;
      Object.entries(teclas).forEach(([c, [h, m]]) => { const i = MECA.tecla.info(c); if (i && i.fila < 4) { f[i.fila][0] += h; f[i.fila][1] += m; n += h + m; } });
      return n ? f : null;
    },
    /* % de error por fila con un mínimo de pulsaciones por fila */
    errorFilas(f, min = 20) { return f ? f.map(([h, m]) => h + m >= min ? m / (h + m) * 100 : null) : [null, null, null, null]; },
    /* Suma de las teclas de varios días de «teclasDia» */
    teclasDias(dias) {
      const D = A.get('teclasDia', {}), o = {};
      dias.forEach(d => Object.entries(D[d] || {}).forEach(([c, [h, m]]) => { const a = o[c] || (o[c] = [0, 0]); a[0] += h; a[1] += m; }));
      return o;
    },
    /* Compara la tasa de error de cada tecla entre dos sumas {c: [h, m]} */
    compararTeclas(a, b, min = 15) {
      return Object.keys(b).filter(c => c !== ' ' && a[c] && a[c][0] + a[c][1] >= min && b[c][0] + b[c][1] >= min)
        .map(c => ({ c, antes: a[c][1] / (a[c][0] + a[c][1]) * 100, ahora: b[c][1] / (b[c][0] + b[c][1]) * 100 }))
        .sort((x, y) => (y.antes - y.ahora) - (x.antes - x.ahora));
    },
    /* Tiempo medio hasta acertar cada tecla (ms), total y por semana. Clave «lentitud»:
       { total: {c: [ms, n]}, semanas: {lunes: {c: [ms, n]}} } (se guardan 26 semanas) */
    sumarTiempos(delta) {
      if (!delta || !Object.keys(delta).length) return;
      const L = Object.assign({ total: {}, semanas: {} }, A.get('lentitud', {})), sem = U.lunes(U.hoy());
      const LW = L.semanas[sem] = L.semanas[sem] || {};
      Object.entries(delta).forEach(([c, [ms, n]]) => {
        const k = c.toLowerCase();
        const a = L.total[k] || (L.total[k] = [0, 0]); a[0] += ms; a[1] += n;
        const b = LW[k] || (LW[k] = [0, 0]); b[0] += ms; b[1] += n;
      });
      const sems = Object.keys(L.semanas).sort(); sems.slice(0, -26).forEach(k => delete L.semanas[k]);
      A.set('lentitud', L);
    },
    debiles(n = 8, K) {
      K = K || A.get('teclas', {});
      return Object.entries(K).filter(([c, v]) => v[0] + v[1] >= 12 && v[1] > 0 && c !== ' ')
        .map(([c, v]) => ({ c, r: v[1] / (v[0] + v[1]), n: v[0] + v[1], m: v[1] })).sort((a, b) => b.r - a.r).slice(0, n);
    },
    pares(n = 10) { const F = A.get('fallos', { pares: {} }); return Object.entries(F.pares).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1]).slice(0, n); },
    palabras(n = 15) { const F = A.get('fallos', { palabras: {} }); return Object.entries(F.palabras).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1]).slice(0, n); },
    segundosDia(dia, ses) { return (ses || A.sesiones()).filter(h => h.dia === dia).reduce((a, h) => a + h.s, 0); },
    racha(ses) {
      const dias = new Set((ses || A.sesiones()).map(h => h.dia)); let st = 0, d = U.hoy();
      if (!dias.has(d)) d = U.sumarDias(d, -1);
      while (dias.has(d)) { st++; d = U.sumarDias(d, -1); }
      return st;
    },
    /* Sesiones que cuentan para medir nivel: las válidas para entrenamiento (js/validez.js, ≥20 s)
       y, si se pide, de al menos minS segundos */
    medibles(ses, minS = 20) { return MECA.validez.filtrar(ses, 'entrenamiento').filter(h => h.s >= minS); },
    /* Agregado por semana: minutos, días activos, ppm y precisión medios */
    porSemana(ses) {
      const W = {};
      (ses || A.sesiones()).forEach(h => {
        const k = U.lunes(h.dia); const w = W[k] || (W[k] = { semana: k, s: 0, dias: new Set(), ppm: [], prec: [] });
        w.s += h.s; w.dias.add(h.dia); if (h.s >= 20) { w.ppm.push(h.ppm); w.prec.push(h.prec); }
      });
      return Object.values(W).sort((a, b) => a.semana < b.semana ? -1 : 1).map(w => ({ semana: w.semana, min: w.s / 60, dias: w.dias.size, ppm: w.ppm.length ? U.media(w.ppm) : null, prec: w.prec.length ? U.media(w.prec) : null }));
    },
    /* Tasa de error por fila del teclado, semana a semana */
    filasPorSemana() {
      const W = A.get('semanas', {});
      return Object.keys(W).sort().map(sem => {
        const f = [[0, 0], [0, 0], [0, 0], [0, 0]];
        Object.entries(W[sem].teclas).forEach(([c, [h, m]]) => { const i = MECA.tecla.info(c); if (i && i.fila < 4) { f[i.fila][0] += h; f[i.fila][1] += m; } });
        return { semana: sem, filas: f.map(([h, m]) => h + m >= 20 ? m / (h + m) * 100 : null) };
      });
    },
    /* Mejora por tecla: tasa de error de las primeras semanas frente a las últimas */
    mejoraTeclas() {
      const W = A.get('semanas', {}); const sems = Object.keys(W).sort();
      if (sems.length < 2) return [];
      const mitad = Math.ceil(sems.length / 2);
      const sumar = ss => { const o = {}; ss.forEach(s => Object.entries(W[s].teclas).forEach(([c, [h, m]]) => { const k = c.toLowerCase(); const a = o[k] || (o[k] = [0, 0]); a[0] += h; a[1] += m; })); return o; };
      return E.compararTeclas(sumar(sems.slice(0, mitad)), sumar(sems.slice(mitad)));
    }
  };
})();
