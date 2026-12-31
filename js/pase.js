/* Pase de retos SEMANAL (18/12/2026, PLAN.md §31 y §35). Cada semana (de lunes a domingo, hora local) la web
   pregunta con un aviso grande si quieres jugar el pase. Si dices que sí, eliges Fácil, Medio o Difícil y esa
   dificultad queda FIJA hasta el lunes siguiente (cambiarla a mitad de semana le quitaría la gracia). Si dices
   que no, esa semana no hay pase (desde #/pase puedes apuntarte más tarde, pero igual con dificultad fija).
   Cada semana trae 10 retos que se superan en orden: escribir un tiempo mínimo a una velocidad (ppm) y una
   precisión (%) mínimas. Lo que no superes antes del domingo a medianoche se pierde; el lunes empieza otra semana.
   Cada reto superado da XP a tu pulpo y completar los 10 da un extra. Los 9 objetos del armario NO se pierden:
   se ganan al llevar 5, 10 y 15 retos superados EN TOTAL en cada dificultad (se van sumando semana a semana).
   Cuenta el botón «¡A por él!» de #/pase y también cualquier práctica, examen, historia… que lo cumpla
   (un reto como mucho por sesión). Se guarda en la clave «pase» del perfil (entra en exportar/restaurar).
   Para quitarlo: borra este archivo, su línea en js/datos.js, la línea #/pase del menú en index.html y
   el bloque «Pase de retos» de css/app.css. Todas las llamadas a MECA.pase comprueban que exista
   (avatar.js, evolucion.js); los objetos del pase quedarían bloqueados: bórralos de data/avatar.js. */
