/* Motor de objetivos: punto de partida, trayectoria no lineal, objetivos semanales y
   diarios, semáforo, reajuste, proyección y aviso de meta poco realista.
   Umbrales en data/config.js (MECA.datos.config.objetivos). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const C = () => Object.assign({ k: 2, margen: 3, minutosMin: 10, minutosMax: 45, maxPpmSemana: 3, maxPctSemana: 8, maxPrec: 99.5, semanasMitadError: 4, maxPpm: 130, sesionesBase: 5, minSesiones: 3, diasReajuste: 7 }, MECA.datos.config.objetivos || {});
  const errDe = p => Math.max(0.1, 100 - p);

  /* Fracción de la curva de rendimientos decrecientes: (1 − e^(−k·x)) / (1 − e^(−k)), x en [0,1] */
  const curva = (x, k) => (1 - Math.exp(-k * U.clamp(x, 0, 1))) / (1 - Math.exp(-k));

  const O = MECA.objetivos = {
    config: C, curva,
    get: () => A.get('objetivo', null),
    guardar: o => A.set('objetivo', o),
    borrar: () => A.set('objetivo', null),

    /* Media de las últimas sesiones medibles */
    nivelActual(ses) {
      const c = C();
      let m = MECA.estad.medibles(ses, 60);
      if (m.length < c.minSesiones) m = MECA.estad.medibles(ses, 20);
      if (m.length < c.minSesiones) return null;
      const u = m.slice(-c.sesionesBase);
      return { ppm: U.media(u.map(h => h.ppm)), prec: U.media(u.map(h => h.prec)), n: u.length };
    },

    /* Comprueba si una meta es realista. Devuelve lista de avisos con propuestas. */
    realismo(base, meta, desde, hasta) {
      const c = C(), avisos = [];
      const dias = Math.max(1, U.diasEntre(desde, hasta)), semanas = dias / 7;
      if (meta.ppm) {
        const mejora = meta.ppm - base.ppm;
        const ritmo = Math.min(c.maxPpmSemana, base.ppm * c.maxPctSemana / 100);
        if (meta.ppm > c.maxPpm) avisos.push({ tipo: 'ppm', texto: `${meta.ppm} ppm está por encima de lo que alcanzan incluso mecanógrafos muy rápidos (${c.maxPpm} ppm).`, propuestaPpm: Math.round(Math.min(c.maxPpm, base.ppm + semanas * ritmo)) });
        else if (mejora > 0 && mejora / semanas > ritmo) {
          const semNec = Math.ceil(mejora / ritmo);
          avisos.push({
            tipo: 'ppm', texto: `Subir ${Math.round(mejora)} ppm en ${Math.round(semanas)} semanas supone ${U.num(mejora / semanas, 1)} ppm por semana; lo razonable es hasta unas ${U.num(ritmo, 1)} ppm por semana.`,
            propuestaFecha: U.sumarDias(desde, semNec * 7), propuestaPpm: Math.floor(base.ppm + semanas * ritmo)
          });
        }
      }
      if (meta.prec) {
        const e0 = errDe(base.prec), em = errDe(meta.prec);
        if (meta.prec > c.maxPrec) avisos.push({ tipo: 'prec', texto: `Una precisión media por encima del ${U.num(c.maxPrec, 1)} % es casi imposible de mantener en textos largos.`, propuestaPrec: c.maxPrec });
        else if (em < e0) {
          const mitades = Math.log2(e0 / em), semNec = mitades * c.semanasMitadError;
          if (semNec > semanas) avisos.push({
            tipo: 'prec', texto: `Pasar del ${U.num(e0, 1)} % de error al ${U.num(em, 1)} % en ${Math.round(semanas)} semanas es muy rápido: reducir el error a la mitad suele llevar unas ${c.semanasMitadError} semanas.`,
            propuestaFecha: U.sumarDias(desde, Math.ceil(semNec) * 7), propuestaPrec: Math.round((100 - e0 / Math.pow(2, semanas / c.semanasMitadError)) * 10) / 10
          });
        }
      }
      return avisos;
    },

    crear(meta, fin, base) {
      const hoy = U.hoy();
      const o = { creado: Date.now(), inicio: hoy, fin, ppmMeta: meta.ppm || null, precMeta: meta.prec || null, k: C().k, base: { ppm: Math.round(base.ppm * 10) / 10, prec: Math.round(base.prec * 10) / 10 }, tramos: [{ desde: hoy, ppm: base.ppm, prec: base.prec, motivo: 'inicio' }] };
      O.guardar(o); return o;
    },

    /* Valor esperado de la curva en un día, usando el tramo vigente (o el original si original=true) */
    esperado(o, dia, original) {
      const tr = original ? o.tramos[0] : [...o.tramos].reverse().find(t => t.desde <= dia) || o.tramos[0];
      const T = Math.max(1, U.diasEntre(tr.desde, o.fin)), t = U.diasEntre(tr.desde, dia);
      const f = curva(t / T, o.k);
      const r = {};
      if (o.ppmMeta) r.ppm = tr.ppm + (o.ppmMeta - tr.ppm) * f;
      if (o.precMeta) { const e0 = Math.log(errDe(tr.prec)), em = Math.log(errDe(o.precMeta)); r.prec = 100 - Math.exp(e0 + (em - e0) * f); }
      return r;
    },

    /* Estado completo para la pantalla de Evolución y la cabecera */
    estado(o, ses) {
      o = o || O.get(); if (!o) return null;
      ses = ses || A.sesiones();
      const c = C(), hoy = U.hoy();
      const terminado = hoy > o.fin;
      const diaRef = terminado ? o.fin : hoy;
      const esp = O.esperado(o, diaRef);
      const act = O.nivelActual(ses.filter(h => h.dia >= U.sumarDias(o.inicio, -60)));
      const metricas = [];
      const clasif = d => d > c.margen ? 'delante' : d < -c.margen ? 'detras' : 'ruta';
      if (act && o.ppmMeta) { const d = (act.ppm - esp.ppm) / esp.ppm * 100; metricas.push({ m: 'ppm', act: act.ppm, esp: esp.ppm, meta: o.ppmMeta, d, sem: clasif(d) }); }
      if (act && o.precMeta) { const ee = errDe(esp.prec), ea = errDe(act.prec); const d = (ee - ea) / ee * 100; metricas.push({ m: 'prec', act: act.prec, esp: esp.prec, meta: o.precMeta, d, sem: clasif(d) }); }
      const orden = { detras: 0, ruta: 1, delante: 2 };
      const semaforo = metricas.length ? metricas.reduce((a, x) => orden[x.sem] < orden[a] ? x.sem : a, 'delante') : null;

      /* objetivos de la semana y del día */
      const lun = U.lunes(hoy), dom = U.sumarDias(lun, 6);
      const finSem = dom < o.fin ? dom : o.fin;
      const semana = O.esperado(o, finSem), ini = O.esperado(o, lun < o.inicio ? o.inicio : lun);
      let rel = 0;
      if (o.ppmMeta) rel += Math.max(0, (semana.ppm - ini.ppm) / Math.max(5, o.base.ppm)) * 500;
      if (o.precMeta) rel += Math.max(0, Math.log2(errDe(ini.prec) / errDe(semana.prec))) * 60;
      const minutos = Math.round(U.clamp(c.minutosMin + rel, c.minutosMin, c.minutosMax) / 5) * 5;
      const logrado = act && (!o.ppmMeta || act.ppm >= o.ppmMeta) && (!o.precMeta || act.prec >= o.precMeta);
      return { o, hoy, terminado, logrado, actual: act, esperadoHoy: esp, metricas, semaforo, semana: Object.assign({ hasta: finSem }, semana), minutosDia: terminado ? 0 : minutos, proyeccion: O.proyeccion(o, ses) };
    },

    /* Reajuste: si va por detrás y el tramo vigente tiene al menos diasReajuste días, se recalcula
       la curva desde el nivel actual hasta la meta con el tiempo que queda. */
    revisarReajuste(o, ses) {
      o = o || O.get(); if (!o) return null;
      const c = C(), hoy = U.hoy();
      if (hoy >= o.fin) return null;
      const tr = o.tramos[o.tramos.length - 1];
      if (U.diasEntre(tr.desde, hoy) < c.diasReajuste) return null;
      const st = O.estado(o, ses);
      if (!st || st.semaforo !== 'detras') return null;
      /* ¿ha ido por detrás toda la última semana? Se comprueba con la media de los últimos 7 días */
      const ult = MECA.estad.medibles(ses, 20).filter(h => h.dia > U.sumarDias(hoy, -7));
      if (ult.length < 2) return null;
      const m7 = { ppm: U.media(ult.map(h => h.ppm)), prec: U.media(ult.map(h => h.prec)) };
      const e7 = O.esperado(o, U.sumarDias(hoy, -3));
      const detras = (o.ppmMeta && m7.ppm < e7.ppm * (1 - c.margen / 100)) || (o.precMeta && errDe(m7.prec) > errDe(e7.prec) * (1 + c.margen / 100));
      if (!detras) return null;
      o.tramos.push({ desde: hoy, ppm: st.actual.ppm, prec: st.actual.prec, motivo: 'reajuste' });
      O.guardar(o);
      return { o, avisos: O.realismo(st.actual, { ppm: o.ppmMeta, prec: o.precMeta }, hoy, o.fin) };
    },

    /* Proyección: ajuste logarítmico y = a + b·ln(x) a las medias semanales */
    proyeccion(o, ses) {
      const desde = U.sumarDias(o.inicio, -56);
      const sem = MECA.estad.porSemana(MECA.estad.medibles(ses, 20).filter(h => h.dia >= desde)).filter(w => w.ppm !== null);
      if (sem.length < 2) return null;
      const x0 = U.deDia(sem[0].semana);
      const xs = sem.map(w => Math.log((U.deDia(w.semana) - x0) / 864e5 / 7 + 1));
      const ajuste = ys => {
        const n = xs.length, mx = U.media(xs), my = U.media(ys);
        let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
        const b = sxx ? sxy / sxx : 0; return { a: my - b * mx, b };
      };
      const xDe = dia => Math.log((U.deDia(dia) - x0) / 864e5 / 7 + 1);
      const res = { semanas: sem };
      if (o.ppmMeta) {
        const f = ajuste(sem.map(w => w.ppm)); res.ppmFin = f.a + f.b * xDe(o.fin);
        if (f.b > 0) { const x = Math.exp((o.ppmMeta - f.a) / f.b); const dias = (x - 1) * 7; const d = new Date(x0.getTime() + dias * 864e5); res.ppmFecha = dias > 3 * 365 ? null : U.dia(d); }
        res.fppm = f;
      }
      if (o.precMeta) {
        const f = ajuste(sem.map(w => Math.log(errDe(w.prec)))); res.precFin = 100 - Math.exp(f.a + f.b * xDe(o.fin));
        if (f.b < 0) { const x = Math.exp((Math.log(errDe(o.precMeta)) - f.a) / f.b); const dias = (x - 1) * 7; const d = new Date(x0.getTime() + dias * 864e5); res.precFecha = dias > 3 * 365 ? null : U.dia(d); }
        res.fprec = f;
      }
      res.x0 = U.dia(x0);
      return res;
    }
  };
})();
