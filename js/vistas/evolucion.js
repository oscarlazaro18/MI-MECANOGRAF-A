/* Evolución: gráficas de progreso y objetivos (meta con fecha, plan, semáforo y proyección). */
(function () {
  const U = MECA.util, A = MECA.alm, O = () => MECA.objetivos, G = () => MECA.graficas, E = () => MECA.estad;
  const SEM = { delante: 'Por delante', ruta: 'En ruta', detras: 'Por detrás' };
  const SECC = { practica: 'Práctica', examen: 'Examen', fallos: 'Fallos', leccion: 'Lección', intermedio: 'Intermedio', avanzado: 'Avanzado', historia: 'Historia' };

  /* ---------- formulario de meta ---------- */
  function formMeta(cont, alGuardar, previa) {
    const ses = A.sesiones(); const base = O().nivelActual(ses);
    if (!base) {
      cont.innerHTML = `<div class="alerta"><p>Para calcular tu plan necesito saber de dónde partes: haz al menos ${O().config().minSesiones} sesiones de práctica o examen (llevas ${E().medibles(ses, 20).length}). Lo más rápido es un examen de 3 minutos.</p></div><div class="acts"><a class="btn" href="#/examen">Hacer un examen</a><a class="btn alt" href="#/practica">Ir a Práctica</a></div>`;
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

  MECA.vistas.evolucion = {
    titulo: 'Evolución',
    render(main, params) {
      const ses = A.sesiones();
      let aviso = '';
      const r = O().revisarReajuste(null, ses);
      if (r) aviso = `<div class="alerta"><p><b>He reajustado tu plan.</b> Llevabas una semana por detrás, así que la curva sale ahora desde tu nivel actual hasta la meta con el tiempo que queda.</p>${r.avisos.map(a => `<p>${U.esc(a.texto)} Puedes cambiar la meta o la fecha si lo prefieres.</p>`).join('')}</div>`;
      const tot = ses.reduce((a, h) => a + h.s, 0);
      const ult10 = ses.slice(-10);
      const med = E().medibles(ses, 1);
      main.innerHTML = `<section class="band"><div class="wrap">
        <div class="vista-hd"><div><h1>Evolución</h1><p>Cómo avanzas: velocidad, precisión, constancia, filas y teclas. Pasa el ratón por las gráficas para ver los valores.</p></div></div>
        <div class="panel" id="eObj"></div>
        <div class="tiles">
          <div class="tile hi"><b>${med.length ? Math.max(...med.map(h => h.ppm)) : '–'}</b><span>Mejor marca (ppm)</span></div>
          <div class="tile"><b>${ult10.length ? Math.round(U.media(ult10.map(h => h.ppm))) : '–'}</b><span>Media últimas 10</span></div>
          <div class="tile"><b>${ult10.length ? U.num(U.media(ult10.map(h => h.prec)), 1) + '%' : '–'}</b><span>Precisión media</span></div>
          <div class="tile"><b>${U.minutos(tot)}</b><span>Tiempo practicado</span></div>
          <div class="tile"><b>${ses.length}</b><span>Sesiones</span></div>
          <div class="tile"><b>${E().racha(ses)}</b><span>Días de racha</span></div>
        </div>
        ${ses.length < 2 ? '<p class="alerta">Las gráficas se llenarán a medida que practiques. Empieza por un texto o un examen.</p>' : ''}
        <div class="grid2">
          <div class="panel"><h3>Velocidad en el tiempo <small>ppm por sesión</small></h3><div id="lV"></div><svg class="g" id="gV"></svg></div>
          <div class="panel"><h3>Precisión en el tiempo <small>% por sesión</small></h3><div id="lA"></div><svg class="g" id="gA"></svg></div>
          <div class="panel"><h3>Constancia por semana <small>minutos practicados</small></h3><svg class="g" id="gC"></svg><p class="note" id="nC"></p></div>
          <div class="panel"><h3>Textos largos frente a cortos <small>ppm medios</small></h3><svg class="g" id="gL"></svg><p class="note" id="nL"></p></div>
          <div class="panel"><h3>Mejora por fila <small>% de error por semana</small></h3><div id="lF"></div><svg class="g" id="gF"></svg></div>
          <div class="panel"><h3>Mejora por tecla <small>% de error: primeras semanas frente a últimas</small></h3><div id="tT"></div></div>
        </div>
        <div class="panel" style="margin-top:20px"><h3>Últimas sesiones</h3><div class="tabla" id="tS"></div></div>
      </div></section>`;
      panelObjetivo(U.$('#eObj', main), aviso);
      if (params[0] === 'objetivo') { const b = U.$('#oNueva', main); U.$('#eObj', main).scrollIntoView(); if (b) b.click(); }

      const dibujar = () => {
        if (!U.$('#gV', main)) return;
        const ult = ses.slice(-80);
        const idx = (l) => l.map((h, i) => ({ h, i }));
        const xFmt = v => { const h = ult[Math.round(v)]; return h ? U.fechaCorta(h.t) : ''; };
        const sPr = idx(ult).filter(({ h }) => h.seccion !== 'examen'), sEx = idx(ult).filter(({ h }) => h.seccion === 'examen');
        const mk = (l, campo, f) => l.map(({ h, i }) => ({ x: i, y: h[campo], t: `${U.fechaCorta(h.t)} · ${SECC[h.seccion] || h.seccion}: ${f(h[campo])}` }));
        const seriesV = [{ nombre: 'Práctica y aprendizaje', color: 'var(--acc)', puntos: mk(sPr, 'ppm', v => v + ' ppm') }, { nombre: 'Examen', color: 'var(--serie2)', puntos: mk(sEx, 'ppm', v => v + ' ppm') }].filter(s => s.puntos.length);
        U.$('#lV', main).innerHTML = seriesV.length > 1 ? G().leyenda(seriesV) : '';
        G().lineas(U.$('#gV', main), { series: seriesV.length ? seriesV : [{ puntos: [] }], xFmt, vacio: 'Tu gráfica aparecerá tras dos sesiones' });
        const seriesA = [{ nombre: 'Práctica y aprendizaje', color: 'var(--acc)', puntos: mk(sPr, 'prec', v => U.num(v, 1) + '%') }, { nombre: 'Examen', color: 'var(--serie2)', puntos: mk(sEx, 'prec', v => U.num(v, 1) + '%') }].filter(s => s.puntos.length);
        U.$('#lA', main).innerHTML = seriesA.length > 1 ? G().leyenda(seriesA) : '';
        G().lineas(U.$('#gA', main), { series: seriesA.length ? seriesA : [{ puntos: [] }], xFmt, ymax: 100, yFmt: v => Math.round(v) + '%', vacio: 'Tu gráfica aparecerá tras dos sesiones' });

        /* constancia: últimas 12 semanas, incluidas las vacías */
        const sem = E().porSemana(ses); const mapa = Object.fromEntries(sem.map(w => [w.semana, w]));
        const lun = U.lunes(U.hoy()); const datosC = [];
        for (let i = 11; i >= 0; i--) { const k = U.sumarDias(lun, -7 * i); const w = mapa[k]; datosC.push({ etiqueta: U.fechaCorta(k), valor: w ? w.min : 0, t: `Semana del ${U.fechaCorta(k)}: ${w ? Math.round(w.min) : 0} min en ${w ? w.dias : 0} días` }); }
        G().barras(U.$('#gC', main), { datos: datosC, vacio: 'Aún no hay semanas con práctica' });
        const estaSem = mapa[lun]; U.$('#nC', main).textContent = estaSem ? `Esta semana: ${Math.round(estaSem.min)} min en ${estaSem.dias} ${estaSem.dias === 1 ? 'día' : 'días'}.` : 'Esta semana aún no has practicado.';

        /* largos frente a cortos */
        const L = { corto: [], medio: [], largo: [] };
        E().medibles(ses, 10).forEach(h => L[h.longitud] && L[h.longitud].push(h));
        G().barras(U.$('#gL', main), { datos: [['corto', 'Cortos'], ['medio', 'Medios'], ['largo', 'Largos']].map(([k, l], i) => ({ etiqueta: l, valor: L[k].length ? U.media(L[k].map(h => h.ppm)) : 0, color: ['var(--acc)', 'var(--serie2)', 'var(--serie3)'][i], t: L[k].length ? `${l}: ${Math.round(U.media(L[k].map(h => h.ppm)))} ppm y ${U.num(U.media(L[k].map(h => h.prec)), 1)}% en ${L[k].length} sesiones` : `${l}: sin sesiones` })), vacio: 'Practica textos de distinta longitud para comparar' });
        U.$('#nL', main).textContent = ['corto', 'medio', 'largo'].map(k => L[k].length ? `${k === 'corto' ? 'Cortos' : k === 'medio' ? 'Medios' : 'Largos'}: ${U.num(U.media(L[k].map(h => h.prec)), 1)}% de precisión` : '').filter(Boolean).join(' · ');

        /* filas */
        const F = E().filasPorSemana();
        const nombres = ['Fila de números', 'Fila superior', 'Fila central', 'Fila inferior'], cols = ['var(--serie4)', 'var(--serie2)', 'var(--acc)', 'var(--serie3)'];
        const seriesF = [0, 1, 2, 3].map(f => ({ nombre: nombres[f], color: cols[f], puntos: F.map((w, i) => ({ x: i, y: w.filas[f], t: `${nombres[f]}, semana del ${U.fechaCorta(w.semana)}: ${w.filas[f] === null ? '-' : U.num(w.filas[f], 1) + '%'}` })) })).filter(s => s.puntos.some(p => p.y !== null));
        U.$('#lF', main).innerHTML = seriesF.length ? G().leyenda(seriesF) : '';
        G().lineas(U.$('#gF', main), { series: seriesF.length ? seriesF : [{ puntos: [] }], ymin: 0, yFmt: v => U.num(v, 0) + '%', xFmt: v => F[Math.round(v)] ? U.fechaCorta(F[Math.round(v)].semana) : '', vacio: 'Necesitas al menos dos semanas de práctica' });

        /* teclas */
        const T = E().mejoraTeclas().filter(x => Math.abs(x.antes - x.ahora) >= 0.5);
        U.$('#tT', main).innerHTML = T.length ? `<div class="tabla"><table><thead><tr><th>Tecla</th><th>Antes</th><th>Ahora</th><th>Cambio</th></tr></thead><tbody>${T.slice(0, 6).concat(T.length > 9 ? T.slice(-3) : []).map(x => `<tr><td class="n"><b>${U.esc(x.c)}</b></td><td class="n">${U.num(x.antes, 1)}%</td><td class="n">${U.num(x.ahora, 1)}%</td><td class="n" style="color:${x.ahora <= x.antes ? 'var(--good)' : 'var(--bad)'}">${x.ahora <= x.antes ? '▼' : '▲'} ${U.num(Math.abs(x.antes - x.ahora), 1)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Cuando lleves al menos dos semanas practicando, verás aquí qué teclas han mejorado.</div>';

        /* tabla de sesiones */
        const filas = ses.slice(-25).reverse();
        U.$('#tS', main).innerHTML = filas.length ? `<table><thead><tr><th>Fecha</th><th>Sección</th><th>Qué</th><th>Ppm</th><th>Precisión</th><th>Tiempo</th></tr></thead><tbody>${filas.map(h => `<tr><td>${U.fechaCorta(h.t)} ${U.hora(h.t)}</td><td>${SECC[h.seccion] || U.esc(h.seccion)}</td><td>${U.esc(h.titulo || h.modo || '')}</td><td class="n">${h.ppm}</td><td class="n">${U.num(h.prec, 1)}%</td><td class="n">${h.s < 120 ? h.s + ' s' : U.minutos(h.s)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Sin sesiones todavía.</div>';
      };
      requestAnimationFrame(dibujar);
      let t; const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(dibujar, 150); });
      ro.observe(U.$('#gV', main));
      return () => ro.disconnect();
    }
  };
})();
