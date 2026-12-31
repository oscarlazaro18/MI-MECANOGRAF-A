/* Objetivos a corto plazo (1 semana) y a largo plazo (1 mes).
   Cada objetivo pide dos cosas fáciles de entender: llegar a una velocidad en alguna sesión
   (examen, práctica, historia…) y practicar unos minutos en total. Se elige por dificultad
   (fácil, medio, difícil) o se pone uno personalizado. Al principio se propone «fácil» para
   que sea alcanzable y apetezca volver. Al conseguirlo, el pulpo gana experiencia.
   Clave «metas»: { semana: M|null, mes: M|null, logrados: [{tipo, nivel, fin, dia}] }
   M = { tipo, nivel, inicio, fin, base: {ppm, prec}, ppm, minutos, logrado: 'AAAA-MM-DD'|null }
   Objetivos personalizados con fecha libre (p. ej. a 7 meses o a 1 año): metas.libres = [M] con
   tipo 'libre', id, nombre y ppm y/o minutos (null = no se mide). Se guardan en la misma clave
   «metas» (entran en exportar/restaurar). Para quitarlos: el bloque «objetivos con fecha libre» de
   este archivo, #mtLibres en js/vistas/evolucion.js y el bloque «Objetivos con fecha libre» de css/app.css. */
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

  const leer = () => Object.assign({ semana: null, mes: null, logrados: [], libres: [] }, A.get('metas', {}));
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
    const mejor = ses.filter(h => h.s >= 20 && h.prec >= PREC_MIN && !['leccion', 'juegos'].includes(h.seccion) && (!MECA.cuenta || MECA.cuenta.cuenta(h))).reduce((a, h) => Math.max(a, h.ppm || 0), 0);
    const minutos = ses.reduce((a, h) => a + (h.s || 0), 0) / 60;
    const pPpm = M.ppm ? Math.min(1, mejor / M.ppm) : null, pMin = M.minutos ? Math.min(1, minutos / M.minutos) : null;
    const ps = [pPpm, pMin].filter(x => x !== null);
    const hoy = U.hoy();
    const quedan = U.diasEntre(hoy, M.fin) + 1;
    return { M, mejor, minutos, pPpm, pMin, pct: ps.length ? U.media(ps) : 0, hecho: ps.length > 0 && ps.every(x => x >= 1), terminado: hoy > M.fin, quedan: Math.max(0, quedan) };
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
    (m.libres || []).forEach(M => {
      if (M.logrado) return;
      const p = progreso(M, ses);
      if (p.hecho && !p.terminado) {
        M.logrado = U.hoy(); const xp = xpLibre(M); m.logrados.push({ tipo: 'libre', nivel: 'personal', fin: M.fin, dia: M.logrado, xp }); cambio = true;
        U.aviso(`¡Objetivo «${M.nombre}» conseguido! 🎉 Tu pulpo gana ${xp} XP.`);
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
      ${barra(d.pct)}<p class="mute peq-txt">${txt} <span class="hoy-origen">Objetivo diario: ${origen}. <a href="#/objetivos">Cambiar</a></span></p></div></div>`;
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
  const xpGanada = () => leer().logrados.reduce((a, l) => a + (l.xp || (TIPOS[l.tipo] ? TIPOS[l.tipo].xp : 0)), 0);

  /* ---------- interfaz ---------- */
  const barra = (pct, clase = '') => `<span class="mt-barra ${clase}"><i style="width:${Math.round(Math.min(1, pct) * 100)}%"></i></span>`;
  function tarjeta(tipo, ses) {
    const m = leer(), M = m[tipo], T = TIPOS[tipo];
    if (!M) return `<div class="mt-tarjeta vacia"><b>${T.nombre}</b><p class="mute">Aún no lo has elegido.</p><a class="btn peq" href="#/objetivos">Elegir</a></div>`;
    const p = progreso(M, ses);
    const estado = M.logrado ? '<span class="mt-ok">¡Conseguido! 🎉</span>' : p.terminado ? '<span class="mt-fin">Se acabó el plazo</span>' : `<span class="mute">${p.quedan === 1 ? 'Último día' : 'Quedan ' + p.quedan + ' días'}</span>`;
    return `<div class="mt-tarjeta${M.logrado ? ' logrado' : ''}">
      <div class="mt-cab"><b>${T.nombre}</b><span class="mt-nivel">${NOMBRE_NIVEL[M.nivel] || ''}</span></div>
      <div class="mt-linea"><span>🚀 Llegar a <b>${M.ppm}</b> palabras por minuto</span>${barra(p.pPpm)}<small class="mute">Tu mejor velocidad en este periodo: ${p.mejor || '–'}</small></div>
      <div class="mt-linea"><span>⏱️ Practicar <b>${M.minutos} min</b></span>${barra(p.pMin)}<small class="mute">Llevas ${Math.floor(p.minutos)} min</small></div>
      <div class="mt-pie">${estado}${(M.logrado || p.terminado) ? ' <a class="btn peq" href="#/objetivos">Elegir otro</a>' : ''}</div></div>`;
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

  /* ---------- objetivos con fecha libre ---------- */
  const MAX_LIBRES = 6;
  /* XP según la duración: unos 8 XP por día, entre 80 y 1500 */
  const xpLibre = M => Math.max(80, Math.min(1500, Math.round((U.diasEntre(M.inicio, M.fin) + 1) * 8)));
  const PLAZOS = [['3 meses', 3], ['6 meses', 6], ['7 meses', 7], ['1 año', 12]];
  const enMeses = n => { const d = U.deDia(U.hoy()); d.setMonth(d.getMonth() + n); return U.dia(d); };
  const limpiar = (v, min, max) => { v = Math.round(+v); return v > 0 ? Math.max(min, Math.min(max, v)) : null; };
  /* Crea o (con id) edita. Devuelve el objetivo o un texto de error. Editar conserva el inicio. */
  function guardarLibre(d, id) {
    const m = leer(), hoy = U.hoy();
    const ppm = limpiar(d.ppm, 1, 200), minutos = limpiar(d.minutos, 5, 100000);
    if (!ppm && !minutos) return 'Pon al menos una velocidad o unos minutos de práctica.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fin || '') || d.fin <= hoy) return 'Elige una fecha límite a partir de mañana.';
    if (d.fin > U.sumarDias(hoy, 365 * 5)) return 'La fecha límite puede estar como mucho a 5 años vista.';
    const nombre = String(d.nombre || '').trim().slice(0, 60) || `Objetivo hasta el ${U.fechaLarga(d.fin)}`;
    const ant = id && m.libres.find(x => x.id === id);
    if (!ant && m.libres.filter(x => !x.logrado && x.fin >= hoy).length >= MAX_LIBRES) return `Puedes tener hasta ${MAX_LIBRES} objetivos personalizados en marcha.`;
    const M = Object.assign(ant || { tipo: 'libre', nivel: 'personal', id: 'L' + Date.now().toString(36), inicio: hoy, base: base(), logrado: null }, { nombre, fin: d.fin, ppm, minutos });
    if (ant && ant.logrado && !progreso(M).hecho) M.logrado = null;
    if (!ant) m.libres.push(M);
    guardar(m); return M;
  }
  function borrarLibre(id) { const m = leer(); m.libres = m.libres.filter(x => x.id !== id); guardar(m); }
  function tarjetaLibre(M, ses, sinAcciones) {
    const p = progreso(M, ses);
    const estado = M.logrado ? '<span class="mt-ok">¡Conseguido! 🎉</span>' : p.terminado ? '<span class="mt-fin">Se acabó el plazo</span>' : `<span class="mute">${p.quedan === 1 ? 'Último día' : 'Quedan ' + p.quedan + ' días'} · hasta el ${U.fechaLarga(M.fin)}</span>`;
    return `<div class="mt-tarjeta libre${M.logrado ? ' logrado' : ''}" data-id="${M.id}">
      <div class="mt-cab"><b>${U.esc(M.nombre)}</b><span class="mt-nivel">Personalizado</span></div>
      ${M.ppm ? `<div class="mt-linea"><span>🚀 Llegar a <b>${M.ppm}</b> palabras por minuto</span>${barra(p.pPpm)}<small class="mute">Tu mejor velocidad desde el ${U.fechaLarga(M.inicio)}: ${p.mejor || '–'}</small></div>` : ''}
      ${M.minutos ? `<div class="mt-linea"><span>⏱️ Practicar <b>${M.minutos} min</b></span>${barra(p.pMin)}<small class="mute">Llevas ${Math.floor(p.minutos)} min</small></div>` : ''}
      <div class="mt-pie">${estado} ${sinAcciones ? '<a class="btn peq alt" href="#/objetivos">Ver</a>' : `<span class="mt-acc"><button type="button" class="btn peq alt" data-lib-ed="${M.id}">Editar</button><button type="button" class="btn peq alt" data-lib-bo="${M.id}">Borrar</button></span>`}</div></div>`;
  }
  /* Panel de Evolución › Objetivos: lista, crear, editar y borrar */
  function panelLibres(cont) {
    const pintar = (editando, error, borrador) => {
      const m = leer(), ses = A.sesiones(), b = base(ses);
      const E = editando && editando !== 'nuevo' ? m.libres.find(x => x.id === editando) : null;
      const v = borrador || E || { nombre: '', ppm: Math.round(b.ppm + Math.max(5, b.ppm * .5)), minutos: 1200, fin: enMeses(6) };
      cont.innerHTML = `<h3>🗓️ Objetivos personalizados <span class="mute peq-txt">(con la fecha que tú quieras: a 7 meses, a 1 año…)</span></h3>
        ${m.libres.length ? `<div class="mt-par mt-libres">${m.libres.map(M => tarjetaLibre(M, ses)).join('')}</div>` : '<p class="mute">Además de la semana y el mes, puedes ponerte metas a largo plazo con tu propia fecha.</p>'}
        ${editando ? `<form class="mt-libre-form" novalidate><fieldset class="mt-elegir"><legend>${E ? 'Editar objetivo' : 'Nuevo objetivo personalizado'}</legend>
          <label>Nombre (opcional) <input type="text" maxlength="60" data-k="nombre" value="${U.esc(v.nombre)}" placeholder="Por ejemplo: llegar a 40 antes del verano"></label>
          <div class="mt-pers"><label>Palabras por minuto <input type="number" min="0" max="200" data-k="ppm" value="${v.ppm || ''}"></label><label>Minutos de práctica en total <input type="number" min="0" max="100000" data-k="minutos" value="${v.minutos || ''}"></label></div>
          <p class="mute peq-txt">Deja vacío lo que no quieras medir. La velocidad cuenta en sesiones de 20 s o más con al menos ${PREC_MIN} % de precisión (como en la semana y el mes).</p>
          <label>Fecha límite <input type="date" data-k="fin" min="${U.sumarDias(U.hoy(), 1)}" value="${v.fin}"></label>
          <div class="chips">${PLAZOS.map(([t, n]) => `<button type="button" class="chip" data-plazo="${n}">${t}</button>`).join('')}</div>
          ${error ? `<p class="mt-error" role="alert">${U.esc(error)}</p>` : ''}
          <div class="acts"><button type="submit" class="btn">${E ? 'Guardar cambios' : 'Crear objetivo'}</button><button type="button" class="btn alt" data-lib-no>Cancelar</button></div></fieldset></form>`
        : `<div class="acts"><button type="button" class="btn alt" data-lib-nuevo>+ Objetivo personalizado</button></div>`}`;
      const f = cont.querySelector('form');
      if (f) {
        f.querySelectorAll('[data-plazo]').forEach(c => c.onclick = () => { f.querySelector('[data-k=fin]').value = enMeses(+c.dataset.plazo); });
        f.querySelector('[data-lib-no]').onclick = () => pintar(null);
        f.onsubmit = e => {
          e.preventDefault();
          const d = {}; f.querySelectorAll('[data-k]').forEach(i => d[i.dataset.k] = i.value);
          const r = guardarLibre(d, E && E.id);
          if (typeof r === 'string') { pintar(editando, r, d); return; }
          U.aviso(E ? 'Objetivo actualizado' : 'Objetivo creado 🎯'); MECA.refrescarCabecera && MECA.refrescarCabecera(); pintar(null);
        };
      }
      const nb = cont.querySelector('[data-lib-nuevo]'); if (nb) nb.onclick = () => pintar('nuevo');
      cont.querySelectorAll('[data-lib-ed]').forEach(bt => bt.onclick = () => pintar(bt.dataset.libEd));
      cont.querySelectorAll('[data-lib-bo]').forEach(bt => U.confirmarDoble(bt, () => { borrarLibre(bt.dataset.libBo); U.aviso('Objetivo borrado'); pintar(null); }, '¿Borrar? Pulsa otra vez'));
    };
    pintar(null);
  }
  const libresActivos = () => leer().libres.filter(M => !M.logrado && U.hoy() <= M.fin);

  MECA.metas = { guardarLibre, borrarLibre, tarjetaLibre, panelLibres, libresActivos, xpLibre, enMeses, TIPOS, NOMBRE_NIVEL, leer, guardar, base, opciones, propuesta, crear, progreso, comprobar, xpGanada, tarjeta, selector, barra,
    activa, diario, diarioAuto, tarjetaHoy, selectorDiario, anillo };
})();