(function () {
  const U = MECA.util, A = MECA.alm;
  const N = 10; /* retos por semana */
  /* de = reto 1, a = reto 10 de la semana (en medio se reparte); seg = duración mínima; xp por reto */
  const PISTAS = {
    facil: { nombre: 'Fácil', icono: '🌱', seg: 30, xp: 20, ppm: [10, 24], prec: [88, 93], para: 'Para quien está empezando.' },
    medio: { nombre: 'Medio', icono: '⚡', seg: 45, xp: 35, ppm: [25, 42], prec: [92, 95], para: 'Si ya escribes sin mirar mucho el teclado.' },
    dificil: { nombre: 'Difícil', icono: '🔥', seg: 60, xp: 60, ppm: [45, 68], prec: [95, 97], para: 'Para quien ya escribe rápido.' }
  };
  const EXTRA = 3; /* completar la semana entera da EXTRA × la XP de un reto */
  const ORDEN = ['facil', 'medio', 'dificil'];
  const REQ = { facil: 'paseFacil', medio: 'paseMedio', dificil: 'paseDificil' };

  function reto(pista, n) { /* n = 1..10 */
    const P = PISTAS[pista], f = (n - 1) / (N - 1), m = ([a, b]) => Math.round(a + (b - a) * f);
    return { pista, n, seg: P.seg, ppm: m(P.ppm), prec: m(P.prec), xp: P.xp };
  }

  /* ---------- semanas ---------- */
  const ahora = () => E.ahora ? E.ahora() : new Date();
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function lunesDe(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }
  const semanaHoy = () => iso(lunesDe(ahora()));
  const fecha = (d, mes = true) => d.toLocaleDateString('es-ES', mes ? { day: 'numeric', month: 'long' } : { weekday: 'long', day: 'numeric', month: 'long' });
  function finSemana() { const x = lunesDe(ahora()); x.setDate(x.getDate() + 6); return x; }
  function proxLunes() { const x = lunesDe(ahora()); x.setDate(x.getDate() + 7); return x; }
  /* «del 21 al 27 de diciembre» o «del 28 de diciembre al 3 de enero» */
  function rango() { const a = lunesDe(ahora()), b = finSemana(); return a.getMonth() === b.getMonth() ? `del ${a.getDate()} al ${fecha(b)}` : `del ${fecha(a)} al ${fecha(b)}`; }
  const diasQuedan = () => Math.max(1, Math.round((proxLunes() - ahora()) / 864e5 + 0.49));

  /* Estado: { semana:'AAAA-MM-DD' (lunes), pista: null (sin decidir) | 'no' | 'facil'|'medio'|'dificil',
     hechos: retos superados esta semana, total: {facil, medio, dificil} de siempre (dan los objetos),
     historial: [{semana, pista, hechos}], log: [...] } */
  function leer() {
    const g = Object.assign({ semana: null, pista: null, hechos: 0, total: null, historial: [], log: [] }, A.get('pase', null) || {});
    if (!g.total) g.total = Object.assign({ facil: 0, medio: 0, dificil: 0 }, g.pasos || {}); /* versión sin semanas */
    if (Array.isArray(g.hechos)) { g.log = g.hechos; g.hechos = 0; } /* idem */
    delete g.pasos;
    if (g.semana !== semanaHoy()) { /* semana nueva: se archiva la anterior y se vuelve a preguntar */
      if (g.semana && g.pista) g.historial = (g.historial || []).concat({ semana: g.semana, pista: g.pista, hechos: g.hechos || 0 }).slice(-60);
      g.semana = semanaHoy(); g.pista = null; g.hechos = 0;
    }
    return g;
  }
  const guardar = g => A.set('pase', g);
  /* Pone al día la clave guardada si ha cambiado la semana (lo hace la vista o el aviso) */
  function alDia() { const g0 = A.get('pase', null), g = leer(); if (!g0 || g0.semana !== g.semana || g0.pasos) guardar(g); return g; }
  const decidido = () => leer().pista !== null;
  const juega = () => { const p = leer().pista; return PISTAS[p] ? p : null; };
  /* retos superados en total en una dificultad (para los objetos del armario) */
  const pasos = p => leer().total[p] || 0;
  const hechosSemana = () => leer().hechos || 0;
  function xpGanada() {
    const g = leer();
    const semanasLlenas = (g.historial || []).filter(h => h.hechos >= N && PISTAS[h.pista]).map(h => h.pista).concat(g.hechos >= N && PISTAS[g.pista] ? [g.pista] : []);
    return ORDEN.reduce((s, p) => s + (g.total[p] || 0) * PISTAS[p].xp, 0) + semanasLlenas.reduce((s, p) => s + EXTRA * PISTAS[p].xp, 0);
  }

  /* Dificultad recomendada según cómo escribe ahora (media de sus últimas sesiones con velocidad) */
  function recomendada() {
    const I = MECA.iniciacion;
    if (I && I.principiante && I.principiante()) return 'facil';
    const l = A.sesiones().filter(s => s.ppm && s.s >= 20 && !['juegos', 'leccion'].includes(s.seccion) && (!MECA.cuenta || MECA.cuenta.cuenta(s))).slice(-10);
    if (l.length < 2) return 'facil';
    const m = U.media(l.map(s => s.ppm));
    return m < 24 ? 'facil' : m < 45 ? 'medio' : 'dificil';
  }
  /* Elegir para esta semana: solo si aún no se ha elegido dificultad ('no' sí deja apuntarse después) */
  function elegir(p) {
    const g = leer();
    if (PISTAS[g.pista]) return false; /* ya fijada hasta el lunes */
    if (p !== 'no' && !PISTAS[p]) return false;
    g.pista = p; g.hechos = 0; guardar(g); return true;
  }

  /* Objeto del armario que da el reto n de esta semana (o null): según el total que llevarás al superarlo */
  function premioTotal(pista, total) {
    const Av = MECA.avatar; if (!Av || !Av.todos) return null;
    return Av.todos().find(o => o.req && o.req[REQ[pista]] === total) || null;
  }
  function premio(pista, n) { const g = leer(); return premioTotal(pista, (g.total[pista] || 0) - (g.hechos || 0) + n); }

  /* ¿Qué le faltó? Lista de frases cortas */
  function faltas(r, ses) {
    const f = [], s = ses.sReal != null ? ses.sReal : ses.s;
    if (s < r.seg - 0.5) f.push(`aguantar ${r.seg} s (llegaste a ${Math.floor(s)} s)`);
    if (ses.ppm < r.ppm) f.push(`${r.ppm - Math.floor(ses.ppm)} ppm más (hiciste ${Math.floor(ses.ppm)})`);
    if (ses.prec < r.prec) { const d = r.prec - ses.prec, k = x => U.num(x, Math.round(x * 10) % 10 ? 1 : 0); f.push(`${k(d)} ${d === 1 ? 'punto' : 'puntos'} más de precisión (hiciste ${k(ses.prec)} %)`); };
    return f;
  }

  /* Se llama con cada sesión guardada. Devuelve {ok, r, faltas} o null si no aplica. */
  function evaluar(ses) {
    if (!A.activo() || !ses) return null;
    const delPase = ses.modo === 'pase';
    if (!delPase && !MECA.validez.vale(ses, 'entrenamiento')) return null;
    const g = leer(), pista = PISTAS[g.pista] ? g.pista : null;
    if (!pista) return null; /* esta semana no juega (o aún no ha elegido) */
    const n = (g.hechos || 0) + 1;
    if (n > N) return null;
    const r = reto(pista, n), fl = faltas(r, ses);
    const res = { ok: !fl.length, r, faltas: fl };
    if (res.ok) {
      g.hechos = n; g.total[pista] = (g.total[pista] || 0) + 1;
      g.log = (g.log || []).concat({ p: pista, n, t: Date.now(), ppm: Math.round(ses.ppm), prec: ses.prec }).slice(-100);
      guardar(g);
      if (!delPase) U.aviso(`🏁 ¡Reto ${n} del pase de la semana superado mientras practicabas! +${r.xp} XP` + (n === N ? ` y +${EXTRA * r.xp} XP por completar la semana` : ''));
    } else if (!delPase) return null; /* las prácticas normales que no llegan no dicen nada */
    E.ultimo = res;
    return res;
  }

  /* Engancharse al guardado de sesiones (js/estadisticas.js) */
  const Es = MECA.estad, orig = Es.registrar;
  Es.registrar = function (meta, res) {
    const ses = orig.apply(this, arguments);
    try { evaluar(ses); } catch (e) { console.error(e); }
    return ses;
  };

  /* Texto para el reto: Fácil = palabras comunes en minúscula; Medio y Difícil = textos de tus temas */
  function texto(pista, seg) {
    const necesario = Math.ceil(seg / 60 * 1000); /* que no se acabe ni a 200 ppm */
    if (pista === 'facil') {
      const P = (MECA.datos.palabras && MECA.datos.palabras.comunes) || [];
      let l = P.map(w => w.toLowerCase()).filter(w => /^[a-zñáéíóú]{2,7}$/.test(w));
      if (l.length < 20) l = ['casa', 'mesa', 'sol', 'mar', 'pan', 'dedo', 'tecla', 'gato', 'luna', 'agua', 'río', 'pie', 'mano', 'flor', 'día', 'paso', 'nube', 'rosa', 'lado', 'uno'];
      const out = []; while (out.join(' ').length < necesario) out.push(...U.barajar(l.slice()));
      return out.join(' ');
    }
    const lista = U.barajar(MECA.gen.textos(A.get('gustos', []).length ? A.get('gustos', []) : null));
    let txt = ''; for (const t of lista) { if (txt.length >= necesario) break; txt += (txt ? ' ' : '') + U.limpiarTexto(t.texto); }
    return txt || 'el pulpo escribe con calma y sin mirar el teclado';
  }

  const fichas = r => `<span class="ps-ficha">⏱ <b>${r.seg} s</b></span><span class="ps-ficha">🚀 <b>${r.ppm} ppm</b></span><span class="ps-ficha">🎯 <b>${r.prec} %</b></span>`;

  /* ---------- elegir dificultad (aviso del lunes y #/pase) ---------- */
  function htmlElegir(conNo) {
    const rec = recomendada(), g = leer(), ult = (g.historial || []).slice(-1)[0];
    const pasada = ult && ult.semana === iso(new Date(lunesDe(ahora()).getTime() - 7 * 864e5)) ? ult : null;
    return `<div class="ps-elige-cab">
        ${pasada ? `<p class="ps-pasada">${PISTAS[pasada.pista] ? `La semana pasada: <b>${pasada.hechos} de ${N} retos</b> en ${PISTAS[pasada.pista].icono} ${PISTAS[pasada.pista].nombre}.` : 'La semana pasada no jugaste el pase.'}</p>` : ''}
        <p>Esta semana hay <b>${N} retos</b> de velocidad y precisión, hasta el domingo ${finSemana().getDate()}. Elige la dificultad: <b>no podrás cambiarla hasta el lunes ${fecha(proxLunes())}</b>.</p></div>
      <div class="ps-elige" role="radiogroup" aria-label="Dificultad de esta semana">${ORDEN.map(k => { const P = PISTAS[k];
        return `<button type="button" class="ps-op" role="radio" aria-checked="false" data-p="${k}"><span class="ps-op-ic">${P.icono}</span><b>${P.nombre}</b>${k === rec ? '<em class="ps-rec">para ti</em>' : ''}<small>${P.para}</small><small class="ps-op-num">${P.seg} s · ${P.ppm[0]}→${P.ppm[1]} ppm · ${P.prec[0]}→${P.prec[1]} %<br>+${P.xp} XP por reto</small></button>`; }).join('')}</div>
      <div class="ps-elige-acts"><button type="button" class="btn ps-ok" disabled>Elige una dificultad</button>${conNo ? '<button type="button" class="btn alt ps-no">Esta semana no juego</button>' : ''}</div>`;
  }
  /* Conecta los botones; listo(p) se llama al confirmar ('no' o una dificultad) */
  function conectarElegir(cont, listo) {
    let sel = null;
    const ok = cont.querySelector('.ps-ok');
    cont.querySelectorAll('.ps-op').forEach(b => b.onclick = () => {
      sel = b.dataset.p;
      cont.querySelectorAll('.ps-op').forEach(x => x.setAttribute('aria-checked', x === b));
      ok.disabled = false; ok.textContent = `Jugar esta semana en ${PISTAS[sel].icono} ${PISTAS[sel].nombre}`;
    });
    ok.onclick = () => { if (sel && elegir(sel)) listo(sel); };
    const no = cont.querySelector('.ps-no'); if (no) no.onclick = () => { if (elegir('no')) listo('no'); };
  }

  /* Aviso grande al empezar la semana: sale una vez por semana en cuanto abres la web con tu perfil
     (no durante las pruebas de un perfil nuevo, ni en el saludo, ni mientras escribes). Hay que contestar:
     o eliges dificultad o «Esta semana no juego». */
  let tAviso = null;
  function quizaPreguntar() {
    clearTimeout(tAviso);
    tAviso = setTimeout(() => {
      if (!A.activo() || document.body.classList.contains('en-alta')) return;
      if (navigator.webdriver && !E.avisoEnPruebas) return; /* las pruebas automáticas de otras partes no lo ven */
      const r = (location.hash.replace(/^#\/?/, '') || 'inicio').split('/')[0];
      if (['hola', 'prueba', 'bienvenida', 'invitado', 'pase'].includes(r)) return;
      if (MECA.motorActivo && MECA.motorActivo.activo && MECA.motorActivo.activo()) return;
      if (document.querySelector('dialog[open]') || document.getElementById('tutorial')) return;
      const alta = A.get('alta', null); /* el mini tutorial (js/tutorial.js) va antes: el aviso sale en la siguiente sección */
      if (MECA.tutorial && alta && alta.metas && !A.ajustes().tutorialVisto) return;
      if (alDia().pista !== null) return;
      abrirAviso();
    }, 900);
  }
  function abrirAviso() {
    const dlg = document.createElement('dialog'); dlg.className = 'ps-dlg'; dlg.setAttribute('aria-labelledby', 'psDlgT');
    const dib = MECA.avatar && MECA.avatar.miPulpo ? MECA.avatar.miPulpo({ animo: 'animo' }) : MECA.pulpo({ animo: 'animo' });
    dlg.innerHTML = `<div class="ps-dlg-hd"><div class="ps-dlg-pulpo" data-sin-arrastre>${dib}</div><div><h2 id="psDlgT" tabindex="-1">🏁 ¡Nueva semana del Pase de retos!</h2><p class="mute">Semana ${rango()}. ¿Quieres jugarlo esta semana?</p></div></div>${htmlElegir(true)}`;
    document.body.appendChild(dlg);
    dlg.addEventListener('cancel', e => e.preventDefault()); /* hay que contestar */
    conectarElegir(dlg, p => {
      dlg.close(); dlg.remove();
      if (p === 'no') U.aviso('Vale, esta semana sin pase. El lunes te volvemos a preguntar.');
      else { U.aviso(`🏁 ¡Pase de la semana en ${PISTAS[p].nombre}! A por el reto 1.`); if (location.hash.startsWith('#/objetivos') || location.hash.startsWith('#/inicio')) MECA.ir(); }
    });
    dlg.showModal(); dlg.querySelector('#psDlgT').focus(); /* sin foco en una opción: parecería elegida */
  }
  window.addEventListener('hashchange', quizaPreguntar);
  window.addEventListener('load', quizaPreguntar);
  if (document.readyState === 'complete') quizaPreguntar();

  /* ---------- vista #/pase ---------- */
  const cabecera = sub => `<div class="vista-hd compacta"><div><h1>🏁 Pase de retos</h1><p>${sub}</p></div></div>`;
  function vistaPista(main) {
    const g = alDia(), p = PISTAS[g.pista] ? g.pista : null;
    const semana = `Semana ${rango()}`;
    if (!p) {
      const dijoNo = g.pista === 'no';
      main.innerHTML = `<section class="band"><div class="wrap pase">${cabecera(`Cada semana, ${N} retos de velocidad y precisión. Cada reto da experiencia a tu pulpo y algunos, premios para su armario.`)}
        <div class="panel ps-decide"><h2>${semana}</h2>${dijoNo ? `<p>Esta semana dijiste que no juegas el pase. El lunes ${fecha(proxLunes())} te volveremos a preguntar.</p><button type="button" class="btn alt ps-meapunto">Me lo he pensado: quiero jugar</button><div class="ps-elige-caja" hidden></div>` : `<div class="ps-elige-caja">${htmlElegir(true)}</div>`}</div>
      </div></section>`;
      const caja = main.querySelector('.ps-elige-caja');
      const conectar = () => conectarElegir(caja, () => vistaPista(main));
      if (dijoNo) main.querySelector('.ps-meapunto').onclick = e => { e.target.hidden = true; caja.innerHTML = htmlElegir(false); caja.hidden = false; conectar(); };
      else conectar();
      return;
    }
    const P = PISTAS[p], hechos = g.hechos || 0, Av = MECA.avatar;
    const nodo = n => {
      const pr = premio(p, n), est = n <= hechos ? 'hecho' : n === hechos + 1 ? 'actual' : 'bloq';
      const r = reto(p, n);
      const dentro = est === 'hecho' && !pr ? '✓' : pr && Av ? Av.miniatura(pr.tipo, pr.id) : pr ? '🎁' : n;
      return `<li class="ps-nodo ${est}${pr ? ' premio' : ''}" title="Reto ${n}: ${r.seg} s a ${r.ppm} ppm con ${r.prec} %${pr ? ' · premio: ' + U.esc(pr.nombre) : ''}"><span class="ps-bola">${dentro}</span><small>${r.ppm} ppm</small></li>`;
    };
    const sig = hechos < N ? reto(p, hechos + 1) : null;
    const prox = sig ? Array.from({ length: N - hechos }, (_, i) => hechos + 1 + i).map(n => premio(p, n) && { n, o: premio(p, n) }).find(Boolean) : null;
    const quedan = diasQuedan();
    const conseguidos = Av && Av.todos ? Av.todos().filter(o => o.req && ORDEN.some(k => o.req[REQ[k]] && (g.total[k] || 0) >= o.req[REQ[k]])).length : 0;
    main.innerHTML = `<section class="band"><div class="wrap pase">
      ${cabecera(`Supera los ${N} retos de la semana, uno detrás de otro. Cada reto da experiencia a tu pulpo; algunos, un premio para su armario.`)}
      <div class="ps-semana"><span class="ps-fija">${P.icono} ${P.nombre} <small>🔒 fija hasta el lunes</small></span><span>${semana} · ${quedan === 1 ? 'último día' : `quedan ${quedan} días`}</span><span><b>${hechos}/${N}</b> retos</span><span>🎁 ${conseguidos} de 9 premios del pase</span></div>
      <ol class="ps-camino">${Array.from({ length: N }, (_, i) => nodo(i + 1)).join('')}</ol>
      ${sig ? `<div class="panel ps-actual"><div><h2>Reto ${sig.n} de ${N}</h2>
          <div class="ps-fichas">${fichas(sig)}</div>
          <p class="mute peq-txt">Escribe al menos ${sig.seg} segundos a ${sig.ppm} palabras por minuto o más, con un ${sig.prec} % de precisión o más. También vale cualquier práctica o examen de ${sig.seg} s o más que lo cumpla. Lo que no superes antes del domingo se pierde.</p></div>
          <div class="ps-ir"><a class="btn" href="#/pase/jugar">¡A por él!</a><small class="mute">Premio: +${sig.xp} XP</small></div>
          ${prox && Av ? `<div class="ps-prox">${Av.miniatura(prox.o.tipo, prox.o.id)}<small>🎁 En el reto ${prox.n}:<br><b>${U.esc(prox.o.nombre)}</b></small></div>` : ''}</div>`
        : `<div class="panel ps-actual fin"><h2>¡Semana completada! 🏆</h2><p>Has superado los ${N} retos en ${P.nombre} (+${EXTRA * P.xp} XP extra). El lunes ${fecha(proxLunes())} llega una semana nueva${p !== 'dificil' ? ` y, si quieres, puedes probar ${PISTAS[ORDEN[ORDEN.indexOf(p) + 1]].nombre}` : ''}.</p></div>`}
    </div></section>`;
  }

  function vistaJugar(main) {
    const p = juega(), n = hechosSemana() + 1;
    if (!p || n > N) { location.replace('#/pase'); return; }
    const r = reto(p, n), P = PISTAS[p];
    main.innerHTML = `<section class="band stage pegado"><div class="wrap"><p><a href="#/pase" class="mute">← Pase de retos</a></p>
      <div class="titulo-texto ps-titulo"><b>${P.icono} Reto ${n} de ${N} · ${P.nombre}</b><span class="ps-fichas">${fichas(r)}</span></div><div id="psEsc"></div></div></section>`;
    let esc;
    const empezar = () => {
      if (hechosSemana() + 1 !== n || juega() !== p) { location.replace('#/pase'); return; } /* cambió la semana */
      esc = MECA.vistaUtil.escenario(U.$('#psEsc', main), {
        modo: 'tiempo', duracion: r.seg, texto: texto(p, r.seg), onReiniciar: empezar,
        fallo: A.ajustes().modoFallo === 'parar' ? 'segundo' : A.ajustes().modoFallo,
        onFin: res => {
          E.ultimo = null;
          const pr = premio(p, n);
          const ses = MECA.estad.registrar({ seccion: 'practica', modo: 'pase', titulo: `Pase de retos: reto ${n} (${P.nombre})`, longitud: 'corto' }, res);
          const ev = E.ultimo || (ses ? null : { ok: false, faltas: ['escribir un poco más: la sesión ha sido demasiado corta'] });
          const ok = ev && ev.ok, fl = ev ? ev.faltas : ['volver a intentarlo: ha empezado una semana nueva'];
          MECA.vistaUtil.mostrarResultado(esc, res, {
            nota: ok ? `✅ ¡Reto ${n} superado! +${r.xp} XP. ` + (pr ? `🎁 Has ganado «${pr.nombre}» para tu pulpo. ` : '') + (n < N ? 'El siguiente pide un poco más.' : `¡Has completado la semana! +${EXTRA * r.xp} XP extra.`)
              : `❌ Esta vez no. Para superarlo te faltó: ${fl.join(' y ')}.`,
            botones: (ok && n < N ? '<button class="btn" data-a="sig">Siguiente reto</button>' : '') + `<button class="btn${ok ? ' alt' : ''}" data-a="otra">${ok ? 'Volver al pase' : 'Intentarlo otra vez'}</button>` + (ok ? '' : '<a class="btn alt" href="#/pase">Volver al pase</a>')
          });
          const s = esc.res.querySelector('[data-a=sig]'); if (s) s.onclick = () => vistaJugar(main);
          esc.res.querySelector('[data-a=otra]').onclick = ok ? () => { location.hash = '#/pase'; } : empezar;
          if (ok && MECA.sonido && MECA.sonido.pulpo) MECA.sonido.pulpo('regalo');
        }
      });
    };
    empezar();
  }

  /* Línea corta para otras vistas (Objetivos) */
  function linea() {
    const g = leer(), p = PISTAS[g.pista] ? g.pista : null, h = g.hechos || 0;
    const txt = !p ? (g.pista === 'no' ? 'Esta semana no juegas. Si cambias de idea, entra aquí.' : 'Semana nueva: elige si juegas y con qué dificultad.')
      : h < N ? `Reto ${h + 1} de ${N} de la semana: ${reto(p, h + 1).ppm} ppm con ${reto(p, h + 1).prec} %` : '¡Semana completada!';
    return `<a class="ps-linea panel" href="#/pase"><span>🏁</span><span><b>Pase de retos${p ? ` · ${PISTAS[p].icono} ${PISTAS[p].nombre}` : ''}</b><small>${txt}</small></span><span class="ps-flecha">→</span></a>`;
  }

  MECA.vistas.pase = {
    titulo: 'Pase de retos',
    render(main, params) { return params[0] === 'jugar' ? vistaJugar(main) : vistaPista(main); }
  };
  const E = MECA.pase = { PISTAS, N, EXTRA, reto, pasos, hechosSemana, xpGanada, recomendada, juega, decidido, elegir, evaluar, premio, linea, leer, alDia, semanaHoy, abrirAviso, quizaPreguntar, ultimo: null, ahora: null };
})();
