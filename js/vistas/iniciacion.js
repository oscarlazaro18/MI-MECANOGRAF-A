/* Aprender › Iniciación: mapa de lecciones y lecciones con Octavio (intro, presentación de
   teclas, 6 ejercicios entre minijuegos, práctica y repaso, y cierre).
   El avance de una lección a medias se guarda tras cada pantalla en la clave «enCurso»
   ({ [id]: { n, pantallas, stats, fecha } }): al volver, sigue donde se quedó. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos, G = () => MECA.gen;
  const PLANAS = /^[a-zñA-ZÑ0-9,.\-()\/=*¿?¡!' ]$/; /* teclas que no necesitan tecla muerta: válidas en los minijuegos */

  /* ---------- progreso ---------- */
  const P = MECA.progreso = {
    get() { return Object.assign({ lecciones: {}, intermedio: {}, avanzado: {}, historias: {} }, A.get('progreso', {})); },
    guardar(p) { A.set('progreso', p); },
    leccion(id) { return P.get().lecciones[id] || null; }
  };
  /* lecciones a medias */
  const EC = MECA.enCurso = {
    todas() { return A.get('enCurso', {}) || {}; },
    de(id) { return EC.todas()[id] || null; },
    guardar(id, v) { const E = EC.todas(); if (v) E[id] = v; else delete E[id]; A.set('enCurso', E); }
  };
  const NO_EJ = ['intro', 'presenta', 'cierre'];
  const ejercicios = ps => ps.filter(p => !NO_EJ.includes(p.tipo)).length;
  const hechos = (ps, n) => ejercicios(ps.slice(0, n));

  function lista() { const c = D.cursos.iniciacion; return c ? c.bloques.flatMap((b, bi) => b.lecciones.map(l => Object.assign({ bloque: b.titulo, bi }, l))) : []; }
  function conocidasHasta(id) {
    let s = '';
    for (const l of lista()) { if (l.id === id) break; s += l.nuevas; }
    return [...new Set([...s])].join('');
  }
  const MIN_SPRINT = 8; /* letras conocidas (acumuladas) para que salga el Contrarreloj en una lección */
  /* Minijuegos por dificultad real (prisa, teclas a la vez y si hay que escribir palabras):
     1 = fáciles, sin reloj o muy lentos; 2 = con algo de prisa o de memoria; 3 = palabras enteras o reloj.
     DESDE = a partir de qué lección (índice desde 0) entran en Iniciación: 1 desde la 1.ª, 2 desde la 4.ª
     (A y Ñ) y 3 desde la 7.ª (E e I, con la fila central ya dominada). Para volver a lo de antes: DESDE = {1:0, 2:0, 3:0}. */
  const DIFICULTAD = { carriles: 1, escalada: 1, memoria: 1, burbujas: 1, eco: 2, cangrejos: 2, rocas: 3, pesca: 3, sprint: 3, ritmo: 3 };
  const DESDE = { 1: 0, 2: 3, 3: 6 };
  const nivelJuego = id => DIFICULTAD[id] || 2;
  /* Principiante: no sabe mecanografía y aún no ha hecho 6 lecciones (la fila central) */
  const principiante = () => (A.ajustes().sabe || '') !== 'si' && Object.keys(P.get().lecciones || {}).filter(k => /^ini-/.test(k)).length < 6;
  /* Velocidad de burbujas y cangrejos según la lección: muy suave al principio (0,6) hasta la 6.ª
     y después sube poco a poco hasta 1,5. Antes: Math.min(1.5, 0.95 + idx * 0.025) */
  const velLeccion = idx => Math.min(1.5, idx < 6 ? 0.6 + idx * 0.07 : 0.95 + (idx - 5) * 0.03);
  const minus = s => [...new Set([...s].filter(c => /[a-zñ]/.test(c)))].join('');
  const animo = () => U.pick((D.cursos.iniciacion || {}).animos || ['¡Muy bien!']);
  const nombreTecla = c => c === ' ' ? 'espacio' : c === ',' ? 'coma' : c === '.' ? 'punto' : c === '-' ? 'guion' : c.toUpperCase() === c && /[A-ZÑ]/.test(c) ? c + ' mayúscula' : c.toUpperCase();

  /* ---------- generador de pantallas para lecciones sin archivo propio ---------- */
  function textoPalabras(letras, n = 14, minPal = 8) {
    const w = G().palabrasCon(letras + ' ', 2).filter(x => x.length <= 8);
    if (w.length >= minPal) return Array.from({ length: n }, () => U.pick(w)).join(' ');
    return G().grupos(minus(letras) || letras, n).join(' ');
  }
  function generar(lec) {
    const prev = conocidasHasta(lec.id), nuevas = lec.nuevas, todo = prev + nuevas;
    const letrasPrev = minus(prev), letrasTodo = minus(todo);
    const pant = [];
    const planas = [...nuevas].filter(c => PLANAS.test(c)).join('');
    const intro = {
      mayus: ['Para escribir una mayúscula se mantiene pulsada la tecla Mayús con el meñique de la mano contraria a la letra, y se pulsa la letra.', 'Ejemplo: para la F (mano izquierda) usas la Mayús derecha; para la J (mano derecha), la Mayús izquierda.'],
      tildes: ['Las tildes se escriben en dos pasos: primero la tecla de la tilde (a la derecha de la Ñ, con el meñique derecho) y después la vocal.', 'No aparece nada al pulsar la tilde: espera a la vocal. Es normal.'],
      signos: ['Los signos de apertura ¿ y ¡ están arriba a la derecha, junto al retroceso. ¿ necesita Mayús.', 'El cierre ? va con Mayús + la tecla del apóstrofo, y ! con Mayús + 1. La diéresis (ü) se hace con Mayús + la tecla de la tilde y luego la u.'],
      numeros: ['Los números están en la fila de arriba del todo. Se alcanzan estirando el dedo desde su casa, sin mover la mano entera, y se vuelve enseguida a la fila central.'],
      calculo: ['Los signos de cálculo están en la fila de números con Mayús: ( con el 8, ) con el 9, / con el 7 y = con el 0. El * va con Mayús en la tecla +.', 'El ^ es una tecla muerta: Mayús + la tecla a la derecha de la P, y después un espacio.'],
      frases: ['Hoy juntamos todo: mayúsculas, tildes y signos en frases completas. Ve despacio y cuida la precisión.']
    }[lec.especial];
    pant.push({ tipo: 'intro', titulo: lec.titulo, texto: intro || (lec.repaso ? ['Hoy no hay teclas nuevas: repasamos todo lo aprendido para que tus dedos lo hagan solos.', 'Recuerda: vista en la pantalla y los dedos vuelven siempre a su casa.'] : [`Hoy aprendes ${[...nuevas].map(nombreTecla).join(' y ')}. Coloca los dedos en las teclas guía antes de empezar.`, 'Fíjate en qué dedo se ilumina en las manos y en el tentáculo de Octavio.']), marcar: nuevas || 'asdfjklñ' });
    [...nuevas].slice(0, 6).forEach(c => pant.push({ tipo: 'presenta', tecla: c }));
    const juegos = (lec.repaso || planas.length >= 1) && lec.especial !== 'tildes';
    /* 6 ejercicios por lección: Carriles con las teclas de la lección, 3 minijuegos en rotación,
       una práctica de palabras y el repaso final. La rotación avanza 3 puestos por lección
       (3 y 8 no tienen divisores comunes), así cada minijuego sale el mismo número de veces.
       «Al compás» (ritmo) no entra en las lecciones porque puede marear; sigue en la sala de Minijuegos. */
    const nIdx = lista().findIndex(l => l.id === lec.id);
    const hay = t => (t === 'escalada' || (MECA.juegos && MECA.juegos[t] && MECA.juegos.info && MECA.juegos.info[t]));
    const ROT = ['escalada', 'burbujas', 'rocas', 'cangrejos', 'pesca', 'memoria', 'eco', 'sprint'].filter(hay).filter(t => nIdx < 0 || nIdx >= DESDE[nivelJuego(t)]);
    const base = lec.repaso ? (letrasPrev || 'fj') : planas;
    const mezcla = () => lec.repaso ? base : planas + U.barajar([...letrasPrev]).slice(0, 4).join('');
    const juego = t => {
      const letras = mezcla();
      switch (t) {
        case 'escalada': return lec.repaso ? { tipo: t, nuevas: base, conocidas: '', plataformas: 7 } : { tipo: t, nuevas: planas, conocidas: letrasPrev.slice(-8), plataformas: 6 };
        case 'pesca': return letrasTodo.length >= 6 ? { tipo: t, letras: letrasTodo + ' ', n: 8 } : null;
        case 'rocas': case 'memoria': return { tipo: t, letras: letrasTodo, n: 10 };
        case 'eco': return { tipo: t, letras, n: 6 };
        /* Contrarreloj solo cuando ya conoces bastantes letras (fila central completa): con 2-4 letras
           es repetir lo mismo deprisa y no se entiende. Si no toca, la rotación pasa al siguiente minijuego. */
        case 'sprint': return letrasTodo.length >= MIN_SPRINT ? { tipo: t, letras, segundos: 30 } : null;
        default: return { tipo: t, letras, n: nIdx < DESDE[2] ? 10 : 16 };
      }
    };
    const rot = [];
    for (let k = 0; rot.length < 3 && k < ROT.length; k++) { const e = juego(ROT[(nIdx * 3 + k) % ROT.length]); if (e) rot.push(e); }
    if (juegos) {
      pant.push({ tipo: 'carriles', letras: base, n: lec.repaso ? 20 : 14 });
      rot[0] && pant.push(rot[0]);
      pant.push({ tipo: 'practica', titulo: 'Palabras', generar: lec.especial === 'frases' ? 'frases' : 'palabras' });
      rot.slice(1).forEach(e => pant.push(e));
    } else {
      pant.push({ tipo: 'practica', titulo: 'Las teclas nuevas', generar: 'nuevas' });
      pant.push({ tipo: 'practica', titulo: 'Palabras', generar: lec.especial === 'frases' ? 'frases' : 'palabras' });
    }
    /* lección de tildes: Salta rocas solo con palabras con tilde */
    if (lec.especial === 'tildes' && hay('rocas')) pant.push({ tipo: 'rocas', letras: 'abcdefghijklmnñopqrstuvwxyz', tildes: true, soloTilde: true, n: 10 });
    pant.push({ tipo: 'repaso', titulo: 'Repaso de la lección', generar: lec.especial ? lec.especial : 'repaso' });
    pant.push({ tipo: 'cierre' });
    return pant;
  }
  /* Texto de una pantalla de práctica generada */
  function textoGenerado(lec, modo) {
    const prev = conocidasHasta(lec.id), nuevas = lec.nuevas, todo = minus(prev + nuevas) || 'fj';
    const pal = (c, n = 12) => U.barajar(G().palabrasQueContienen([...c])).slice(0, n);
    switch (modo) {
      case 'nuevas': return G().grupos(nuevas.length > 1 ? nuevas : nuevas + minus(prev).slice(-3), 8, [2, 4]).join(' ');
      case 'palabras': {
        const conNuevas = G().palabrasCon(todo + ' ', 2).filter(w => !minus(nuevas) || [...minus(nuevas)].some(c => w.includes(c)));
        return conNuevas.length >= 8 ? Array.from({ length: 10 }, () => U.pick(conNuevas)).join(' ') : textoPalabras(todo, 10);
      }
      case 'repaso': return textoPalabras(todo, 12);
      case 'mayus': return Array.from({ length: 12 }, () => { const w = U.pick(G().palabrasCon(todo, 3)); return Math.random() < .6 ? U.cap(w) : w; }).join(' ');
      case 'tildes': return pal(nuevas, 12).join(' ');
      case 'signos': { const w = G().palabrasCon(todo, 3); return Array.from({ length: 8 }, () => { const r = Math.random(); const x = U.pick(w); return r < .3 ? '¿' + x + '?' : r < .6 ? '¡' + x + '!' : r < .8 ? U.pick(['pingüino', 'cigüeña', 'vergüenza', 'antigüedad', 'agüero']) : x; }).join(' '); }
      case 'numeros': { const dig = [...new Set([...(prev + nuevas)].filter(c => /\d/.test(c)))]; const num = () => Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => U.pick(dig)).join(''); const w = G().palabrasCon(todo, 3); return Array.from({ length: 12 }, (_, i) => i % 2 ? U.pick(w) : num()).join(' '); }
      case 'calculo': return Array.from({ length: 8 }, () => { const a = 1 + Math.floor(Math.random() * 9), b = 1 + Math.floor(Math.random() * 9); return U.pick([`(${a}+${b})*2`, `${a}/${b}`, `x^${a}`, `y=${a}*x`, `(${a}*${b})=${a * b}`, `${a * b}/${b}=${a}`]); }).join(' ');
      case 'frases': return U.barajar(D.palabras.frases || []).slice(0, 3).join(' ');
      default: return textoPalabras(todo);
    }
  }

  /* ---------- mapa ---------- */
  function mapa(main) {
    const c = D.cursos.iniciacion;
    const pr = P.get().lecciones;
    const ls = lista();
    const medias = EC.todas();
    const ultMedia = ls.filter(l => medias[l.id]).sort((a, b) => medias[b.id].fecha - medias[a.id].fecha)[0];
    const siguiente = ultMedia || ls.find(l => !pr[l.id]) || ls[0];
    const vaPor = l => { const g = medias[l.id]; return g ? `${hechos(g.pantallas, g.n)} de ${ejercicios(g.pantallas)}` : ''; };
    main.innerHTML = `<section class="band oscuro mar"><div class="wrap">
      <div class="saludo">${MECA.miPulpo({ animo: 'animo', clase: 'bota' })}<div><h1>Iniciación</h1><p class="mute">Aprende a escribir sin mirar, tecla a tecla, jugando con Octavio. Cada lección son 6 ejercicios cortos, casi todos minijuegos, y si la dejas a medias sigues donde te quedaste.</p>
      <div class="acts"><a class="btn" href="#/iniciacion/${siguiente.id}">${medias[siguiente.id] ? `Seguir: ${U.esc(siguiente.titulo)} · ${vaPor(siguiente)}` : `${Object.keys(pr).length ? 'Seguir' : 'Empezar'}: ${U.esc(siguiente.titulo)}`}</a>${MECA.botonSonido()}</div></div></div>
      ${MECA.ahorro ? MECA.ahorro.tarjetaTecnica({ titulo: '¿Por qué aprender con todos los dedos si ya escribes rápido?' }) : ''}
      ${c.bloques.map(b => `<h2 class="bloque-tit">${U.esc(b.titulo)}</h2><div class="mapa-lecciones">${b.lecciones.map(l => {
        const n = ls.findIndex(x => x.id === l.id) + 1, h = pr[l.id];
        return `<a class="lec${h ? ' hecha' : ''}${l.id === siguiente.id ? ' sig' : ''}${l.repaso ? ' repaso' : ''}" href="#/iniciacion/${l.id}"><span class="lec-n">${n}</span><b>${U.esc(l.titulo)}</b><span class="lec-teclas">${l.nuevas ? [...l.nuevas].map(x => `<kbd>${U.esc(x)}</kbd>`).join('') : 'Repaso'}</span>${medias[l.id] ? `<span class="lec-medias">A medias: ${vaPor(l)}</span>` : ''}<span class="estrellas" aria-label="${h ? h.estrellas : 0} estrellas de 3">${[1, 2, 3].map(i => `<i class="${h && h.estrellas >= i ? 'on' : ''}">★</i>`).join('')}</span></a>`;
      }).join('')}</div>`).join('')}
      ${MECA.demos ? MECA.demos.botones() : ''}
      <div class="acts"><a class="btn alt peq" href="#/tildes">✍️ Unidad piloto: tildes</a><a class="btn alt peq" href="#/unamano">✋ Escribir con una mano</a><a class="btn alt peq" href="#/cursos">🧩 Mis cursos</a></div>
      </div></section>`;
    if (MECA.demos) MECA.demos.enlazar(main);
    if (MECA.ahorro) MECA.ahorro.enlazar(main);
    MECA.enlazarSonido(main);
  }

  /* ---------- botón de sonido ---------- */
  MECA.botonSonido = () => `<button class="btn alt sonido-btn" data-sonido aria-pressed="${A.ajustes().sound}">${A.ajustes().sound ? '🔊 Sonido activado' : '🔇 Sonido apagado'}</button>`;
  MECA.enlazarSonido = cont => cont.querySelectorAll('[data-sonido]').forEach(b => b.onclick = () => {
    const S = A.ajustes(); S.sound = !S.sound; A.guardarAjustes(S);
    cont.querySelectorAll('[data-sonido]').forEach(x => { x.setAttribute('aria-pressed', S.sound); x.textContent = S.sound ? '🔊 Sonido activado' : '🔇 Sonido apagado'; });
    if (S.sound) MECA.sonido.probar('teclas');
  });

  /* ---------- lección ---------- */
  function leccion(main, id) {
    const ls = lista(), idx = ls.findIndex(l => l.id === id);
    if (idx < 0) { location.replace('#/iniciacion'); return; }
    const lec = Object.assign({}, ls[idx], D.lecciones[id] || {});
    const nuevas = (D.lecciones[id] && D.lecciones[id].pantallas) || generar(lec);
    /* ¿hay una partida a medias de esta lección? Se usa si la lección no ha cambiado de forma */
    const firma = ps => ps.map(p => p.tipo).join(',');
    const g = EC.de(id);
    const retomar = !!(g && Array.isArray(g.pantallas) && g.n > 0 && g.n < g.pantallas.length && firma(g.pantallas) === firma(nuevas));
    if (g && !retomar) EC.guardar(id, null);
    const pantallas = retomar ? g.pantallas : nuevas;
    const S = A.ajustes();
    const nivelVel = velLeccion(idx);
    main.innerHTML = `<section class="band oscuro mar leccion"><div class="wrap">
      <div class="lec-barra"><a href="#/iniciacion" class="mute">← Iniciación</a><b>Lección ${idx + 1}: ${U.esc(lec.titulo)}</b><div class="puntos" aria-label="Progreso de la lección">${pantallas.map(() => '<i></i>').join('')}</div>${MECA.botonSonido()}</div>
      ${retomar ? `<div class="lec-retoma" role="status">${MECA.miPulpo({ animo: 'feliz' })}<p>Seguimos donde lo dejaste${hechos(pantallas, g.n) ? `: llevas ${hechos(pantallas, g.n)} de ${ejercicios(pantallas)} ejercicios` : ''}.</p><button class="btn alt" data-cero>Empezar de cero</button></div>` : ''}
      <div class="lec-zona"></div>
      <div class="kbwrap${S.kb ? '' : ' nokb'}"><div class="lec-kb"></div></div>
    </div></section>`;
    MECA.enlazarSonido(main);
    const teclado = MECA.Teclado(U.$('.lec-kb', main), { manos: true, columna: true, barra: false, heat: false, fing: true, ancla: () => U.$('.lec-zona .lec-motor, .lec-zona .pres-motor, .lec-zona .juego', main) });
    /* el teclado solo se encoge en las pantallas de teclear, no en las explicaciones */
    if (window.ResizeObserver) new ResizeObserver(() => teclado.reencajar()).observe(U.$('.lec-zona', main));
    const zona = U.$('.lec-zona', main);
    const stats = retomar && g.stats ? Object.assign({ ks: 0, good: 0, s: 0, ppm: [], pantallas: 0 }, g.stats) : { ks: 0, good: 0, s: 0, ppm: [], pantallas: 0 };
    let n = retomar ? g.n : 0, limpiar = null;
    /* guarda el avance: k = pantalla por la que seguir al volver */
    const guardarAvance = k => EC.guardar(id, { n: Math.min(k, pantallas.length - 1), pantallas, stats, fecha: Date.now() });
    const $cero = main.querySelector('[data-cero]');
    if ($cero) $cero.onclick = () => { EC.guardar(id, null); MECA.ir(); };
    const quitarRetoma = () => { const r = main.querySelector('.lec-retoma'); r && r.remove(); };
    const sumar = (res, guardar = true) => {
      stats.ks += res.ks; stats.good += res.good ?? Math.round(res.ks * res.prec / 100); stats.s += res.s;
      if (res.ppm && res.ks >= 10) stats.ppm.push(res.ppm);
      if (guardar) {
        if (res.teclas && !res.registrado) MECA.estad.registrar({ seccion: 'leccion', modo: 'iniciacion', titulo: `Iniciación ${idx + 1}: ${lec.titulo}`, textoId: id }, res);
      }
    };
    const bocadillo = (txt, op = {}) => `<div class="bocadillo">${MECA.miPulpo(Object.assign({ animo: 'feliz' }, op))}<p>${txt}</p></div>`;
    const resumenMini = (res, titulo) => `<div class="mini-res"><h3>${titulo}</h3><div class="facts"><div>Precisión<b>${U.num(res.prec, res.prec % 1 ? 1 : 0)}%</b></div><div>Velocidad<b>${res.ppm} ppm</b></div><div>Fallos<b>${res.err}</b></div></div><p class="mute">${res.prec >= 95 ? animo() : res.prec >= 85 ? 'Bien. Si quieres, repite para afinar la precisión.' : 'Cuesta, ¿verdad? Repite despacio: la precisión es lo primero.'}</p><div class="acts"><button class="btn" data-sig>Continuar (Intro)</button><button class="btn alt" data-rep>Repetir</button></div></div>`;
    function puntos() { main.querySelectorAll('.puntos i').forEach((p, i) => p.className = i < n ? 'hecho' : i === n ? 'act' : ''); }
    function esperarBotones(alRepetir) {
      const sig = zona.querySelector('[data-sig]'), rep = zona.querySelector('[data-rep]');
      sig.onclick = siguiente; if (rep) rep.onclick = alRepetir;
      sig.focus();
      MECA.teclaJuego = e => { if (e.key === 'Enter' && !e.target.matches('button,a')) { e.preventDefault(); siguiente(); } };
    }
    function siguiente() { MECA.teclaJuego = null; n++; guardarAvance(n); quitarRetoma(); mostrar(); }
    function mostrar() {
      if (limpiar) { limpiar(); limpiar = null; }
      if (MECA.motorActivo) { MECA.motorActivo.destruir(); }
      MECA.teclaJuego = null;
      teclado.marcar('', 'guia'); teclado.resaltar(null);
      puntos();
      const p = pantallas[n]; if (!p) return;
      zona.className = 'lec-zona t-' + p.tipo;
      if (p.tipo === 'intro') {
        zona.innerHTML = bocadillo(`<b>${U.esc(p.titulo)}</b>`, { animo: 'animo' }) + `<div class="intro-txt">${(p.texto || []).map(t => `<p>${U.esc(t)}</p>`).join('')}</div><div class="acts"><button class="btn" data-sig>Continuar (Intro)</button></div>`;
        if (p.marcar) teclado.marcar(p.marcar, 'guia');
        esperarBotones();
      } else if (p.tipo === 'presenta') {
        const info = MECA.tecla.info(p.tecla) || { dedo: 8, nombreDedo: 'pulgar' };
        const veces = 3;
        const extra = info.sh ? ` Mantén pulsada la Mayús ${info.dedo <= 3 ? 'derecha' : 'izquierda'} con el otro meñique.` : info.dead ? ' Primero la tecla de la tilde y después la letra.' : info.ag ? ' Mantén pulsada AltGr con el pulgar derecho.' : '';
        zona.innerHTML = `<div class="presenta">${MECA.miPulpo({ dedo: info.dedo < 8 ? info.dedo : null, animo: 'animo' })}<div><span class="tecla-gigante">${p.tecla === ' ' ? 'espacio' : U.esc(p.tecla.length === 1 && /[a-zñ]/.test(p.tecla) ? p.tecla.toUpperCase() : p.tecla)}</span>
          <p class="presenta-txt">${U.esc(p.texto || `La ${nombreTecla(p.tecla)} se pulsa con el ${info.nombreDedo}.`)}${extra}</p>
          <p class="mute">Púlsala ${veces} veces sin mirar el teclado. El dedo y el tentáculo que tocan están iluminados.</p></div></div><div class="pres-motor"></div>`;
        if (p.tecla === ' ') { /* el espacio: se cuenta directamente la barra espaciadora */
          const C = MECA.juegos.contador(); let k = 0;
          zona.querySelector('.presenta p.mute').textContent = `Pulsa la barra espaciadora ${veces} veces.`;
          teclado.resaltar(' ');
          MECA.teclaJuego = e => { const ch = MECA.juegos.caracter(e); if (ch === null) return; e.preventDefault(); const ok = ch === ' '; C.pulsa(' ', ok); teclado.pulsar(ch); MECA.sonido.tecla(!ok); if (ok && ++k >= veces) { MECA.teclaJuego = null; sumar(C.resultado(), false); setTimeout(siguiente, 300); } };
        } else {
          U.$('.pres-motor', zona).classList.add('mini');
          MECA.Motor(U.$('.pres-motor', zona), {
            modo: 'texto', texto: Array(veces).fill(p.tecla).join(''), teclado, stop: true, pausable: false, inactividad: 0, mostrarProgreso: false, etiqueta: 'Pulsa la tecla',
            onFin: res => { sumar(res, false); MECA.sonido.acierto(); setTimeout(siguiente, 350); }
          }).foco();
        }
      } else if (p.tipo === 'carriles' || p.tipo === 'escalada' || (MECA.juegos.info && MECA.juegos.info[p.tipo] && MECA.juegos[p.tipo])) {
        const inf = (MECA.juegos.info || {})[p.tipo];
        const jugar = () => {
          zona.innerHTML = `<div class="juego-cab">${bocadillo(p.tipo === 'carriles' ? 'Teclea la letra de la fila de abajo. ¡Sin mirar!' : p.tipo === 'escalada' ? '¡Ayúdame a subir a la superficie! Teclea las 3 letras de la roca iluminada para saltar.' : `<b>${U.esc(inf.nombre)}</b> · ${U.esc(inf.ayuda)}`, { animo: 'animo' })}</div><div class="juego"></div>`;
          limpiar = MECA.juegos[p.tipo](U.$('.juego', zona), Object.assign({ teclado, velocidad: nivelVel }, p), res => {
            limpiar = null; sumar(res); guardarAvance(n + 1);
            zona.innerHTML = resumenMini(res, p.tipo === 'carriles' ? 'Carriles completados' : p.tipo === 'escalada' ? '¡Has llegado a la cima!' : inf.fin + (res.resumen ? ' · ' + res.resumen : ''));
            esperarBotones(jugar);
          });
        };
        jugar();
      } else if (p.tipo === 'practica' || p.tipo === 'repaso') {
        const texto = p.texto || textoGenerado(lec, p.generar);
        const correr = () => {
          zona.innerHTML = bocadillo(`<b>${U.esc(p.titulo || 'Práctica')}</b> · ${p.tipo === 'repaso' ? 'Último esfuerzo: ¡a por la precisión!' : 'Si fallas, corrige la letra antes de seguir.'}`) + '<div class="lec-motor"></div>';
          const m = MECA.Motor(U.$('.lec-motor', zona), {
            modo: 'texto', texto, teclado, stop: true, pausable: false, inactividad: 0,
            onFin: res => { sumar(res); guardarAvance(n + 1); zona.innerHTML = resumenMini(res, p.tipo === 'repaso' ? 'Repaso terminado' : 'Práctica terminada'); esperarBotones(correr); }
          });
          m.foco();
        };
        correr();
      } else if (p.tipo === 'cierre') {
        const prec = stats.ks ? stats.good / stats.ks * 100 : 100;
        const umbr = (D.config.lecciones || {}).estrellas || [90, 95, 98];
        const estrellas = umbr.filter(u => prec >= u).length;
        const ppm = stats.ppm.length ? Math.round(U.media(stats.ppm)) : 0;
        const pr = P.get(); const ant = pr.lecciones[id];
        pr.lecciones[id] = { estrellas: Math.max(estrellas, ant?.estrellas || 0), prec: Math.round(prec * 10) / 10, ppm, fecha: U.hoy(), veces: (ant?.veces || 0) + 1 };
        P.guardar(pr); EC.guardar(id, null);
        MECA.sonido.fin();
        const sig = ls[idx + 1];
        zona.innerHTML = `<div class="cierre">${MECA.miPulpo({ animo: 'animo', dedo: [0, 1, 2, 3, 4, 5, 6, 7], clase: 'bota' })}<div>
          <h2>¡Lección completada!</h2>
          <p class="estrellas grandes" aria-label="${estrellas} estrellas de 3">${[1, 2, 3].map(i => `<i class="${estrellas >= i ? 'on' : ''}">★</i>`).join('')}</p>
          <div class="facts"><div>Precisión<b>${U.num(prec, 1)}%</b></div><div>Velocidad media<b>${ppm} ppm</b></div><div>Tiempo<b>${U.minutos(stats.s)}</b></div></div>
          <p>${estrellas === 3 ? '¡Perfecto! Tus dedos ya conocen estas teclas.' : estrellas === 2 ? 'Muy bien. Con un repaso más llegarás a las tres estrellas.' : estrellas === 1 ? 'Buen trabajo. Repite la lección otro día para afianzarla.' : 'Lo importante es haberla terminado. Repítela despacio, cuidando la precisión.'} <span class="mute">(Estrellas: ${umbr.map(u => u + '%').join(', ')} de precisión.)</span></p>
          <div class="acts">${sig ? `<a class="btn" href="#/iniciacion/${sig.id}">Siguiente: ${U.esc(sig.titulo)}</a>` : '<a class="btn" href="#/intermedio">Pasar a Intermedio</a>'}<button class="btn alt" data-rep>Repetir lección</button><a class="btn alt" href="#/iniciacion">Mapa de lecciones</a></div></div></div>`;
        zona.querySelector('[data-rep]').onclick = () => MECA.ir();
        quitarRetoma();
        const b = zona.querySelector('.btn'); b && b.focus();
        MECA.refrescarCabecera();
      }
    }
    mostrar();
    return () => { if (limpiar) limpiar(); MECA.teclaJuego = null; };
  }

  MECA.vistas.iniciacion = {
    titulo: 'Iniciación',
    render(main, p) { return p[0] ? leccion(main, p[0]) : mapa(main); }
  };
  MECA.iniciacion = { lista, generar, textoGenerado, MIN_SPRINT, DIFICULTAD, DESDE, nivelJuego, principiante, velLeccion };
})();
