/* Sala de minijuegos (pestaña «Minijuegos» de la barra superior): todos los juegos sueltos, con el grupo de letras
   y la velocidad que elijas, récord por juego y experiencia para tu pulpo.
   Para quitarla: borra este archivo, su línea en js/datos.js y la pestaña «Minijuegos» de index.html. */
(function () {
  const U = MECA.util, A = MECA.alm, J = MECA.juegos;
  J.info = J.info || {};
  J.info.carriles = J.info.carriles || { nombre: 'Carriles', icono: '🛤️', ayuda: 'Teclea la letra de la fila de abajo. ¡Sin mirar el teclado!', fin: 'Carriles completados', min: 1 };
  J.info.escalada = J.info.escalada || { nombre: 'Escalada', icono: '🧗', ayuda: 'Ayuda a tu pulpo a subir: teclea las 3 letras de la roca iluminada para saltar.', fin: '¡Has llegado a la cima!', min: 2 };
  /* De más fácil a más difícil (dificultad en MECA.iniciacion.DIFICULTAD). Orden anterior:
     ['rocas', 'burbujas', 'cangrejos', 'pesca', 'memoria', 'eco', 'ritmo', 'sprint', 'carriles', 'escalada'] */
  const ORDEN = ['carriles', 'escalada', 'burbujas', 'memoria', 'cangrejos', 'eco', 'rocas', 'pesca', 'sprint', 'ritmo'];
  const NIVEL = { 1: 'Fácil', 2: 'Medio', 3: 'Difícil' };
  const nivelDe = id => (MECA.iniciacion && MECA.iniciacion.nivelJuego) ? MECA.iniciacion.nivelJuego(id) : 2;
  const novato = () => !!(MECA.iniciacion && MECA.iniciacion.principiante && MECA.iniciacion.principiante());

  const CONJ = {
    aprendidas: { t: 'Lo que ya he aprendido', letras: () => { const L = MECA.iniciacion ? MECA.iniciacion.lista() : []; const pr = MECA.progreso.get().lecciones; let s = ''; L.forEach(l => { if (pr[l.id]) s += l.nuevas; }); s = [...new Set([...s.toLowerCase()].filter(c => /[a-zñ]/.test(c)))].join(''); return s.length >= 2 ? s : 'asdfjklñ'; } },
    central: { t: 'Fila central', letras: () => 'asdfghjklñ' },
    superior: { t: 'Fila superior y central', letras: () => 'qwertyuiopasdfghjklñ' },
    inferior: { t: 'Fila inferior y central', letras: () => 'zxcvbnmasdfghjklñ' },
    todas: { t: 'Todas las letras', letras: () => 'abcdefghijklmnñopqrstuvwxyz' },
    debiles: { t: 'Mis teclas débiles', letras: () => { const d = MECA.estad.debiles(8).map(x => x.c).filter(c => /[a-zñ]/.test(c)).join(''); return d.length >= 3 ? d : null; } }
  };
  const VEL = { tranquilo: { t: 'Tranquilo', v: 0.75, bpm: 44 }, normal: { t: 'Normal', v: 1, bpm: 56 }, rapido: { t: 'Rápido', v: 1.35, bpm: 72 } };
  /* quien empieza juega de serie en «Tranquilo» hasta que elija otra velocidad */
  const pref = () => Object.assign({ conjunto: 'aprendidas', vel: novato() ? 'tranquilo' : 'normal' }, A.get('juegos', {}).pref || {});
  const guardarPref = p => { const j = A.get('juegos', { partidas: 0, records: {} }); j.pref = p; A.set('juegos', j); };

  function opciones(id) {
    const pr = pref(), v = VEL[pr.vel] || VEL.normal;
    const letras = (CONJ[pr.conjunto] || CONJ.aprendidas).letras() || CONJ.aprendidas.letras();
    const base = { letras, velocidad: v.v, bpm: v.bpm };
    return Object.assign(base, {
      rocas: { variado: true, tildes: pr.conjunto === 'todas' }, burbujas: { n: 24 }, cangrejos: { n: 24 }, pesca: { letras: letras + ' ', n: 12 }, memoria: { n: 14 }, eco: { n: 10 }, ritmo: { n: 28 }, sprint: { segundos: 30 },
      carriles: { n: 30 }, escalada: { nuevas: letras, conocidas: '', plataformas: 8 }
    }[id] || {});
  }

  function sala(main) {
    const pr = pref(), j = A.get('juegos', { partidas: 0, records: {} });
    const conjDisp = Object.entries(CONJ).filter(([k, c]) => k !== 'debiles' || c.letras());
    main.innerHTML = `<section class="band oscuro mar"><div class="wrap">
      <div class="saludo">${MECA.avatar ? MECA.avatar.miPulpo({ animo: 'animo', clase: 'bota' }) : MECA.pulpo({ animo: 'animo', clase: 'bota' })}<div><h1>Minijuegos</h1><p class="mute">Partidas cortas para que tus dedos aprendan jugando. Cada partida da experiencia a tu pulpo${j.partidas ? ` (llevas ${j.partidas} ${j.partidas === 1 ? 'partida' : 'partidas'})` : ''}.</p></div></div>
      <div class="jg-opciones"><div><b>Letras</b><div class="chips" id="jConj">${conjDisp.map(([k, c]) => `<button class="chip" data-c="${k}" aria-pressed="${pr.conjunto === k}">${U.esc(c.t)}</button>`).join('')}</div></div>
      <div><b>Velocidad</b><div class="chips" id="jVel">${Object.entries(VEL).map(([k, v]) => `<button class="chip" data-v="${k}" aria-pressed="${pr.vel === k}">${v.t}</button>`).join('')}</div></div>
      <p class="mute peq-txt" id="jLetras"></p></div>
      <div class="jg-tarjetas">${ORDEN.filter(id => J[id] && J.info[id]).map(id => { const i = J.info[id]; const r = (j.records || {})[id]; return `<a class="acceso jg-t" href="#/juegos/${id}"><span class="ico" aria-hidden="true">${i.icono}</span><b>${U.esc(i.nombre)} <small class="jg-dif jg-dif${nivelDe(id)}">${NIVEL[nivelDe(id)]}</small></b><span>${U.esc(i.ayuda)}</span><span class="mas">${r ? `Récord: ${r} puntos` : 'Jugar →'}</span></a>`; }).join('')}</div>
    </div></section>`;
    const pintarLetras = () => { U.$('#jLetras', main).textContent = 'Se jugará con: ' + opciones('burbujas').letras.toUpperCase().split('').join(' '); };
    pintarLetras();
    main.querySelectorAll('#jConj .chip').forEach(b => b.onclick = () => { const p = pref(); p.conjunto = b.dataset.c; guardarPref(p); main.querySelectorAll('#jConj .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); pintarLetras(); });
    main.querySelectorAll('#jVel .chip').forEach(b => b.onclick = () => { const p = pref(); p.vel = b.dataset.v; guardarPref(p); main.querySelectorAll('#jVel .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  }

  function partida(main, id) {
    const inf = J.info[id];
    if (!inf || !J[id]) { location.replace('#/juegos'); return; }
    let limpiar = null;
    main.innerHTML = `<section class="band"><div class="wrap">
      <p><a href="#/juegos">← Minijuegos</a></p>
      <div class="vista-hd"><div><h1>${inf.icono} ${U.esc(inf.nombre)}</h1><p>${U.esc(inf.ayuda)}</p></div></div>
      <div class="jg-zona"></div><div class="kbwrap${A.ajustes().kb || inf.necesitaTeclado ? '' : ' nokb'}"><div class="kbz"></div></div></div></section>`;
    const teclado = MECA.Teclado(U.$('.kbz', main), { columna: true, ancla: () => U.$('.jg-zona', main) });
    const zona = U.$('.jg-zona', main);
    function jugar() {
      zona.innerHTML = '<div class="juego"></div>';
      teclado.reencajar(); requestAnimationFrame(() => teclado.enfocar());
      limpiar = J[id](U.$('.juego', zona), Object.assign({ teclado }, opciones(id)), res => {
        limpiar = null;
        const puntos = res.puntos ?? res.good * 5;
        const rec = MECA.avatar ? MECA.avatar.partida(id, puntos) : { record: puntos, nuevo: false };
        if (res.ks >= 10) MECA.estad.registrar({ seccion: 'juegos', modo: id, titulo: 'Minijuego: ' + inf.nombre, longitud: 'corto', puntos }, res);
        else MECA.estad.sumarTeclas(res.teclas);
        MECA.sonido.fin();
        zona.innerHTML = `<div class="mini-res jg-res"><h3>${U.esc(inf.fin)}</h3>
          <p class="jg-puntos"><b>${puntos}</b> puntos ${rec.nuevo ? '<span class="nuevo-rec">¡Nuevo récord!</span>' : `<span class="mute">· récord ${rec.record}</span>`}</p>
          ${res.resumen ? `<p class="mute">${U.esc(res.resumen)}</p>` : ''}
          <div class="facts"><div>Precisión<b>${U.num(res.prec, res.prec % 1 ? 1 : 0)}%</b></div><div>Velocidad<b>${res.ppm} ppm</b></div><div>Fallos<b>${res.err}</b></div></div>
          <div class="acts"><button class="btn" data-otra>Otra partida (Intro)</button><a class="btn alt" href="#/juegos">Elegir otro juego</a></div></div>`;
        const b = U.$('[data-otra]', zona); b.onclick = jugar; b.focus();
        teclado.calor();
        MECA.refrescarCabecera();
      });
    }
    jugar();
    return () => { if (limpiar) limpiar(); MECA.teclaJuego = null; };
  }

  MECA.vistas.juegos = {
    titulo: 'Minijuegos',
    render(main, p) { return p[0] ? partida(main, p[0]) : sala(main); }
  };
})();
