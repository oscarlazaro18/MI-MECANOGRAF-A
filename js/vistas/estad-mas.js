/* Evolución › Gráficas y datos › «Más estadísticas» (carpeta desplegable al final de la página,
   como un «Leer más», siempre cerrada al entrar):
   racha máxima y calendario de días practicados, récords por tema, teclas más lentas y dedos que
   más fallan (con su evolución semana a semana), esta semana frente a la anterior, récords de los
   minijuegos, y hábitos (tiempo medio por sesión y mejor hora del día).
   Todo se calcula con datos que ya se guardaban, salvo el tiempo por tecla (clave «lentitud»,
   js/estadisticas.js), que se mide desde que existe esta función.
   Para quitarla: borra este archivo, su línea en js/datos.js y la llamada en js/vistas/evolucion.js. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos, E = () => MECA.estad, G = () => MECA.graficas;
  const DIAS_CORTOS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const horas = s => s < 60 ? Math.round(s) + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : `${Math.floor(s / 3600)} h ${U.pad(Math.round(s % 3600 / 60))} min`;

  /* ---------- cálculos ---------- */
  function rachaMaxima(ses) {
    const dias = [...new Set(ses.map(h => h.dia))].sort();
    let max = 0, cur = 0, prev = null, ini = null, mejorIni = null, mejorFin = null;
    dias.forEach(d => {
      if (prev && U.diasEntre(prev, d) === 1) cur++; else { cur = 1; ini = d; }
      if (cur > max) { max = cur; mejorIni = ini; mejorFin = d; }
      prev = d;
    });
    return { max, desde: mejorIni, hasta: mejorFin, dias: dias.length };
  }

  function temaDe(h, mapaTextos) {
    if (h.tema) return h.tema;
    if (h.textoId && mapaTextos[h.textoId]) return mapaTextos[h.textoId];
    if (h.textos && h.textos.length && mapaTextos[h.textos[0]]) return mapaTextos[h.textos[0]];
    if (h.seccion === 'historia' && D.historias[h.modo]) return (D.historias[h.modo].temas || [])[0];
    return null;
  }
  function porTema(ses) {
    const mapa = {}; Object.values(D.textos).flat().forEach(t => { mapa[t.id] = t.tema; });
    const R = {};
    ses.filter(h => h.s >= 20 && !['juegos', 'leccion'].includes(h.seccion)).forEach(h => {
      const t = temaDe(h, mapa); if (!t) return;
      const r = R[t] || (R[t] = { tema: t, ppm: 0, prec: 0, n: 0, dia: null });
      if (h.ppm > r.ppm) { r.ppm = h.ppm; r.dia = h.dia; }
      if (h.prec > r.prec) r.prec = h.prec;
      r.n++;
    });
    return Object.values(R).sort((a, b) => b.ppm - a.ppm);
  }

  /* Por semana (lunes): % de error por dedo con los datos de «semanas» */
  function dedosPorSemana() {
    const W = A.get('semanas', {}), sems = Object.keys(W).sort();
    return sems.map(sem => {
      const f = Array.from({ length: 9 }, () => [0, 0]);
      Object.entries(W[sem].teclas || {}).forEach(([c, [h, m]]) => { const i = MECA.tecla.info(c); if (i && i.dedo !== undefined && f[i.dedo]) { f[i.dedo][0] += h; f[i.dedo][1] += m; } });
      return { sem, f };
    });
  }
  function dedos() {
    const S = dedosPorSemana();
    const total = Array.from({ length: 9 }, () => [0, 0]);
    S.forEach(w => w.f.forEach(([h, m], i) => { total[i][0] += h; total[i][1] += m; }));
    const tasa = ([h, m]) => h + m >= 20 ? m / (h + m) * 100 : null;
    return total.map((v, i) => ({
      i, nombre: MECA.tecla.DEDOS[i], color: MECA.tecla.COLOR_DEDO[i], total: tasa(v), n: v[0] + v[1],
      serie: S.slice(-8).map(w => ({ sem: w.sem, v: tasa(w.f[i]) }))
    })).filter(d => d.total !== null).sort((a, b) => b.total - a.total);
  }
  function lentas() {
    const L = Object.assign({ total: {}, semanas: {} }, A.get('lentitud', {}));
    const sems = Object.keys(L.semanas).sort().slice(-8);
    const media = v => v && v[1] >= 5 ? v[0] / v[1] : null;
    return Object.entries(L.total).filter(([c, v]) => v[1] >= 15 && c.trim())
      .map(([c, v]) => ({ c, ms: v[0] / v[1], n: v[1], serie: sems.map(s => ({ sem: s, v: media(L.semanas[s][c]) })) }))
      .sort((a, b) => b.ms - a.ms);
  }

  function semanas(ses) {
    const lun = U.lunes(U.hoy()), lunAnt = U.sumarDias(lun, -7);
    const resumen = l => {
      const med = l.filter(h => h.s >= 20 && h.seccion !== 'juegos' && MECA.cuenta.cuenta(h));
      return {
        min: l.reduce((a, h) => a + h.s, 0) / 60, dias: new Set(l.map(h => h.dia)).size, n: l.length,
        ppm: med.length ? U.media(med.map(h => h.ppm)) : null, prec: med.length ? U.media(med.map(h => h.prec)) : null,
        mejor: MECA.validez.mejor(l).ppm
      };
    };
    return { esta: resumen(ses.filter(h => h.dia >= lun)), ant: resumen(ses.filter(h => h.dia >= lunAnt && h.dia < lun)) };
  }

  function habitos(ses) {
    const hace30 = U.sumarDias(U.hoy(), -30);
    const medio = ses.length ? U.media(ses.map(h => h.s)) : 0;
    const ult = ses.filter(h => h.dia > hace30);
    const H = {};
    ses.filter(h => h.s >= 20 && h.seccion !== 'juegos' && h.t && MECA.cuenta.cuenta(h)).forEach(h => { const k = new Date(h.t).getHours(); const x = H[k] || (H[k] = { ppm: [], prec: [], s: 0 }); x.ppm.push(h.ppm); x.prec.push(h.prec); x.s += h.s; });
    const lista = Object.entries(H).map(([k, x]) => ({ h: +k, ppm: U.media(x.ppm), prec: U.media(x.prec), n: x.ppm.length, s: x.s }));
    const validas = lista.filter(x => x.n >= 3);
    const mejor = (validas.length ? validas : lista).sort((a, b) => b.ppm - a.ppm)[0] || null;
    const masUsada = lista.slice().sort((a, b) => b.n - a.n)[0] || null;
    return { medio, medio30: ult.length ? U.media(ult.map(h => h.s)) : 0, porDia: ses.length ? ses.length / new Set(ses.map(h => h.dia)).size : 0, horas: lista.sort((a, b) => a.h - b.h), mejor, masUsada, pocas: !validas.length };
  }

  /* ---------- piezas de interfaz ---------- */
  function mini(serie, color, invertir) {
    const pts = serie.map((p, i) => ({ x: i, y: p.v })).filter(p => p.y !== null);
    if (pts.length < 2) return '<span class="mute peq-txt">–</span>';
    const W = 90, H = 26, ys = pts.map(p => p.y), mn = Math.min(...ys), mx = Math.max(...ys), r = mx - mn || 1;
    const n = Math.max(1, serie.length - 1);
    const d = pts.map(p => `${(p.x / n * (W - 4) + 2).toFixed(1)},${(H - 3 - (p.y - mn) / r * (H - 6)).toFixed(1)}`).join(' ');
    const ult = pts[pts.length - 1].y, pri = pts[0].y, mejora = invertir ? ult < pri : ult > pri;
    return `<svg class="mini-sp" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-label="Evolución semanal: ${mejora ? 'mejora' : 'empeora'}"><polyline points="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/></svg><span class="tend ${mejora ? 'bien' : 'mal'}">${mejora ? '▼ mejor' : '▲ peor'}</span>`;
  }
  const cambio = (a, b, dec = 0, sufijo = '', menosEsMejor = false) => {
    if (a === null || b === null) return '<span class="mute">–</span>';
    const d = b - a; if (Math.abs(d) < Math.pow(10, -dec) / 2) return '<span class="mute">=</span>';
    const bien = menosEsMejor ? d < 0 : d > 0;
    return `<span class="tend ${bien ? 'bien' : 'mal'}">${d > 0 ? '▲ +' : '▼ '}${U.num(d, dec)}${sufijo}</span>`;
  };
  const fmt = (v, dec = 0, suf = '') => v === null || v === undefined ? '–' : U.num(v, dec) + suf;

  function calendario(ses) {
    const seg = {}; ses.forEach(h => { seg[h.dia] = (seg[h.dia] || 0) + h.s; });
    const SEMANAS = 20, hoy = U.hoy(), lunHoy = U.lunes(hoy), ini = U.sumarDias(lunHoy, -7 * (SEMANAS - 1));
    const nivel = s => !s ? 0 : s < 300 ? 1 : s < 900 ? 2 : s < 1800 ? 3 : 4;
    let cols = '', meses = '';
    let mesPrev = null;
    for (let w = 0; w < SEMANAS; w++) {
      const lun = U.sumarDias(ini, 7 * w), m = U.deDia(lun).getMonth();
      meses += `<span>${m !== mesPrev ? U.deDia(lun).toLocaleDateString('es-ES', { month: 'short' }).replace('.', '') : ''}</span>`; mesPrev = m;
      let c = '';
      for (let d = 0; d < 7; d++) {
        const dia = U.sumarDias(lun, d);
        if (dia > hoy) { c += '<i class="fut"></i>'; continue; }
        const s = seg[dia] || 0;
        c += `<i class="n${nivel(s)}${dia === hoy ? ' hoy' : ''}" title="${U.fechaLarga(dia)}: ${s ? horas(s) : 'sin práctica'}"></i>`;
      }
      cols += `<div class="cal-col">${c}</div>`;
    }
    return `<div class="cal" role="img" aria-label="Calendario de las últimas ${SEMANAS} semanas: cada cuadro es un día, más oscuro cuanto más practicaste">
      <div class="cal-dias">${DIAS_CORTOS.map((d, i) => `<span>${i % 2 ? '' : d}</span>`).join('')}</div>
      <div><div class="cal-meses">${meses}</div><div class="cal-rejilla">${cols}</div></div></div>
      <div class="cal-ley mute peq-txt">Menos <i class="n0"></i><i class="n1"></i><i class="n2"></i><i class="n3"></i><i class="n4"></i> Más <span>(&lt;5, 5-15, 15-30 y +30 min)</span></div>`;
  }

  function html() {
    const ses = A.sesiones();
    const rm = rachaMaxima(ses), racha = E().racha(ses);
    const temas = porTema(ses), dd = dedos(), ll = lentas(), sw = semanas(ses), hb = habitos(ses);
    const j = Object.assign({ partidas: 0, records: {} }, A.get('juegos', {}));
    const J = MECA.juegos && MECA.juegos.info ? MECA.juegos.info : {};
    const partidasDe = {}; ses.filter(h => h.seccion === 'juegos').forEach(h => { partidasDe[h.modo] = (partidasDe[h.modo] || 0) + 1; });
    const juegosIds = [...new Set([...Object.keys(J), ...Object.keys(j.records || {})])].filter(id => J[id] || j.records[id]);
    const nombreTema = id => { const t = D.temas.find(x => x.id === id); return t ? `${t.icono} ${U.esc(t.nombre)}` : U.esc(id); };
    const fila = (t, a, b, dec, suf, menos) => `<tr><td>${t}</td><td class="n">${fmt(a, dec, suf)}</td><td class="n">${fmt(b, dec, suf)}</td><td class="n">${cambio(a, b, dec, suf, menos)}</td></tr>`;

    return `
      <div class="em-bloque"><h3>🔥 Constancia</h3>
        <div class="logros em-logros">
          <div><span>🏅</span><b>${rm.max} ${rm.max === 1 ? 'día' : 'días'}</b><small>mejor racha${rm.max > 1 ? ` (del ${U.fechaCorta(rm.desde)} al ${U.fechaCorta(rm.hasta)})` : ''}</small></div>
          <div><span>🔥</span><b>${racha} ${racha === 1 ? 'día' : 'días'}</b><small>racha actual</small></div>
          <div><span>📅</span><b>${rm.dias}</b><small>${rm.dias === 1 ? 'día practicado' : 'días practicados'} en total</small></div>
        </div>
        ${calendario(ses)}
      </div>

      <div class="em-bloque"><h3>📆 Esta semana frente a la anterior <small>(de lunes a hoy y la semana pasada entera)</small></h3>
        <div class="tabla"><table><thead><tr><th></th><th>Semana pasada</th><th>Esta semana</th><th>Cambio</th></tr></thead><tbody>
          ${fila('Minutos practicados', sw.ant.min, sw.esta.min, 0, ' min')}
          ${fila('Días con práctica', sw.ant.dias, sw.esta.dias, 0, '')}
          ${fila('Sesiones', sw.ant.n, sw.esta.n, 0, '')}
          ${fila('Velocidad media', sw.ant.ppm, sw.esta.ppm, 0, ' ppm')}
          ${fila('Mejor marca', sw.ant.mejor, sw.esta.mejor, 0, ' ppm')}
          ${fila('Precisión media', sw.ant.prec, sw.esta.prec, 1, '%')}
        </tbody></table></div>
      </div>

      <div class="em-bloque"><h3>🏆 Récords por tema</h3>
        ${temas.length ? `<div class="tabla"><table><thead><tr><th>Tema</th><th>Récord de velocidad</th><th>Mejor precisión</th><th>Sesiones</th></tr></thead><tbody>${temas.map(t => `<tr><td>${nombreTema(t.tema)}</td><td class="n"><b>${t.ppm}</b> ppm <small class="mute">${t.dia ? U.fechaCorta(t.dia) : ''}</small></td><td class="n">${U.num(t.prec, t.prec % 1 ? 1 : 0)}%</td><td class="n">${t.n}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">Cuando escribas textos de Práctica, Examen o Historias verás aquí tu récord en cada tema.</p>'}
      </div>

      <div class="grid2 em-grid">
        <div class="em-bloque"><h3>🐢 Teclas más lentas <small>tiempo medio hasta acertarla</small></h3>
          ${ll.length ? `<div class="tabla"><table><thead><tr><th>Tecla</th><th>Tiempo medio</th><th>Últimas semanas</th></tr></thead><tbody>${ll.slice(0, 8).map(x => `<tr><td class="n"><b class="k1">${U.esc(x.c)}</b></td><td class="n">${Math.round(x.ms)} ms</td><td>${mini(x.serie, 'var(--serie2)', true)}</td></tr>`).join('')}</tbody></table></div>
            <p class="note">Las más rápidas: ${ll.filter(x => /[a-zñ]/.test(x.c)).slice(-3).reverse().map(x => `<b>${U.esc(x.c)}</b> (${Math.round(x.ms)} ms)`).join(', ')}.</p>` : '<p class="empty">Se mide desde ahora: en cuanto escribas un poco verás qué teclas te cuestan más.</p>'}
        </div>
        <div class="em-bloque"><h3>✋ Dedos que más fallan <small>% de error y su evolución</small></h3>
          ${dd.length ? `<div class="tabla"><table><thead><tr><th>Dedo</th><th>Error</th><th>Últimas semanas</th></tr></thead><tbody>${dd.map(d => `<tr><td><span class="dedo-pt" style="background:${d.color}"></span>${U.cap(d.nombre)}</td><td class="n">${U.num(d.total, 1)}%</td><td>${mini(d.serie, d.color, true)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">Practica un poco para ver qué dedos fallan más.</p>'}
        </div>
      </div>

      <div class="grid2 em-grid">
        <div class="em-bloque"><h3>🎮 Récords de los minijuegos</h3>
          ${juegosIds.length ? `<div class="em-juegos">${juegosIds.map(id => { const i = J[id] || { nombre: id, icono: '🎮' }; const r = (j.records || {})[id]; return `<div class="${r ? '' : 'sin'}"><span aria-hidden="true">${i.icono}</span><b>${U.esc(i.nombre)}</b><span class="n">${r ? r + ' pts' : '–'}</span><small class="mute">${partidasDe[id] ? partidasDe[id] + (partidasDe[id] === 1 ? ' partida' : ' partidas') : 'sin jugar'}</small></div>`; }).join('')}</div>` : '<p class="empty">Juega en Aprender › Minijuegos y aquí verás tus récords.</p>'}
        </div>
        <div class="em-bloque"><h3>⏰ Tus hábitos</h3>
          <div class="logros em-logros">
            <div><span>⏱️</span><b>${ses.length ? horas(hb.medio) : '–'}</b><small>por sesión de media${ses.length ? ` (${horas(hb.medio30 || 0)} en 30 días)` : ''}</small></div>
            <div><span>🔁</span><b>${ses.length ? U.num(hb.porDia, 1) : '–'}</b><small>sesiones por día practicado</small></div>
            <div><span>⭐</span><b>${hb.mejor ? `${hb.mejor.h}:00-${hb.mejor.h + 1}:00` : '–'}</b><small>tu mejor hora${hb.mejor ? ` (${Math.round(hb.mejor.ppm)} ppm de media)` : ''}</small></div>
            <div><span>🕑</span><b>${hb.masUsada ? `${hb.masUsada.h}:00` : '–'}</b><small>la hora a la que más practicas</small></div>
          </div>
          <svg class="g" id="gHoras"></svg>
          ${hb.pocas && hb.horas.length ? '<p class="note">Con pocas sesiones por hora el dato aún es orientativo.</p>' : ''}
        </div>
      </div>`;
  }

  function dibujar(cont) {
    const svg = cont.querySelector('#gHoras'); if (!svg || !svg.clientWidth) return;
    const hb = habitos(A.sesiones());
    if (!hb.horas.length) { G().barras(svg, { datos: [], vacio: 'Aún no hay sesiones' }); return; }
    const mn = hb.horas[0].h, mx = hb.horas[hb.horas.length - 1].h, mapa = Object.fromEntries(hb.horas.map(x => [x.h, x]));
    const datos = [];
    for (let h = mn; h <= mx; h++) { const x = mapa[h]; datos.push({ etiqueta: h + 'h', valor: x ? x.ppm : 0, color: hb.mejor && hb.mejor.h === h ? 'var(--good)' : 'var(--acc)', t: x ? `${h}:00-${h + 1}:00: ${Math.round(x.ppm)} ppm y ${U.num(x.prec, 1)}% en ${x.n} ${x.n === 1 ? 'sesión' : 'sesiones'}` : `${h}:00: sin sesiones` }); }
    G().barras(svg, { datos, alto: 170, yFmt: v => Math.round(v) + '', vacio: 'Aún no hay sesiones' });
  }

  /* Pinta la carpeta desplegable después de «despuesDe» (o antes de «antesDe», o al principio de cont) */
  function montar(cont, despuesDe, antesDe) {
    const det = document.createElement('details');
    det.className = 'panel estad-mas leer-mas';
    det.innerHTML = `<summary><span class="em-ico" aria-hidden="true">📂</span><span class="em-tit"><b class="em-cerrado">Leer más: más estadísticas</b><b class="em-abierto">Más estadísticas</b><span class="mute">Rachas y calendario, récords por tema, teclas lentas, dedos, semana a semana, minijuegos y hábitos</span></span></summary><div class="em-cont"></div>`;
    if (antesDe) antesDe.before(det); else if (despuesDe) despuesDe.after(det); else cont.prepend(det);
    const c = det.querySelector('.em-cont');
    const pintar = () => { if (!c.innerHTML) c.innerHTML = html(); requestAnimationFrame(() => dibujar(c)); };
    if (det.open) pintar();
    det.addEventListener('toggle', () => { if (det.open) pintar(); });
    return { redibujar: () => det.open && dibujar(c) };
  }

  MECA.estadMas = { montar, html, rachaMaxima, porTema, dedos, lentas, semanas, habitos };
})();
