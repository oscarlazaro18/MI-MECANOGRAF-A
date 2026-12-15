/* Objetivos a corto plazo (1 semana) y a largo plazo (1 mes).
   Cada objetivo pide dos cosas fáciles de entender: llegar a una velocidad en alguna sesión
   (examen, práctica, historia…) y practicar unos minutos en total. Se elige por dificultad
   (fácil, medio, difícil) o se pone uno personalizado. Al principio se propone «fácil» para
   que sea alcanzable y apetezca volver. Al conseguirlo, el pulpo gana experiencia.
   Clave «metas»: { semana: M|null, mes: M|null, logrados: [{tipo, nivel, fin, dia}] }
   M = { tipo, nivel, inicio, fin, base: {ppm, prec}, ppm, minutos, logrado: 'AAAA-MM-DD'|null } */
(function () {
  const U = MECA.util, A = MECA.alm;
  const TIPOS = {
    semana: { nombre: 'Objetivo de la semana', corto: 'esta semana', dias: 7, xp: 80 },
    mes: { nombre: 'Objetivo del mes', corto: 'este mes', dias: 30, xp: 250 }
  };
  /* subida de ppm: max(mínimo, % del nivel) y minutos totales del periodo */
  const NIVELES = {
    semana: { facil: [1, .04, 30], medio: [2, .10, 60], dificil: [4, .16, 100] },
    mes: { facil: [3, .12, 120], medio: [6, .25, 240], dificil: [10, .40, 400] }
  };
  const NOMBRE_NIVEL = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil', personal: 'Personalizado' };
  const PREC_MIN = 85; /* las sesiones con menos precisión no cuentan para la velocidad */

  const leer = () => Object.assign({ semana: null, mes: null, logrados: [] }, A.get('metas', {}));
  const guardar = m => A.set('metas', m);

  /* Nivel de partida: media de las pruebas de nivel o de las últimas sesiones medibles */
  function base(ses) {
    ses = ses || A.sesiones();
    const pr = ses.filter(h => h.prueba);
    let l = pr.length ? pr.slice(-2) : MECA.estad.medibles(ses, 20).slice(-5);
    if (!l.length) l = ses.filter(h => h.s >= 20).slice(-5);
    if (!l.length) return { ppm: 10, prec: 90, sinDatos: true };
    return { ppm: U.media(l.map(h => h.ppm)), prec: U.media(l.map(h => h.prec)) };
  }
  function propuesta(tipo, nivel, b) {
    const [min, pct, minutos] = NIVELES[tipo][nivel];
    return { ppm: Math.round(b.ppm + Math.max(min, b.ppm * pct)), minutos };
  }
  function opciones(tipo, ses) {
    const b = base(ses);
    return ['facil', 'medio', 'dificil'].map(n => Object.assign({ nivel: n }, propuesta(tipo, n, b)));
  }
  function crear(tipo, nivel, ppm, minutos, ses) {
    const m = leer(), hoy = U.hoy();
    m[tipo] = { tipo, nivel, inicio: hoy, fin: U.sumarDias(hoy, TIPOS[tipo].dias - 1), base: base(ses), ppm: Math.max(1, Math.round(ppm)), minutos: Math.max(5, Math.round(minutos)), logrado: null };
    guardar(m); return m[tipo];
  }

  /* Progreso de un objetivo con las sesiones guardadas */
  function progreso(M, ses) {
    if (!M) return null;
    ses = (ses || A.sesiones()).filter(h => h.dia >= M.inicio && h.dia <= M.fin);
    const mejor = ses.filter(h => h.s >= 20 && h.prec >= PREC_MIN && !['leccion', 'juegos'].includes(h.seccion)).reduce((a, h) => Math.max(a, h.ppm || 0), 0);
    const minutos = ses.reduce((a, h) => a + (h.s || 0), 0) / 60;
    const pPpm = Math.min(1, mejor / M.ppm), pMin = Math.min(1, minutos / M.minutos);
    const hoy = U.hoy();
    const quedan = U.diasEntre(hoy, M.fin) + 1;
    return { M, mejor, minutos, pPpm, pMin, pct: (pPpm + pMin) / 2, hecho: pPpm >= 1 && pMin >= 1, terminado: hoy > M.fin, quedan: Math.max(0, quedan) };
  }

  /* Comprueba si se ha cumplido alguno (y avisa una sola vez). Se llama al refrescar la cabecera. */
  function comprobar(ses) {
    if (!A.activo()) return;
    const m = leer(); let cambio = false;
    ['semana', 'mes'].forEach(t => {
      const M = m[t]; if (!M || M.logrado) return;
      const p = progreso(M, ses);
      if (p.hecho && !p.terminado) {
        M.logrado = U.hoy(); m.logrados.push({ tipo: t, nivel: M.nivel, fin: M.fin, dia: M.logrado }); cambio = true;
        U.aviso(`¡${TIPOS[t].nombre} conseguido! 🎉 Tu pulpo gana ${TIPOS[t].xp} XP.`);
        MECA.sonido && MECA.sonido.fin && MECA.sonido.fin();
      }
    });
    if (cambio) guardar(m);
  }
  const xpGanada = () => leer().logrados.reduce((a, l) => a + (TIPOS[l.tipo] ? TIPOS[l.tipo].xp : 0), 0);

  /* ---------- interfaz ---------- */
  const barra = (pct, clase = '') => `<span class="mt-barra ${clase}"><i style="width:${Math.round(Math.min(1, pct) * 100)}%"></i></span>`;
  function tarjeta(tipo, ses) {
    const m = leer(), M = m[tipo], T = TIPOS[tipo];
    if (!M) return `<div class="mt-tarjeta vacia"><b>${T.nombre}</b><p class="mute">Aún no lo has elegido.</p><a class="btn peq" href="#/evolucion/objetivos">Elegir</a></div>`;
    const p = progreso(M, ses);
    const estado = M.logrado ? '<span class="mt-ok">¡Conseguido! 🎉</span>' : p.terminado ? '<span class="mt-fin">Se acabó el plazo</span>' : `<span class="mute">${p.quedan === 1 ? 'Último día' : 'Quedan ' + p.quedan + ' días'}</span>`;
    return `<div class="mt-tarjeta${M.logrado ? ' logrado' : ''}">
      <div class="mt-cab"><b>${T.nombre}</b><span class="mt-nivel">${NOMBRE_NIVEL[M.nivel] || ''}</span></div>
      <div class="mt-linea"><span>🚀 Llegar a <b>${M.ppm}</b> palabras por minuto</span>${barra(p.pPpm)}<small class="mute">Tu mejor marca: ${p.mejor || '–'}</small></div>
      <div class="mt-linea"><span>⏱️ Practicar <b>${M.minutos} min</b></span>${barra(p.pMin)}<small class="mute">Llevas ${Math.floor(p.minutos)} min</small></div>
      <div class="mt-pie">${estado}${(M.logrado || p.terminado) ? ' <a class="btn peq" href="#/evolucion/objetivos">Elegir otro</a>' : ''}</div></div>`;
  }

  /* Selector de objetivos: tarjetas fácil / medio / difícil / personalizado para semana y mes */
  function selector(cont, alTerminar, op = {}) {
    const ses = A.sesiones(), m = leer();
    const sel = {};
    ['semana', 'mes'].forEach(t => { const M = m[t]; sel[t] = op.forzar || !M || M.logrado || U.hoy() > M.fin ? { nivel: 'facil' } : { nivel: M.nivel, ppm: M.ppm, minutos: M.minutos, actual: true }; });
    const b = base(ses);
    const bloque = t => {
      const ops = opciones(t, ses), T = TIPOS[t], cur = sel[t];
      const pers = cur.nivel === 'personal' ? cur : (m[t] && m[t].nivel === 'personal' ? m[t] : propuesta(t, 'medio', b));
      return `<fieldset class="mt-elegir" data-t="${t}"><legend>${T.nombre} <span class="mute">(${T.dias} días)</span></legend>
        <div class="mt-ops">${ops.map(o => `<label class="mt-op"><input type="radio" name="mt-${t}" value="${o.nivel}"${cur.nivel === o.nivel ? ' checked' : ''}><span><b>${NOMBRE_NIVEL[o.nivel]}</b><small>${o.ppm} palabras/min<br>${o.minutos} min de práctica</small></span></label>`).join('')}
        <label class="mt-op"><input type="radio" name="mt-${t}" value="personal"${cur.nivel === 'personal' ? ' checked' : ''}><span><b>Personalizado</b><small>Pon tú los números</small></span></label></div>
        <div class="mt-pers" ${cur.nivel === 'personal' ? '' : 'hidden'}><label>Palabras por minuto <input type="number" min="1" max="200" value="${pers.ppm}" data-k="ppm"></label><label>Minutos de práctica <input type="number" min="5" max="3000" value="${pers.minutos}" data-k="minutos"></label></div>
      </fieldset>`;
    };
    cont.innerHTML = `${b.sinDatos || op.sinBase ? '' : `<p class="mute mt-base">Ahora escribes a unas <b>${Math.round(b.ppm)} palabras por minuto</b>. Te propongo empezar por «Fácil»: así lo consigues seguro y vas subiendo.</p>`}
      <div class="mt-bloques">${bloque('semana')}${bloque('mes')}</div>
      <div class="acts"><button class="btn" data-mt-ok>${op.textoBoton || 'Guardar mis objetivos'}</button>${op.cancelar ? '<button class="btn alt" data-mt-no>Cancelar</button>' : ''}</div>`;
    cont.querySelectorAll('.mt-elegir').forEach(fs => {
      fs.querySelectorAll('input[type=radio]').forEach(r => r.onchange = () => { fs.querySelector('.mt-pers').hidden = r.value !== 'personal'; });
    });
    const no = cont.querySelector('[data-mt-no]'); if (no) no.onclick = () => alTerminar(false);
    cont.querySelector('[data-mt-ok]').onclick = () => {
      ['semana', 'mes'].forEach(t => {
        const fs = cont.querySelector(`.mt-elegir[data-t=${t}]`);
        const nivel = fs.querySelector('input[type=radio]:checked').value;
        const M = leer()[t];
        let ppm, minutos;
        if (nivel === 'personal') { ppm = +fs.querySelector('[data-k=ppm]').value || 20; minutos = +fs.querySelector('[data-k=minutos]').value || 30; }
        else ({ ppm, minutos } = propuesta(t, nivel, b));
        /* si no ha cambiado nada y sigue en marcha, se conserva (no se reinicia el plazo) */
        if (M && !M.logrado && U.hoy() <= M.fin && M.nivel === nivel && M.ppm === Math.round(ppm) && M.minutos === Math.round(minutos)) return;
        crear(t, nivel, ppm, minutos, ses);
      });
      MECA.refrescarCabecera && MECA.refrescarCabecera();
      alTerminar(true);
    };
  }

  MECA.metas = { TIPOS, NOMBRE_NIVEL, leer, guardar, base, opciones, propuesta, crear, progreso, comprobar, xpGanada, tarjeta, selector, barra,
    activa: t => { const M = leer()[t]; return M && U.hoy() <= M.fin ? M : null } };
})();
