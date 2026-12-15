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
    /* objetivo diario cumplido: aviso una vez al día */
    const d = diario(ses);
    if (d && d.hecho >= d.min && m.diaLogrado !== U.hoy()) {
      m.diaLogrado = U.hoy(); cambio = true;
      U.aviso(`¡Objetivo de hoy cumplido! ${d.min} min de práctica 🎉`);
    }
    if (cambio) guardar(m);
  }

  /* ---------- objetivo diario de tiempo ----------
     Por defecto sale del objetivo de la semana (minutos ÷ 7, redondeado hacia arriba).
     Ajustes: minutosDia > 0 = minutos propios; diaNo = sin objetivo diario.
     Si no hay objetivo semanal, usa el del plan con fecha (js/objetivos.js) si lo hay. */
  function diarioAuto() { const M = activa('semana'); return M ? Math.max(1, Math.ceil(M.minutos / 7)) : null; }
  function diario(ses) {
    const S = A.ajustes();
    if (S.diaNo) return null;
    let min = null, fuente = null;
    if (S.minutosDia > 0) { min = S.minutosDia; fuente = 'propio'; }
    else if (diarioAuto()) { min = diarioAuto(); fuente = 'semana'; }
    else if (MECA.objetivos && MECA.objetivos.get()) { const st = MECA.objetivos.estado(null, ses || A.sesiones()); if (st && st.minutosDia) { min = st.minutosDia; fuente = 'plan'; } }
    if (!min) return null;
    const hecho = MECA.estad.segundosDia(U.hoy(), ses || A.sesiones()) / 60;
    return { min, fuente, hecho, pct: Math.min(1, hecho / min) };
  }
  const anillo = (pct, r = 27) => { const c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" stroke="var(--b-line2)"/><circle cx="32" cy="32" r="${r}" stroke="${pct >= 1 ? 'var(--good)' : 'var(--acc)'}" stroke-linecap="round" stroke-dasharray="${(Math.min(1, pct) * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`; };
  /* Tarjeta de Inicio: lo hecho hoy frente al objetivo diario */
  function tarjetaHoy(ses) {
    const d = diario(ses);
    if (!d) return '';
    const h = Math.floor(d.hecho), falta = Math.max(0, Math.ceil(d.min - d.hecho));
    const txt = d.hecho >= d.min ? '¡Objetivo de hoy cumplido! 🎉' : h === 0 ? `Con ${d.min} min hoy vas a tu ritmo.` : `Te ${falta === 1 ? 'falta 1 minuto' : 'faltan ' + falta + ' minutos'}.`;
    const origen = d.fuente === 'semana' ? 'tu objetivo semanal ÷ 7' : d.fuente === 'plan' ? 'tu plan con fecha' : 'elegido por ti';
    return `<div class="mt-tarjeta hoy-obj${d.hecho >= d.min ? ' logrado' : ''}">
      <div class="hoy-anillo">${anillo(d.pct)}<span>${Math.round(d.pct * 100)}%</span></div>
      <div><div class="mt-cab"><b>Hoy</b><span class="mt-nivel">${h} de ${d.min} min</span></div>
      ${barra(d.pct)}<p class="mute peq-txt">${txt} <span class="hoy-origen">Objetivo diario: ${origen}. <a href="#/evolucion/objetivos">Cambiar</a></span></p></div></div>`;
  }
  /* Selector del objetivo diario (Evolución › Objetivos y Perfil y ajustes) */
  function selectorDiario(cont, alCambiar) {
    const S = A.ajustes(), au = diarioAuto();
    const modo = S.diaNo ? 'no' : S.minutosDia > 0 ? 'propio' : 'auto';
    cont.innerHTML = `<fieldset class="mt-elegir mt-diario"><legend>Objetivo diario de tiempo</legend>
      <div class="mt-ops">
        <label class="mt-op"><input type="radio" name="mt-dia" value="auto"${modo === 'auto' ? ' checked' : ''}><span><b>Automático</b><small>${au ? `${au} min al día (tu objetivo semanal ÷ 7)` : 'Sale de tu objetivo semanal ÷ 7 cuando lo tengas'}</small></span></label>
        <label class="mt-op"><input type="radio" name="mt-dia" value="propio"${modo === 'propio' ? ' checked' : ''}><span><b>Personalizado</b><small>Pon tú los minutos</small></span></label>
        <label class="mt-op"><input type="radio" name="mt-dia" value="no"${modo === 'no' ? ' checked' : ''}><span><b>Sin objetivo diario</b><small>Solo semana y mes</small></span></label>
      </div>
      <div class="mt-pers" ${modo === 'propio' ? '' : 'hidden'}><label>Minutos al día <input type="number" min="1" max="240" value="${S.minutosDia || au || 10}" data-k="dia"></label></div>
    </fieldset>`;
    const num = cont.querySelector('[data-k=dia]');
    const guardarD = () => {
      const v = cont.querySelector('input[name=mt-dia]:checked').value, S2 = A.ajustes();
      cont.querySelector('.mt-pers').hidden = v !== 'propio';
      S2.diaNo = v === 'no';
      S2.minutosDia = v === 'propio' ? Math.max(1, Math.min(240, Math.round(+num.value || 10))) : 0;
      A.guardarAjustes(S2);
      MECA.refrescarCabecera && MECA.refrescarCabecera();
      alCambiar && alCambiar();
    };
    cont.querySelectorAll('input[name=mt-dia]').forEach(r => r.onchange = guardarD);
    num.onchange = guardarD;
  }
  function activa(t) { const M = leer()[t]; return M && U.hoy() <= M.fin ? M : null; }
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
      <div class="mt-linea"><span>🚀 Llegar a <b>${M.ppm}</b> palabras por minuto</span>${barra(p.pPpm)}<small class="mute">Tu mejor velocidad en este periodo: ${p.mejor || '–'}</small></div>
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
    activa, diario, diarioAuto, tarjetaHoy, selectorDiario, anillo };
})();
