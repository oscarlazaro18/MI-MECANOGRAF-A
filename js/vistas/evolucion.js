/* Evolución (resumen, uso y gráficas) y, desde el 16/12/2026, la pestaña aparte Objetivos (#/objetivos):
   objetivos de semana y mes, objetivos con fecha libre, objetivo diario, reto del día y plan con fecha. */
(function () {
  const U = MECA.util, A = MECA.alm, O = () => MECA.objetivos, G = () => MECA.graficas, E = () => MECA.estad;
  const SEM = { delante: 'Por delante', ruta: 'En ruta', detras: 'Por detrás' };
  const SECC = { practica: 'Práctica', examen: 'Examen', fallos: 'Fallos', leccion: 'Lección', intermedio: 'Intermedio', avanzado: 'Avanzado', historia: 'Historia', entreno: 'Entrenar' };

  /* ---------- formulario de meta ---------- */
  function formMeta(cont, alGuardar, previa) {
    const ses = A.sesiones(); const base = O().nivelActual(ses);
    if (!base) {
      cont.innerHTML = `<div class="alerta"><p>Para calcular tu plan necesito saber de dónde partes: haz al menos ${O().config().minSesiones} sesiones de práctica o examen (llevas ${E().medibles(ses, 20).length}). Lo más rápido es un examen de 3 minutos.</p></div><div class="acts"><a class="btn" href="#/practica/examen">Hacer un examen</a><a class="btn alt" href="#/practica">Ir a Práctica</a></div>`;
      return;
    }
    const manana = U.sumarDias(U.hoy(), 1);
    const finDef = previa?.fin || U.sumarDias(U.hoy(), 56);
    cont.innerHTML = `<p>Tu punto de partida (media de tus últimas ${base.n} sesiones): <b class="mono">${U.num(base.ppm, 0)} ppm</b> y <b class="mono">${U.num(base.prec, 1)}%</b> de precisión.</p>
      <div class="form" style="margin-top:12px">
        <div class="f"><label for="oPpm">Meta de velocidad (ppm), opcional</label><input type="number" id="oPpm" min="5" max="250" step="1" value="${previa?.ppmMeta || ''}" placeholder="p. ej. ${Math.round(base.ppm + 10)}"></div>
        <div class="f"><label for="oPrec">Meta de precisión (%), opcional</label><input type="number" id="oPrec" min="50" max="100" step="0.1" value="${previa?.precMeta || ''}" placeholder="p. ej. ${Math.min(99, Math.round(base.prec + 2))}"></div>
        <div class="f"><label for="oFin">Fecha límite</label><input type="date" id="oFin" min="${manana}" value="${finDef}"></div>
      </div>
      <div id="oAvisos"></div>
      <p class="alerta mala" id="oErr" hidden></p>
      <div class="acts"><button class="btn" id="oGuardar">${previa ? 'Guardar cambios' : 'Crear mi plan'}</button><button class="btn alt" id="oCancelar">Cancelar</button></div>`;
    const leer = () => ({ ppm: +U.$('#oPpm', cont).value || null, prec: +U.$('#oPrec', cont).value || null, fin: U.$('#oFin', cont).value });
    const revisar = () => {
      const m = leer(); const av = U.$('#oAvisos', cont);
      if (!m.fin || (!m.ppm && !m.prec) || m.fin <= U.hoy()) { av.innerHTML = ''; return; }
      const lista = O().realismo(base, m, U.hoy(), m.fin);
      const mejoras = [];
      if (m.ppm && m.ppm <= base.ppm) mejoras.push('La meta de velocidad ya está a tu nivel actual o por debajo; puedes subirla.');
      if (m.prec && m.prec <= base.prec) mejoras.push('La meta de precisión ya está a tu nivel actual o por debajo.');
      av.innerHTML = lista.map((a, i) => `<div class="alerta mala"><p><b>Meta poco realista.</b> ${U.esc(a.texto)}</p><div class="chips">${a.propuestaFecha ? `<button class="btn alt peq" data-f="${a.propuestaFecha}">Mover la fecha al ${U.fechaLarga(a.propuestaFecha)}</button>` : ''}${a.propuestaPpm ? `<button class="btn alt peq" data-pp="${a.propuestaPpm}">Bajar la meta a ${a.propuestaPpm} ppm</button>` : ''}${a.propuestaPrec ? `<button class="btn alt peq" data-pr="${a.propuestaPrec}">Ajustar la precisión a ${U.num(a.propuestaPrec, 1)}%</button>` : ''}</div><p class="note">Puedes guardarla igualmente; es tu decisión.</p></div>`).join('') +
        mejoras.map(t => `<div class="alerta"><p>${t}</p></div>`).join('') +
        (!lista.length && !mejoras.length ? '<div class="alerta buena"><p>Meta exigente pero alcanzable. ¡Adelante!</p></div>' : '');
      av.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { U.$('#oFin', cont).value = b.dataset.f; revisar(); });
      av.querySelectorAll('[data-pp]').forEach(b => b.onclick = () => { U.$('#oPpm', cont).value = b.dataset.pp; revisar(); });
      av.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { U.$('#oPrec', cont).value = b.dataset.pr; revisar(); });
    };
    cont.querySelectorAll('input').forEach(i => i.addEventListener('input', revisar));
    revisar();
    U.$('#oCancelar', cont).onclick = () => alGuardar(false);
    U.$('#oGuardar', cont).onclick = () => {
      const m = leer(), er = U.$('#oErr', cont);
      if (!m.ppm && !m.prec) { er.hidden = false; er.textContent = 'Indica una meta de velocidad, de precisión o ambas.'; return; }
      if (!m.fin || m.fin <= U.hoy()) { er.hidden = false; er.textContent = 'La fecha límite tiene que ser posterior a hoy.'; return; }
      if (m.prec && m.prec > 100) { er.hidden = false; er.textContent = 'La precisión no puede pasar del 100%.'; return; }
      O().crear({ ppm: m.ppm, prec: m.prec }, m.fin, base);
      alGuardar(true);
    };
  }

  /* ---------- panel del objetivo ---------- */
  function panelObjetivo(cont, aviso) {
    const ses = A.sesiones();
    const st = O().estado(null, ses);
    if (!st) {
      cont.innerHTML = `<h2>Objetivo</h2><p class="mute">No tienes ninguna meta. Elige una velocidad, una precisión o ambas, y una fecha límite: calcularé un plan con objetivos semanales y diarios.</p><button class="btn" id="oNueva">Ponerme un objetivo</button><div id="oForm"></div>`;
      U.$('#oNueva', cont).onclick = () => { U.$('#oNueva', cont).hidden = true; formMeta(U.$('#oForm', cont), ok => { MECA.refrescarCabecera(); panelObjetivo(cont); }); };
      return;
    }
    const o = st.o, p = st.proyeccion;
    const met = st.metricas;
    const fmt = (m, v) => m === 'ppm' ? U.num(v, 0) + ' ppm' : U.num(v, 1) + '%';
    const metas = [o.ppmMeta ? o.ppmMeta + ' ppm' : '', o.precMeta ? U.num(o.precMeta, 1) + '% de precisión' : ''].filter(Boolean).join(' y ');
    const dias = U.diasEntre(U.hoy(), o.fin);
    let proy = '';
    if (p) {
      const partes = [];
      if (o.ppmMeta && p.ppmFin !== undefined) partes.push(`al ritmo actual llegarías a unas <b>${U.num(p.ppmFin, 0)} ppm</b> el ${U.fechaCorta(o.fin)}` + (p.ppmFecha ? ` y alcanzarías tu meta de velocidad hacia el <b>${U.fechaLarga(p.ppmFecha)}</b>` : ', aunque a este ritmo la meta de velocidad no llega'));
      if (o.precMeta && p.precFin !== undefined) partes.push(`tu precisión rondaría el <b>${U.num(Math.min(100, p.precFin), 1)}%</b>` + (p.precFecha ? ` (meta hacia el ${U.fechaLarga(p.precFecha)})` : ''));
      proy = `<p><b>Proyección:</b> ${partes.join('; ')}.</p>`;
    } else proy = '<p class="mute">La proyección aparecerá cuando tengas al menos dos semanas con sesiones.</p>';
    cont.innerHTML = `<div class="vista-hd" style="margin-bottom:8px"><div><h2 style="margin:0">Objetivo: ${metas}</h2><p>Fecha límite: ${U.fechaLarga(o.fin)} (${st.terminado ? 'terminada' : dias === 0 ? 'hoy' : 'quedan ' + dias + ' días'}). Partías de ${U.num(o.base.ppm, 0)} ppm y ${U.num(o.base.prec, 1)}%.</p></div>
      ${st.semaforo ? `<span class="semaforo sem-${st.semaforo}">${SEM[st.semaforo]}</span>` : ''}</div>
      ${aviso || ''}
      ${st.terminado ? `<div class="alerta ${st.logrado ? 'buena' : ''}"><p>${st.logrado ? '¡Meta cumplida! 🎉 Puedes ponerte una nueva.' : 'La fecha límite ya ha pasado. Puedes ampliarla o ponerte una meta nueva.'}</p></div>` : ''}
      ${!st.actual ? '<p class="alerta">Haz unas sesiones de práctica o examen para ver cómo vas.</p>' : ''}
      <div class="obj-grid">
        ${met.map(m => `<div class="obj-dato"><span>${m.m === 'ppm' ? 'Velocidad' : 'Precisión'} actual</span><b>${fmt(m.m, m.act)}</b><span>Hoy tocaría ${fmt(m.m, m.esp)} · ${SEM[m.sem].toLowerCase()}</span></div>`).join('')}
        ${!st.terminado ? `<div class="obj-dato"><span>Objetivo de esta semana (hasta el ${U.fechaCorta(st.semana.hasta)})</span><b>${[o.ppmMeta ? fmt('ppm', st.semana.ppm) : '', o.precMeta ? fmt('prec', st.semana.prec) : ''].filter(Boolean).join(' · ')}</b><span>media de tus sesiones</span></div>
        <div class="obj-dato"><span>Objetivo de hoy</span><b>${st.minutosDia} min</b><span>de práctica${o.ppmMeta ? ', a unas ' + fmt('ppm', st.esperadoHoy.ppm) : ''}${o.precMeta ? ' con ' + fmt('prec', st.esperadoHoy.prec) : ''}</span></div>` : ''}
      </div>
      ${proy}
      ${o.tramos.length > 1 ? `<p class="mute" style="font-size:14px">Plan reajustado ${o.tramos.length - 1} ${o.tramos.length === 2 ? 'vez' : 'veces'}; la línea punteada es el plan original.</p>` : ''}
      <div class="grid2">${o.ppmMeta ? '<div><h3>Plan de velocidad</h3><div class="gl-ppm"></div><svg class="g" id="gObjP"></svg></div>' : ''}${o.precMeta ? '<div><h3>Plan de precisión</h3><div class="gl-prec"></div><svg class="g" id="gObjA"></svg></div>' : ''}</div>
      <div class="acts"><button class="btn alt" id="oEditar">Cambiar meta o fecha</button><button class="btn peligro" id="oBorrar">Abandonar objetivo</button></div><div id="oForm"></div>`;
    const dibujar = () => {
      if (!cont.isConnected || !cont.querySelector('svg.g')) return;
      const total = U.diasEntre(o.inicio, o.fin);
      const xFmt = v => U.fechaCorta(U.sumarDias(o.inicio, Math.round(v)));
      const reales = E().medibles(ses, 20).filter(h => h.dia >= U.sumarDias(o.inicio, -14));
      const serie = (campo, svg, ley, yFmt) => {
        const plan = [], orig = [];
        for (let d = 0; d <= total; d += Math.max(1, Math.floor(total / 60))) { const dia = U.sumarDias(o.inicio, d); plan.push({ x: d, y: O().esperado(o, dia)[campo] }); orig.push({ x: d, y: O().esperado(o, dia, true)[campo] }); }
        plan.push({ x: total, y: O().esperado(o, o.fin)[campo], t: 'Meta: ' + yFmt(O().esperado(o, o.fin)[campo]) });
        const series = [{ nombre: 'Plan', color: 'var(--serie2)', puntos: plan, sinPuntos: true }];
        if (o.tramos.length > 1) series.push({ nombre: 'Plan original', color: 'var(--mute)', puntos: orig, dash: true, sinPuntos: true });
        series.push({ nombre: 'Tus sesiones', color: 'var(--acc)', puntos: reales.map(h => ({ x: U.diasEntre(o.inicio, h.dia) + (new Date(h.t).getHours() / 24), y: h[campo], t: `${U.fechaCorta(h.t)}: ${yFmt(h[campo])}` })) });
        cont.querySelector(ley).innerHTML = G().leyenda(series);
        const ys = series.flatMap(s => s.puntos.map(p => p.y));
        G().lineas(U.$(svg, cont), { series, xFmt, yFmt, ymin: campo === 'prec' ? Math.max(0, Math.floor(Math.min(...ys) - 1)) : undefined, ymax: campo === 'prec' ? 100 : undefined, marcas: [{ x: U.diasEntre(o.inicio, U.hoy()), t: 'hoy' }].filter(m => m.x <= total) });
      };
      if (o.ppmMeta) serie('ppm', '#gObjP', '.gl-ppm', v => Math.round(v) + '');
      if (o.precMeta) serie('prec', '#gObjA', '.gl-prec', v => U.num(v, Math.abs(v % 1) > .01 ? 1 : 0) + '%');
    };
    requestAnimationFrame(dibujar);
    U.$('#oEditar', cont).onclick = () => formMeta(U.$('#oForm', cont), ok => { MECA.refrescarCabecera(); panelObjetivo(cont); }, o);
    U.confirmarDoble(U.$('#oBorrar', cont), () => { O().borrar(); MECA.refrescarCabecera(); panelObjetivo(cont); });
  }

  const PESTANAS = [['', 'Resumen'], ['uso', 'Uso'], ['graficas', 'Gráficas y datos']];
  /* Tiempo ahorrado (js/ahorro.js): subpestaña solo si existe el módulo */
  if (MECA.ahorro) PESTANAS.push(['ahorro', 'Tiempo ahorrado']);
  const DIAS_SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const SECC_USO = Object.assign({ juegos: 'Minijuegos' }, SECC);
  const horas = s => s < 60 ? Math.round(s) + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : `${Math.floor(s / 3600)} h ${U.pad(Math.round(s % 3600 / 60))} min`;

  function cabecera(main, actual) {
    return `<div class="vista-hd compacta"><div><h1>Tu evolución</h1></div></div>
      <nav class="pestanas" aria-label="Apartados de Evolución">${PESTANAS.map(([k, t]) => `<a href="#/evolucion${k ? '/' + k : ''}" class="${k === actual ? 'on' : ''}"${k === actual ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  }

  /* ---------- Resumen: lo importante, sin gráficas ---------- */
  function resumen(cont) {
    const ses = A.sesiones(), med = E().medibles(ses, 20);
    const ahora = med.length ? Math.round(U.media(med.slice(-5).map(h => h.ppm))) : null;
    const antes = med.length >= 4 ? Math.round(U.media(med.slice(0, 2).map(h => h.ppm))) : null;
    const mejor = MECA.validez.mejor(ses).ppm;
    const racha = E().racha(ses), uso = MECA.uso ? MECA.uso.total(ses) : ses.reduce((a, h) => a + h.s, 0);
    const pr = MECA.progreso ? MECA.progreso.get() : { lecciones: {}, historias: {} };
    const lecs = Object.keys(pr.lecciones || {}).length, finales = Object.values(pr.historias || {}).reduce((a, h) => a + (h.finales || []).length, 0);
    const partidas = (A.get('juegos', {}) || {}).partidas || 0, metas = MECA.metas ? MECA.metas.leer().logrados.length : 0;
    let titular = '¡Tu aventura acaba de empezar!', sub = 'Haz una lección, un minijuego o un examen y aquí verás cómo mejoras.';
    if (ahora !== null && antes !== null && ahora > antes) { titular = `Has pasado de ${antes} a ${ahora} palabras por minuto`; sub = `¡Son ${ahora - antes} más que al principio! Sigue así.`; }
    else if (ahora !== null) { titular = `Escribes a unas ${ahora} palabras por minuto`; sub = 'Cada día que practicas un poco, este número sube.'; }
    cont.innerHTML = `<div class="evo-hero">${MECA.avatar ? MECA.avatar.miPulpo({ animo: 'feliz', clase: 'bota' }) : MECA.pulpo({ animo: 'feliz' })}<div><h2>${titular}</h2><p class="mute">${sub}</p></div></div>
      <div class="logros">
        <div><span>🔥</span><b>${racha}</b><small>${racha === 1 ? 'día' : 'días'} de racha</small></div>
        <div><span>⏱️</span><b>${horas(uso)}</b><small>en la web</small></div>
        <div title="${MECA.validez.explicacion}"><span>🏆</span><b>${mejor ?? '–'}</b><small>mejor marca (1 min o más)</small></div>
        <div><span>🎯</span><b>${metas}</b><small>objetivos logrados</small></div>
        <div><span>🐙</span><b>${lecs}</b><small>lecciones</small></div>
        <div><span>🎮</span><b>${partidas}</b><small>partidas</small></div>
        ${finales ? `<div><span>📖</span><b>${finales}</b><small>finales de historias</small></div>` : ''}
      </div>
      <p class="evo-mas"><a href="#/objetivos">Ver tus objetivos →</a> <a href="#/evolucion/uso">Ver cuánto has usado la web cada día →</a> <a href="#/evolucion/graficas">Ver gráficas y datos →</a></p>`;
  }

  /* ---------- Objetivos: semana y mes, y el plan con fecha de antes (opcional) ---------- */
  function objetivos(cont, aviso, abrirPlan) {
    const ses = A.sesiones(), m = MECA.metas.leer();
    const hay = m.semana || m.mes;
    cont.innerHTML = `${MECA.pase ? MECA.pase.linea() : ''}${MECA.retos ? `<div class="obj-reto">${MECA.retos.panel()}</div>` : ''}<div class="panel"><h2>Semana y mes</h2>
      ${hay ? `<div class="mt-par">${MECA.metas.tarjeta('semana', ses)}${MECA.metas.tarjeta('mes', ses)}</div><div class="acts"><button class="btn alt" id="mtCambiar">Cambiar objetivos</button></div>` : ''}
      <div id="mtSel"></div>
      <div id="mtLibres" class="mt-libres-box"></div>
      <div id="mtDia" class="mt-dia-box"></div>
      ${m.logrados.length ? `<p class="mute peq-txt">Has conseguido ${m.logrados.length} ${m.logrados.length === 1 ? 'objetivo' : 'objetivos'} 🎉</p>` : ''}</div>
      <details class="panel plan-fecha"${MECA.objetivos.get() || abrirPlan || aviso ? ' open' : ''}><summary><b>Plan con fecha límite</b> <span class="mute">(opcional, para quien quiera afinar con curvas y semáforo)</span></summary><div id="eObj"></div></details>`;
    const abrir = () => MECA.metas.selector(U.$('#mtSel', cont), () => objetivos(cont), { cancelar: hay });
    if (!hay) abrir(); else U.$('#mtCambiar', cont).onclick = () => { U.$('#mtCambiar', cont).hidden = true; MECA.metas.selector(U.$('#mtSel', cont), () => objetivos(cont), { cancelar: true, forzar: false }); };
    if (MECA.metas.panelLibres) MECA.metas.panelLibres(U.$('#mtLibres', cont));
    MECA.metas.selectorDiario(U.$('#mtDia', cont));
    panelObjetivo(U.$('#eObj', cont), aviso);
    if (abrirPlan) { const b = U.$('#oNueva', cont); if (b) b.click(); }
  }

  /* ---------- Uso: tiempo en la web por días ---------- */
  function uso(cont) {
    const ses = A.sesiones(), dias = MECA.uso ? MECA.uso.dias(ses) : [];
    const total = dias.reduce((a, d) => a + d.s, 0), hoy = U.hoy(), lun = U.lunes(hoy);
    const sHoy = (dias.find(d => d.dia === hoy) || { s: 0 }).s;
    const sSem = dias.filter(d => d.dia >= lun).reduce((a, d) => a + d.s, 0);
    const sMes = dias.filter(d => d.dia > U.sumarDias(hoy, -30)).reduce((a, d) => a + d.s, 0);
    const desde = MECA.uso && MECA.uso.desde();
    /* agrupado por semanas (lunes) */
    const semanas = {};
    dias.forEach(d => { const k = U.lunes(d.dia); (semanas[k] = semanas[k] || []).push(d); });
    const fechaDia = d => { const f = U.deDia(d); return `${DIAS_SEM[f.getDay()]} ${f.getDate()}/${f.getMonth() + 1}`; };
    cont.innerHTML = `<div class="logros">
        <div><span>⏱️</span><b>${horas(total)}</b><small>en total</small></div>
        <div><span>☀️</span><b>${horas(sHoy)}</b><small>hoy</small></div>
        <div><span>📅</span><b>${horas(sSem)}</b><small>esta semana</small></div>
        <div><span>🗓️</span><b>${horas(sMes)}</b><small>últimos 30 días</small></div>
        <div><span>✅</span><b>${dias.length}</b><small>${dias.length === 1 ? 'día' : 'días'} de uso</small></div>
        <div><span>📊</span><b>${dias.length ? horas(total / dias.length) : '–'}</b><small>de media al día</small></div>
      </div>
      <div class="panel"><h3>Últimos 14 días <small>tiempo en la web</small></h3><svg class="g" id="gUso"></svg></div>
      <div class="panel"><h3>Día a día</h3>
        ${dias.length ? Object.keys(semanas).sort().reverse().map((k, i) => {
          const l = semanas[k], st = l.reduce((a, d) => a + d.s, 0);
          return `<details class="uso-sem"${i === 0 ? ' open' : ''}><summary><b>Semana del ${U.fechaCorta(k)}</b><span>${horas(st)} en ${l.length} ${l.length === 1 ? 'día' : 'días'}</span></summary>
            <div class="uso-dias">${l.map(d => `<div class="uso-dia"><b>${fechaDia(d.dia)}${d.dia === hoy ? ' (hoy)' : ''}</b><span class="uso-t">${horas(d.s)}${d.estimado ? '*' : ''}</span>
              <span class="uso-barra">${MECA.metas.barra(d.s / Math.max(...dias.map(x => x.s)))}</span>
              <span class="uso-det mute">${d.sesiones ? `${horas(d.escribiendo)} escribiendo · ${Object.entries(d.secciones).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${SECC_USO[k] || k} ${horas(v)}`).join(' · ')}` : 'Mirando la web'}</span></div>`).join('')}</div></details>`;
        }).join('') : '<p class="empty">Aún no hay uso registrado. ¡Ponte a escribir!</p>'}
        <p class="note">El tiempo en la web cuenta mientras la tienes abierta y la estás usando (si pasas 2 minutos sin tocar nada, deja de contar).${dias.some(d => d.estimado) ? ` *Los días anteriores al ${desde ? U.fechaCorta(desde) : 'inicio de este registro'} se calculan con el tiempo que pasaste escribiendo.` : ''}</p></div>`;
    const dibujar = () => {
      const svg = U.$('#gUso', cont); if (!svg) return;
      const mapa = Object.fromEntries(dias.map(d => [d.dia, d.s]));
      const datos = []; for (let i = 13; i >= 0; i--) { const d = U.sumarDias(hoy, -i); datos.push({ etiqueta: U.fechaCorta(d), valor: (mapa[d] || 0) / 60, t: `${fechaDia(d)}: ${horas(mapa[d] || 0)}` }); }
      G().barras(svg, { datos, padL: 58, yFmt: v => Math.round(v) + ' min', vacio: 'Sin uso en los últimos 14 días' });
    };
    requestAnimationFrame(dibujar);
  }

  /* ---------- Gráficas y datos (lo de siempre, para quien quiera el detalle) ---------- */
  /* Selector de tramo (17/12/2026): velocidad y precisión por sesión (las últimas 80, como siempre),
     Día (las sesiones de ese día, por horas), Semana (lunes a domingo, media de cada día) o
     Mes (todos los días del mes, media de cada día). Flechas ‹ › para ir a días, semanas o meses anteriores.
     Se recuerda por perfil en la clave «tramoGraficas». Para quitarlo: borra el bloque .tramo y deja tramo = 'sesion'. */
  const TRAMOS = [['sesion', 'Sesión'], ['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DSEM = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
  const SUB_TRAMO = { sesion: 'por sesión', dia: 'de cada sesión del día', semana: 'media de cada día', mes: 'media de cada día' };
  const diaDe = h => h.dia || U.dia(new Date(h.t));
  const horaTxt = v => { const m = Math.round(v * 60); return `${Math.floor(m / 60) % 24}:${U.pad(m % 60)}`; };
  /* Periodo que se ve: desp = 0 es hoy / esta semana / este mes; -1 el anterior… */
  function periodo(tr, desp) {
    const hoy = U.hoy();
    if (tr === 'dia') { const d = U.sumarDias(hoy, desp); return { desde: d, hasta: d, nombre: desp === 0 ? `Hoy, ${DIAS_SEM[U.deDia(d).getDay()]} ${U.fechaCorta(d)}` : desp === -1 ? `Ayer, ${DIAS_SEM[U.deDia(d).getDay()]} ${U.fechaCorta(d)}` : `${DIAS_SEM[U.deDia(d).getDay()]} ${U.fechaCorta(d)}` }; }
    if (tr === 'semana') { const l = U.sumarDias(U.lunes(hoy), 7 * desp), dom = U.sumarDias(l, 6); return { desde: l, hasta: dom, nombre: `${desp === 0 ? 'Esta semana' : desp === -1 ? 'La semana pasada' : 'Semana'} (${U.fechaCorta(l)} – ${U.fechaCorta(dom)})` }; }
    const f = U.deDia(hoy); f.setDate(1); f.setMonth(f.getMonth() + desp);
    const ini = U.dia(f), fin = U.dia(new Date(f.getFullYear(), f.getMonth() + 1, 0));
    return { desde: ini, hasta: fin, nombre: `${desp === 0 ? 'Este mes: ' : ''}${MESES[f.getMonth()]} de ${f.getFullYear()}` };
  }
  /* Media por día (ponderada por el tiempo de cada sesión) de las sesiones que pasan el filtro */
  function mediasPorDia(ses, desde, filtro) {
    const g = {};
    ses.filter(filtro).forEach(h => { const k = diaDe(h); const w = Math.max(1, h.s || 0); const a = g[k] = g[k] || { w: 0, ppm: 0, prec: 0, n: 0 }; a.w += w; a.ppm += h.ppm * w; a.prec += h.prec * w; a.n++; });
    return Object.entries(g).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, a]) => ({ x: U.diasEntre(desde, k), ppm: a.ppm / a.w, prec: a.prec / a.w, n: a.n, d: `${DIAS_SEM[U.deDia(k).getDay()]} ${U.fechaCorta(k)}` }));
  }

  function graficas(main) {
      const ses = A.sesiones();
    let tramo = A.get('tramoGraficas', 'sesion'); if (!TRAMOS.some(([k]) => k === tramo)) tramo = 'sesion';
    let desp = 0;
    const tot = ses.reduce((a, h) => a + h.s, 0);
    const sesM = ses.filter(MECA.cuenta.cuenta);
    const ult10 = sesM.slice(-10);
    main.innerHTML = `<p class="mute">Velocidad, precisión, constancia, filas y teclas. Pasa el ratón por las gráficas para ver los valores. Ppm = palabras por minuto (cada 5 letras bien escritas cuentan como una palabra). Precisión = pulsaciones correctas entre pulsaciones totales. ${MECA.validez.explicacion}</p>
      <div class="tiles">
        <div class="tile hi" title="${MECA.validez.explicacion}"><b>${MECA.validez.mejor(ses).ppm ?? '–'}</b><span>Mejor marca (ppm, 1 min o más)</span></div>
        <div class="tile"><b>${MECA.validez.mejorCorta(ses).ppm ?? '–'}</b><span>Mejor en prácticas cortas</span></div>
        <div class="tile"><b>${ult10.length ? Math.round(U.media(ult10.map(h => h.ppm))) : '–'}</b><span>Media últimas 10</span></div>
        <div class="tile"><b>${ult10.length ? U.num(U.media(ult10.map(h => h.prec)), 1) + '%' : '–'}</b><span>Precisión media</span></div>
        <div class="tile"><b>${U.minutos(tot)}</b><span>Tiempo practicado</span></div>
        <div class="tile"><b>${ses.length}</b><span>Sesiones</span></div>
        <div class="tile"><b>${E().racha(ses)}</b><span>Días de racha</span></div>
      </div>
      ${ses.length < 2 ? '<p class="alerta">Las gráficas se llenarán a medida que practiques. Empieza por un texto o un examen.</p>' : ''}
      <div class="tramo" role="group" aria-label="Ver las gráficas por"><span>Ver por:</span>${TRAMOS.map(([k, t]) => `<button type="button" data-tramo="${k}" aria-pressed="${k === tramo}">${t}</button>`).join('')}
        <div class="tramo-nav" hidden><button type="button" class="tn-ant" aria-label="Anterior">‹</button><b class="tn-txt"></b><button type="button" class="tn-sig" aria-label="Siguiente">›</button></div></div>
      <div class="grid2">
        <div class="panel"><h3>Velocidad en el tiempo <small class="sub-tramo" data-u="ppm"></small></h3><div id="lV"></div><svg class="g" id="gV"></svg></div>
        <div class="panel"><h3>Precisión en el tiempo <small class="sub-tramo" data-u="%"></small></h3><div id="lA"></div><svg class="g" id="gA"></svg></div>
        <div class="panel"><h3><span id="hC">Constancia</span> <small id="sC"></small></h3><svg class="g" id="gC"></svg><p class="note" id="nC"></p></div>
        <div class="panel"><h3>Textos largos frente a cortos <small id="sL"></small></h3><svg class="g" id="gL"></svg><p class="note" id="nL"></p></div>
        <div class="panel"><h3>Mejora por fila <small id="sF"></small></h3><div id="lF"></div><svg class="g" id="gF"></svg></div>
        <div class="panel"><h3>Mejora por tecla <small id="sT"></small></h3><div id="tT"></div></div>
      </div>
      <div class="panel" style="margin-top:20px"><h3>Últimas sesiones</h3><div class="tabla" id="tS"></div></div>`;

    /* El resto de gráficas (constancia, largos/cortos, filas y teclas) siguen el mismo tramo (19/12/2026).
       Sesión = las últimas sesiones; Día = ese día por horas o sesiones; Semana/Mes = cada día del periodo. */
    const dibujarOtras = (w) => {
      const tr = w.tramo, cual = tr === 'sesion' ? 'de las últimas 80 sesiones' : tr === 'dia' ? (w.desp === 0 ? 'de hoy' : w.desp === -1 ? 'de ayer' : 'de ese día') : tr === 'semana' ? (w.desp === 0 ? 'de esta semana' : 'de esa semana') : (w.desp === 0 ? 'de este mes' : 'de ese mes');
      const dentro = tr === 'sesion' ? w.ult : ses.filter(h => { const d = diaDe(h); return d >= w.per.desde && d <= w.per.hasta; });
      const dias = tr === 'semana' || tr === 'mes' ? Array.from({ length: U.diasEntre(w.per.desde, w.per.hasta) + 1 }, (_, i) => U.sumarDias(w.per.desde, i)) : [];
      const horaDe = h => { const f = new Date(h.t); return f.getHours() + f.getMinutes() / 60 + f.getSeconds() / 3600; };
      const minTxt = s => `${Math.round(s / 60)} min`;
      const setTxt = (id, t) => { const e = U.$(id, main); if (e) e.textContent = t; };

      /* constancia: minutos practicados */
      let datosC, notaC, vacioC;
      const totS = dentro.reduce((a, h) => a + h.s, 0);
      if (tr === 'sesion') {
        const u = w.ult.slice(-30);
        datosC = u.map(h => ({ etiqueta: U.fechaCorta(h.t), valor: h.s / 60, t: `${U.fechaCorta(h.t)} ${U.hora(h.t)} · ${SECC[h.seccion] || h.seccion}: ${h.s < 120 ? h.s + ' s' : minTxt(h.s)}` }));
        setTxt('#hC', 'Constancia por sesión'); setTxt('#sC', 'minutos de cada sesión (las últimas 30)');
        notaC = u.length ? `Media: ${U.num(u.reduce((a, h) => a + h.s, 0) / 60 / u.length, 1)} min por sesión.` : ''; vacioC = 'Aún no hay sesiones';
      } else if (tr === 'dia') {
        const hs = dentro.map(h => new Date(h.t).getHours());
        let h0 = hs.length ? Math.min(...hs) : 8, h1 = hs.length ? Math.max(...hs) : 13;
        while (h1 - h0 < 5) { if (h0 > 0) h0--; if (h1 - h0 < 5 && h1 < 23) h1++; }
        datosC = []; for (let hr = h0; hr <= h1; hr++) { const l = dentro.filter(h => new Date(h.t).getHours() === hr), sg = l.reduce((a, h) => a + h.s, 0); datosC.push({ etiqueta: hr + ' h', valor: sg / 60, t: `De ${hr}:00 a ${hr}:59: ${minTxt(sg)} en ${l.length} ${l.length === 1 ? 'sesión' : 'sesiones'}` }); }
        setTxt('#hC', 'Constancia del día'); setTxt('#sC', 'minutos por hora');
        notaC = dentro.length ? `${U.cap(cual.slice(3))}: ${minTxt(totS)} en ${dentro.length} ${dentro.length === 1 ? 'sesión' : 'sesiones'}.` : ''; vacioC = 'Este día no practicaste';
      } else {
        datosC = dias.map((d, i) => { const sg = dentro.filter(h => diaDe(h) === d).reduce((a, h) => a + h.s, 0); return { etiqueta: tr === 'semana' ? DSEM[i] : String(i + 1), valor: sg / 60, t: `${U.cap(DIAS_SEM[U.deDia(d).getDay()])} ${U.fechaCorta(d)}: ${minTxt(sg)}` }; });
        const nd = new Set(dentro.map(diaDe)).size;
        setTxt('#hC', tr === 'semana' ? 'Constancia de la semana' : 'Constancia del mes'); setTxt('#sC', 'minutos por día');
        notaC = dentro.length ? `${U.cap(cual.slice(3))}: ${minTxt(totS)} en ${nd} ${nd === 1 ? 'día' : 'días'}.` : ''; vacioC = tr === 'semana' ? 'No practicaste esa semana' : 'No practicaste ese mes';
      }
      G().barras(U.$('#gC', main), { datos: datosC, vacio: vacioC });
      setTxt('#nC', notaC);

      /* largos frente a cortos */
      setTxt('#sL', 'ppm medios ' + cual);
      const L = { corto: [], medio: [], largo: [] };
      E().medibles(dentro, 10).forEach(h => L[h.longitud] && L[h.longitud].push(h));
      G().barras(U.$('#gL', main), { datos: [['corto', 'Cortos'], ['medio', 'Medios'], ['largo', 'Largos']].map(([k, l], i) => ({ etiqueta: l, valor: L[k].length ? U.media(L[k].map(h => h.ppm)) : 0, color: ['var(--acc)', 'var(--serie2)', 'var(--serie3)'][i], t: L[k].length ? `${l}: ${Math.round(U.media(L[k].map(h => h.ppm)))} ppm y ${U.num(U.media(L[k].map(h => h.prec)), 1)}% en ${L[k].length} sesiones` : `${l}: sin sesiones` })), vacio: tr === 'sesion' ? 'Practica textos de distinta longitud' : 'Sin textos en este periodo' });
      setTxt('#nL', ['corto', 'medio', 'largo'].map(k => L[k].length ? `${k === 'corto' ? 'Cortos' : k === 'medio' ? 'Medios' : 'Largos'}: ${U.num(U.media(L[k].map(h => h.prec)), 1)}% de precisión` : '').filter(Boolean).join(' · '));

      /* filas: % de error de cada sesión (fl, desde el 19/12/2026) o de cada día (teclasDia) */
      const nombres = ['Fila de números', 'Fila superior', 'Fila central', 'Fila inferior'], cols = ['var(--serie4)', 'var(--serie2)', 'var(--acc)', 'var(--serie3)'];
      let ptsF, xF = w.xFmt, opF = {};
      if (tr === 'sesion' || tr === 'dia') {
        const lista = tr === 'sesion' ? w.ult.map((h, i) => ({ h, x: i })) : dentro.map(h => ({ h, x: horaDe(h) }));
        ptsF = lista.filter(({ h }) => h.fl).map(({ h, x }) => ({ x, v: E().errorFilas(h.fl, 8), d: tr === 'sesion' ? `${U.fechaCorta(h.t)} ${U.hora(h.t)}` : U.hora(h.t) }));
        setTxt('#sF', tr === 'sesion' ? '% de error por sesión' : '% de error de cada sesión del día');
      } else {
        ptsF = dias.map((d, i) => ({ x: i, v: E().errorFilas(E().filasDe(E().teclasDias([d])), 20), d: `${DIAS_SEM[U.deDia(d).getDay()]} ${U.fechaCorta(d)}` })).filter(p => p.v.some(v => v !== null));
        opF = { xRango: w.xRango, xTicks: w.xTicks };
        setTxt('#sF', '% de error de cada día');
      }
      const seriesF = [0, 1, 2, 3].map(f => ({ nombre: nombres[f], color: cols[f], puntos: ptsF.filter(p => p.v[f] !== null).map(p => ({ x: p.x, y: p.v[f], t: `${nombres[f]}, ${p.d}: ${U.num(p.v[f], 1)}%` })) })).filter(s => s.puntos.length);
      U.$('#lF', main).innerHTML = seriesF.length ? G().leyenda(seriesF) : '';
      G().lineas(U.$('#gF', main), Object.assign({ series: seriesF.length ? seriesF : [{ puntos: [] }], ymin: 0, yFmt: v => U.num(v, 0) + '%', xFmt: xF, vacio: tr === 'sesion' || tr === 'dia' ? 'Hacen falta dos sesiones con datos' : 'Hacen falta dos días con datos' }, opF));

      /* teclas: este periodo frente al anterior (o todo el historial en «Sesión») */
      let T, cab;
      if (tr === 'sesion') { T = E().mejoraTeclas(); cab = ['Antes', 'Ahora']; setTxt('#sT', '% de error: primeras semanas frente a últimas'); }
      else {
        const ahora = tr === 'dia' ? [w.per.desde] : dias;
        const antes = tr === 'dia' ? Array.from({ length: 7 }, (_, i) => U.sumarDias(w.per.desde, -7 + i)) : tr === 'semana' ? dias.map(d => U.sumarDias(d, -7)) : (() => { const p = periodo('mes', w.desp - 1); return Array.from({ length: U.diasEntre(p.desde, p.hasta) + 1 }, (_, i) => U.sumarDias(p.desde, i)); })();
        T = E().compararTeclas(E().teclasDias(antes), E().teclasDias(ahora), tr === 'dia' ? 10 : 15);
        cab = tr === 'dia' ? ['7 días antes', U.cap(cual.slice(3))] : tr === 'semana' ? ['Semana anterior', U.cap(cual.slice(3))] : ['Mes anterior', U.cap(cual.slice(3))];
        setTxt('#sT', `% de error ${cual} frente ${tr === 'dia' ? 'a los 7 días anteriores' : tr === 'semana' ? 'a la semana anterior' : 'al mes anterior'}`);
      }
      T = T.filter(x => Math.abs(x.antes - x.ahora) >= 0.5);
      U.$('#tT', main).innerHTML = T.length ? `<div class="tabla"><table><thead><tr><th>Tecla</th><th>${cab[0]}</th><th>${cab[1]}</th><th>Cambio</th></tr></thead><tbody>${T.slice(0, 6).concat(T.length > 9 ? T.slice(-3) : []).map(x => `<tr><td class="n"><b>${U.esc(x.c)}</b></td><td class="n">${U.num(x.antes, 1)}%</td><td class="n">${U.num(x.ahora, 1)}%</td><td class="n" style="color:${x.ahora <= x.antes ? 'var(--good)' : 'var(--bad)'}">${x.ahora <= x.antes ? '▼' : '▲'} ${U.num(Math.abs(x.antes - x.ahora), 1)}</td></tr>`).join('')}</tbody></table></div>`
        : `<div class="empty">${tr === 'sesion' ? 'Cuando lleves al menos dos semanas practicando, verás aquí qué teclas han mejorado.' : `Aún no hay bastantes pulsaciones ${cual} y del periodo anterior para comparar teclas (se guardan por día desde el 19/12/2026).`}</div>`;
    };

    /* velocidad y precisión según el tramo elegido */
    const dibujarTramo = () => {
      if (!U.$('#gV', main)) return;
      main.querySelectorAll('.sub-tramo').forEach(e => e.textContent = (e.dataset.u === '%' ? '% ' : 'ppm ') + SUB_TRAMO[tramo]);
      let sPr, sEx, xFmt, vacio, xRango = null, xTicks = null;
      if (tramo === 'sesion') {
        U.$('.tramo-nav', main).hidden = true;
        const ult = sesM.slice(-80);
        const idx = (l) => l.map((h, i) => ({ h, i }));
        xFmt = v => { const h = ult[Math.round(v)]; return h ? U.fechaCorta(h.t) : ''; };
        const mk = l => l.map(({ h, i }) => ({ x: i, ppm: h.ppm, prec: h.prec, d: `${U.fechaCorta(h.t)} · ${SECC[h.seccion] || h.seccion}` }));
        sPr = mk(idx(ult).filter(({ h }) => h.seccion !== 'examen')); sEx = mk(idx(ult).filter(({ h }) => h.seccion === 'examen'));
        vacio = 'Tu gráfica aparecerá tras dos sesiones';
      } else {
        const per = periodo(tramo, desp), dentro = sesM.filter(h => { const d = diaDe(h); return d >= per.desde && d <= per.hasta; });
        const nav = U.$('.tramo-nav', main); nav.hidden = false; U.$('.tn-txt', nav).textContent = per.nombre; U.$('.tn-sig', nav).disabled = desp >= 0;
        if (tramo === 'dia') {
          const mk = l => l.map(h => { const f = new Date(h.t); return { x: f.getHours() + f.getMinutes() / 60 + f.getSeconds() / 3600, ppm: h.ppm, prec: h.prec, d: `${horaTxt(f.getHours() + f.getMinutes() / 60)} · ${SECC[h.seccion] || h.seccion}` }; });
          sPr = mk(dentro.filter(h => h.seccion !== 'examen')); sEx = mk(dentro.filter(h => h.seccion === 'examen'));
          xFmt = horaTxt;
          vacio = !dentro.length ? (desp === 0 ? 'Hoy aún no has practicado. Pulsa ‹ para ver otros días' : 'Este día no practicaste') : `Solo hiciste una sesión este día: ${dentro[0].ppm} ppm y ${U.num(dentro[0].prec, 1)}%`;
        } else {
          sPr = mediasPorDia(dentro, per.desde, h => h.seccion !== 'examen'); sEx = mediasPorDia(dentro, per.desde, h => h.seccion === 'examen');
          const ndias = U.diasEntre(per.desde, per.hasta);
          xRango = [0, ndias];
          xTicks = tramo === 'semana' ? DSEM.map((t, i) => ({ x: i, t })) : [0, 4, 9, 14, 19, 24, ndias].filter((v, i, l) => v <= ndias && (i === l.length - 1 || ndias - v >= 3)).map(v => ({ x: v, t: String(v + 1) }));
          xFmt = v => U.fechaCorta(U.sumarDias(per.desde, Math.round(v)));
          vacio = !dentro.length ? `No practicaste ${tramo === 'semana' ? 'esa semana' : 'ese mes'}` : `Solo practicaste un día: ${Math.round(U.media(dentro.map(h => h.ppm)))} ppm. La línea aparecerá con dos días`;
        }
      }
      const pts = (l, campo, f) => l.map(p => ({ x: p.x, y: p[campo], t: `${p.d}: ${f(p[campo])}${p.n ? ` (media de ${p.n} ${p.n === 1 ? 'sesión' : 'sesiones'})` : ''}` }));
      const fV = v => Math.round(v) + ' ppm', fA = v => U.num(v, 1) + '%';
      const seriesV = [{ nombre: 'Práctica y aprendizaje', color: 'var(--acc)', puntos: pts(sPr, 'ppm', fV) }, { nombre: 'Examen', color: 'var(--serie2)', puntos: pts(sEx, 'ppm', fV) }].filter(s => s.puntos.length);
      U.$('#lV', main).innerHTML = seriesV.length > 1 ? G().leyenda(seriesV) : '';
      G().lineas(U.$('#gV', main), { series: seriesV.length ? seriesV : [{ puntos: [] }], xFmt, vacio, xRango, xTicks });
      const seriesA = [{ nombre: 'Práctica y aprendizaje', color: 'var(--acc)', puntos: pts(sPr, 'prec', fA) }, { nombre: 'Examen', color: 'var(--serie2)', puntos: pts(sEx, 'prec', fA) }].filter(s => s.puntos.length);
      U.$('#lA', main).innerHTML = seriesA.length > 1 ? G().leyenda(seriesA) : '';
      G().lineas(U.$('#gA', main), { series: seriesA.length ? seriesA : [{ puntos: [] }], xFmt, ymax: 100, yFmt: v => Math.round(v) + '%', vacio, xRango, xTicks });
      dibujarOtras(tramo === 'sesion' ? { tramo, desp, ult: ses.slice(-80), xFmt } : { tramo, desp, per: periodo(tramo, desp), xFmt, xRango, xTicks });
    };
    main.querySelectorAll('[data-tramo]').forEach(b => b.onclick = () => {
      tramo = b.dataset.tramo; desp = 0; A.set('tramoGraficas', tramo);
      main.querySelectorAll('[data-tramo]').forEach(x => x.setAttribute('aria-pressed', x === b));
      dibujarTramo();
    });
    U.$('.tn-ant', main).onclick = () => { desp--; dibujarTramo(); };
    U.$('.tn-sig', main).onclick = () => { if (desp < 0) { desp++; dibujarTramo(); } };

    const dibujar = () => {
      if (!U.$('#gV', main)) return;
      dibujarTramo();

      /* tabla de sesiones */
      const filas = ses.slice(-25).reverse();
      U.$('#tS', main).innerHTML = filas.length ? `<table><thead><tr><th>Fecha</th><th>Sección</th><th>Qué</th><th>Ppm</th><th>Precisión</th><th>Tiempo</th></tr></thead><tbody>${filas.map(h => `<tr><td>${U.fechaCorta(h.t)} ${U.hora(h.t)}</td><td>${SECC[h.seccion] || U.esc(h.seccion)}</td><td>${U.esc(h.titulo || h.modo || '')}</td><td class="n">${h.ppm}</td><td class="n">${U.num(h.prec, 1)}%</td><td class="n">${h.s < 120 ? h.s + ' s' : U.minutos(h.s)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Sin sesiones todavía.</div>';
    };
    /* «Leer más»: carpeta desplegable «Más estadísticas», cerrada, justo ENCIMA de «Últimas sesiones» (js/vistas/estad-mas.js).
       Para volver a dejarla al final: cambia (main, null, panel) por (main, panel). */
    const mas = MECA.estadMas ? MECA.estadMas.montar(main, null, main.querySelector('#tS').closest('.panel')) : null;
    requestAnimationFrame(dibujar);
    let t; const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { dibujar(); mas && mas.redibujar(); }, 150); });
    ro.observe(U.$('#gV', main));
    return () => ro.disconnect();
  }

  /* Aviso de plan reajustado (se calcula una vez al entrar en Evolución u Objetivos) */
  let avisoPend = '';
  function avisoReajuste() {
    if (avisoPend) { const a = avisoPend; avisoPend = ''; return a; }
    const r = O().revisarReajuste(null, A.sesiones());
    return r ? `<div class="alerta"><p><b>He reajustado tu plan con fecha.</b> Llevabas una semana por detrás, así que la curva sale ahora desde tu nivel actual hasta la meta con el tiempo que queda.</p>${r.avisos.map(a => `<p>${U.esc(a.texto)} Puedes cambiar la meta o la fecha si lo prefieres.</p>`).join('')}</div>` : '';
  }

  MECA.vistas.evolucion = {
    titulo: 'Evolución',
    render(main, params) {
      let k = params[0] || '';
      /* los objetivos tienen pestaña propia: los enlaces antiguos (#/evolucion/objetivos y /objetivo) van allí */
      if (k === 'objetivos' || k === 'objetivo') { location.replace('#/objetivos' + (k === 'objetivo' ? '/plan' : '')); return; }
      if (!PESTANAS.some(([x]) => x === k)) k = '';
      avisoPend = avisoReajuste();
      if (avisoPend) { location.replace('#/objetivos'); return; }
      main.innerHTML = `<section class="band"><div class="wrap">${cabecera(main, k)}<div id="evoCont"></div></div></section>`;
      const c = U.$('#evoCont', main);
      if (k === 'uso') uso(c);
      else if (k === 'ahorro') MECA.ahorro.calculadora(c);
      else if (k === 'graficas') return graficas(c);
      else resumen(c);
    }
  };

  MECA.vistas.objetivos = {
    titulo: 'Objetivos',
    render(main, params) {
      const abrirPlan = params[0] === 'plan';
      main.innerHTML = `<section class="band"><div class="wrap"><div class="vista-hd compacta"><div><h1>Tus objetivos</h1><p>Elige qué quieres conseguir esta semana y este mes: al lograrlo, tu pulpo gana experiencia.</p></div></div><div id="objCont"></div></div></section>`;
      objetivos(U.$('#objCont', main), avisoReajuste(), abrirPlan);
    }
  };
})();
