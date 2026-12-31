/* Práctica: textos en carpetas por tema + «Texto al azar» (entrada principal), ejercicios rápidos,
   Mis textos, Libros, Citas, Crea historias (desde el 18/12/2026, js/vistas/historias.js) y Examen (desde el 19/12/2026, js/vistas/examen.js). Los temas se eligen solo en Perfil (16/12/2026). */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos, VU = () => MECA.vistaUtil;
  const LONG = { corto: 'Corto', medio: 'Medio', largo: 'Largo' };
  const RAPIDOS = [['palabras', 'Palabras'], ['inventadas', 'Inventadas'], ['frases', 'Frases'], ['acentos', 'Tildes y ñ'], ['numeros', 'Números y signos'], ['cifras', 'Solo cifras'], ['codigo', 'Código'], ['alfabeto', 'Alfabeto']];
  const LENGUAJES = [['js', 'JavaScript'], ['html', 'HTML'], ['py', 'Python']];
  const PCTS = [0, 10, 20, 50];
  /* Fase 2: K08 (porcentajes y repeticiones), K10 (lenguaje), K11 (cifras), O02 (alfabeto), M05/M06 (retos) */
  const sel = (id, l, v, et) => `<label class="sw" style="color:var(--b-mute);font-size:14px">${et} <select id="${id}">${l.map(([k, t]) => `<option value="${k}"${String(v) === String(k) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  function retoDe(S) {
    if (S.reto === 'perfecta' || S.reto === 'sinfallos') return { tipo: S.reto };
    if (S.reto === 'min-prec') return { tipo: 'minimos', prec: 95 };
    if (S.reto === 'min-ppm') return { tipo: 'minimos', ppm: MECA.ritmo ? MECA.ritmo.metaPpm() : 30 };
    return null;
  }
  const LENS = [['t15', '15 s'], ['t30', '30 s'], ['t60', '1 min'], ['t120', '2 min'], ['t300', '5 min'], ['w10', '10 palabras'], ['w25', '25 palabras'], ['w50', '50 palabras'], ['w100', '100 palabras']];
  /* Carpeta abierta (se recuerda al volver de un texto) */
  let abierta = null;

  /* Una frase bajo las pestañas para que se entienda qué es cada una */
  const QUE = {
    calentamiento: 'Un texto largo para entrar en calor, sin tiempo, sin velocidad ni precisión. Puedes corregir lo que quieras. No se guarda nada en tus estadísticas.',
    examen: 'Una prueba cronometrada para medirte: texto nuevo de tus temas, sin pausa. El resultado se guarda en tu historial como examen.',
    rapidos: 'Ejercicios cortos: palabras sueltas, frases, tildes, números… Elige uno y empieza a escribir.',
    mistextos: 'Escribe o pega tus propios textos (apuntes, recetas, lo que quieras) y practica con ellos.',
    libros: 'Un libro entero, párrafo a párrafo. Octavio recuerda por dónde vas para seguir otro día.',
    citas: 'Frases cortas con su autor. Al terminar una, sale otra distinta.',
    historias: 'Escribe una historia por partes y tú decides cómo sigue. Cada una tiene varios finales: ¿los descubrirás todos?'
  };
  function cabecera(tab) {
    return `<div class="pr-hd">${MECA.miPulpo({ animo: 'feliz', clase: 'mini' })}<div><h1>Práctica</h1><p class="mute">Elige un texto de tus temas o deja que Octavio lo elija por ti.</p></div></div>
      <div class="pestanas pr-tabs" role="tablist">
        <button role="tab" aria-selected="${tab === 'calentamiento'}" data-tab="calentamiento">🔥 Calentamiento</button>
        <button role="tab" aria-selected="${tab === 'examen'}" data-tab="examen">⏱️ Examen</button>
        <button role="tab" aria-selected="${tab === 'textos'}" data-tab="">📁 Textos</button>
        <button role="tab" aria-selected="${tab === 'rapidos'}" data-tab="rapidos">⚡ Ejercicios rápidos</button>
        <button role="tab" aria-selected="${tab === 'historias'}" data-tab="historias">✨ Crea historias</button>
        <button role="tab" aria-selected="${tab === 'mistextos'}" data-tab="mistextos">✍️ Mis textos</button>
        <button role="tab" aria-selected="${tab === 'libros'}" data-tab="libros">📖 Libros</button>
        <button role="tab" aria-selected="${tab === 'citas'}" data-tab="citas">💬 Citas</button></div>${QUE[tab] ? `<p class="pr-que mute">${QUE[tab]}</p>` : ''}`;
  }
  function enlazarPestanas(main) { main.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => location.hash = '#/practica' + (b.dataset.tab ? '/' + b.dataset.tab : '')); }
  /* Mejor marca por texto */
  function marcas() { const m = {}; A.sesiones().forEach(s => { if (s.textoId) m[s.textoId] = Math.max(m[s.textoId] || 0, s.ppm); }); return m; }

  /* Ejecuta un texto con el motor dentro de cont. op: {texto, meta, titulo, sub, siguiente(), volver} */
  function sesionTexto(cont, op) {
    let esc;
    const empezar = () => {
      esc = VU().escenario(cont.querySelector('.esc'), {
        modo: 'texto', texto: op.texto, onReiniciar: empezar,
        onFin: res => {
          const ses = MECA.estad.registrar(op.meta, res);
          if (op.alTerminar) op.alTerminar(res, ses);
          const best = ses && marcasPrevias !== null && res.ppm > marcasPrevias && marcasPrevias > 0;
          VU().mostrarResultado(esc, res, {
            titulo: best ? '¡Nueva mejor marca en este texto!' : 'palabras por minuto',
            facts: [['Texto', res.completo ? 'completo' : Math.round(res.chars / U.limpiarTexto(op.texto).length * 100) + '%']],
            nota: (op.notaFin ? op.notaFin + ' ' : '') + (res.ks < 10 ? 'Sesión demasiado corta: no se guarda en tu historial.' : '') + (ses && MECA.ahorro ? MECA.ahorro.aviso(ses) : ''),
            botones: (op.siguiente ? '<button class="btn" data-a="sig">Siguiente texto</button>' : '') + '<button class="btn alt" data-a="rep">Repetir</button>' + (op.volver ? `<a class="btn alt" href="${op.volver}">Elegir otro</a>` : '') + '<a class="btn alt" href="#/fallos">Practicar mis fallos</a>'
          });
          esc.res.querySelector('[data-a=rep]').onclick = empezar;
          if (MECA.ahorro) MECA.ahorro.enlazar(esc.res);
          const s = esc.res.querySelector('[data-a=sig]'); if (s) s.onclick = op.siguiente;
        }
      });
      esc.motor.foco();
    };
    const marcasPrevias = op.meta.textoId ? (marcas()[op.meta.textoId] || 0) : null;
    cont.innerHTML = `<div class="titulo-texto"><h3>${U.esc(op.titulo)}</h3><span class="mute" style="font-size:14px">${op.sub || ''}</span></div><div class="esc"></div>`;
    cont.querySelector('.titulo-texto').appendChild(MECA.cuenta.interruptor(op.meta));
    empezar();
    const tecla = e => { if (MECA.atajo.es(e) && esc && esc.res.innerHTML && op.siguiente && !e.target.matches('input,textarea')) { e.preventDefault(); op.siguiente(); } };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }
  MECA.sesionTexto = sesionTexto;

  /* Textos ordenados en carpetas por tema (16/12/2026). Los temas se eligen solo en Perfil:
     aquí «Tus temas» van primero y el resto queda dentro de «Otros temas». */
  const gustos = () => A.get('gustos', []).filter(id => D.textos[id]);
  const palabras = t => U.limpiarTexto(t.texto).split(' ').length;
  function carpeta(tm, m) {
    const l = D.textos[tm.id] || [], hechos = l.filter(t => m[t.id]).length;
    const orden = { corto: 0, medio: 1, largo: 2 };
    const lista = l.slice().sort((x, y) => (orden[x.longitud] ?? 1) - (orden[y.longitud] ?? 1));
    return `<details class="carpeta" data-tema="${tm.id}"${abierta === tm.id ? ' open' : ''}><summary><span class="cp-ico" aria-hidden="true">${tm.icono || '📁'}</span><span class="cp-txt"><b>${U.esc(tm.nombre)}</b><small>${l.length} ${l.length === 1 ? 'texto' : 'textos'}${hechos ? ` · ${hechos} ${hechos === 1 ? 'hecho' : 'hechos'}` : ''}</small></span><span class="cp-flecha" aria-hidden="true"></span></summary>
      <div class="cp-lista">${lista.map(t => `<a class="cp-texto" href="#/practica/texto/${t.id}"><span class="cp-t">${U.esc(t.titulo)}</span><span class="cp-m">${LONG[t.longitud] || ''} · ${palabras(t)} palabras${m[t.id] ? ` <span class="hecho">✓ ${m[t.id]} ppm</span>` : ''}</span></a>`).join('')}
      <a class="cp-azar" href="#/practica/azar/${tm.id}">🎲 Uno al azar de ${U.esc(tm.nombre)}</a></div></details>`;
  }
  function vistaTextos(main) {
    const m = marcas(), g = gustos();
    const conTextos = D.temas.filter(t => (D.textos[t.id] || []).length);
    const tuyos = g.length ? conTextos.filter(t => g.includes(t.id)) : conTextos;
    const otros = g.length ? conTextos.filter(t => !g.includes(t.id)) : [];
    const nombres = tuyos.slice(0, 3).map(t => t.icono + ' ' + U.esc(t.nombre)).join(', ') + (tuyos.length > 3 ? ` y ${tuyos.length - 3} más` : '');
    const otrosAbierto = otros.some(t => t.id === abierta);
    main.innerHTML = `<section class="band oscuro"><div class="wrap pr-wrap">${cabecera('textos')}
      <div class="pr-azar"><a class="btn pr-azar-btn" href="#/practica/azar">🎲 Texto al azar</a><p class="mute">${g.length ? `De tus temas: ${nombres}.` : 'De todos los temas.'} <a href="#/perfil">Cambiar mis temas en Perfil</a></p></div>
      <h2 class="bloque-tit">${g.length ? 'Tus temas' : 'Todos los temas'}</h2>
      <div class="carpetas">${tuyos.map(t => carpeta(t, m)).join('')}</div>
      ${otros.length ? `<details class="pr-otros"${otrosAbierto ? ' open' : ''}><summary>Otros temas <span class="mute">(${otros.length})</span></summary><div class="carpetas">${otros.map(t => carpeta(t, m)).join('')}</div></details>` : ''}
      </div></section>`;
    enlazarPestanas(main);
    /* Solo una carpeta abierta a la vez: menos scroll */
    main.querySelectorAll('details.carpeta').forEach(d => d.addEventListener('toggle', () => {
      if (!d.open) { if (abierta === d.dataset.tema) abierta = null; return; }
      abierta = d.dataset.tema;
      main.querySelectorAll('details.carpeta[open]').forEach(o => { if (o !== d) o.open = false; });
      const r = d.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight * 0.6) d.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }
  const recientes = () => A.sesiones().slice(-30).map(s => s.textoId).filter(Boolean);
  /* #/practica/azar (de tus temas) o #/practica/azar/<tema> */
  function azar(tema) {
    const temas = tema && D.textos[tema] ? [tema] : gustos();
    const t = MECA.gen.elegirTexto(temas, '', recientes());
    location.replace(t ? '#/practica/texto/' + t.id + (tema ? '' : '/azar') : '#/practica');
  }

  function vistaTexto(main, id, deAzar) {
    const t = Object.values(D.textos).flat().find(x => x.id === id);
    if (!t) { location.replace('#/practica'); return; }
    if (!deAzar) abierta = t.tema;
    const tm = D.temas.find(x => x.id === t.tema) || {};
    main.innerHTML = `<section class="band stage pegado"><div class="wrap"><p><a href="#/practica" class="mute">← ${deAzar ? 'Práctica' : U.esc((tm.icono || '') + ' ' + (tm.nombre || 'Práctica'))}</a></p><div id="pSes"></div></div></section>`;
    return sesionTexto(U.$('#pSes', main), {
      texto: t.texto, titulo: t.titulo, sub: `${tm.icono || ''} ${U.esc(tm.nombre || '')} · ${LONG[t.longitud] || ''}`,
      meta: { seccion: 'practica', modo: 'texto', tema: t.tema, textoId: t.id, titulo: t.titulo, longitud: t.longitud },
      volver: '#/practica',
      siguiente: () => { const n = MECA.gen.elegirTexto(deAzar ? gustos() : [t.tema], '', recientes().concat(t.id)); location.hash = '#/practica/texto/' + n.id + (deAzar ? '/azar' : ''); }
    });
  }

  function vistaRapidos(main) {
    const S = A.ajustes();
    main.innerHTML = `<section class="band stage pegado"><div class="wrap">${cabecera('rapidos')}
      <div class="controles"><div class="chips" id="rModos">${RAPIDOS.map(([k, l]) => `<button class="chip" data-m="${k}" aria-pressed="${S.rapMode === k}">${l}</button>`).join('')}</div>
      <span class="sep"></span><select id="rLen" aria-label="Duración">${LENS.map(([k, l]) => `<option value="${k}"${S.rapLen === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
      ${sel('rCaps', PCTS.map(p => [p, p + ' %']), S.capsPct != null ? S.capsPct : S.caps ? 20 : 0, 'Mayúsculas')}
      ${sel('rPunct', PCTS.map(p => [p, p + ' %']), S.punctPct != null ? S.punctPct : S.punct ? 20 : 0, 'Signos')}
      ${sel('rRep', [[1, '×1'], [2, '×2'], [3, '×3']], S.repPalabra || 1, 'Repetir cada palabra')}
      <span id="rLenguaje"${S.rapMode === 'codigo' ? '' : ' hidden'}>${sel('rLeng', LENGUAJES, S.lenguaje || 'js', 'Lenguaje')}</span>
      <span id="rCifras"${S.rapMode === 'cifras' ? '' : ' hidden'}>${sel('rCifL', [[3, '3 cifras'], [4, '4 cifras'], [6, '6 cifras'], [8, '8 cifras']], S.cifrasLong || 4, 'Grupos de')}</span>
      <span id="rAlfa"${S.rapMode === 'alfabeto' ? '' : ' hidden'}>${sel('rAlfV', [['es', 'Español, con Ñ (27)'], ['az', 'A–Z (26)']], S.alfabeto || 'es', 'Variante')}</span>
      ${sel('rReto', [['', 'Ninguno'], ['perfecta', 'Palabra perfecta'], ['sinfallos', 'Sin fallos'], ['min-prec', 'Mínimo 95 % de precisión'], ['min-ppm', 'Mínimo: mi velocidad objetivo']], S.reto || '', 'Reto')}</div>
      <div id="rCta"></div><div id="rEsc"></div></div></section>`;
    enlazarPestanas(main);
    let esc, ultimas = null;
    const empezar = (repetir) => {
      const S = A.ajustes(); if (!RAPIDOS.some(r => r[0] === S.rapMode)) S.rapMode = 'palabras';
      const isT = S.rapLen[0] === 't', n = +S.rapLen.slice(1);
      const cta = U.$('#rCta', main); cta.innerHTML = '';
      if (S.rapMode === 'alfabeto') return alfabeto(S);
      cta.appendChild(MECA.cuenta.interruptor({ seccion: 'practica', modo: S.rapMode === 'codigo' ? 'codigo-' + (S.lenguaje || 'js') : S.rapMode }));
      const gen = MECA.gen.flujo(S.rapMode, S);
      let texto = null;
      if (!isT) { texto = repetir && ultimas ? ultimas : Array.from({ length: n }, gen).join(' '); }
      ultimas = texto;
      esc = VU().escenario(U.$('#rEsc', main), {
        modo: isT ? 'tiempo' : 'texto', duracion: n, generador: isT ? gen : null, texto, pausable: false, inactividad: 0,
        mostrarProgreso: !isT, onReiniciar: () => empezar(), reto: retoDe(S),
        onFin: res => {
          MECA.estad.registrar({ seccion: 'practica', modo: S.rapMode === 'codigo' ? 'codigo-' + (S.lenguaje || 'js') : S.rapMode, titulo: RAPIDOS.find(r => r[0] === S.rapMode)[1] }, res);
          VU().mostrarResultado(esc, res, { botones: '<button class="btn" data-a="sig">Siguiente</button>' + (texto ? '<button class="btn alt" data-a="rep">Repetir este texto</button>' : '') + '<a class="btn alt" href="#/fallos">Practicar mis fallos</a>' });
          esc.res.querySelector('[data-a=sig]').onclick = () => empezar();
          const r = esc.res.querySelector('[data-a=rep]'); if (r) r.onclick = () => empezar(true);
        }
      });
      esc.motor.foco();
    };
    /* O02: reto del alfabeto, con récord (menor tiempo) por variante; no cuenta para las marcas generales */
    const alfabeto = S => {
      const v = S.alfabeto === 'az' ? 'az' : 'es', nombre = v === 'es' ? 'Alfabeto con Ñ' : 'Alfabeto A–Z';
      esc = VU().escenario(U.$('#rEsc', main), {
        modo: 'texto', texto: MECA.gen.alfabeto(v === 'es'), pausable: false, inactividad: 0, onReiniciar: () => empezar(),
        onFin: res => {
          const ant = A.sesiones().filter(h => h.seccion === 'alfabeto' && h.modo === v && h.completo !== false);
          const rec = ant.length ? Math.min(...ant.map(h => h.sReal != null ? h.sReal : h.s)) : null;
          MECA.estad.registrar({ seccion: 'alfabeto', modo: v, titulo: nombre, completo: res.completo }, res);
          const t = res.sReal, nuevo = res.completo && res.err === 0 && (rec === null || t < rec);
          VU().mostrarResultado(esc, res, { titulo: 'ppm', facts: [['Tiempo exacto', U.num(t, 1) + ' s'], ['Récord ' + (v === 'es' ? 'con Ñ' : 'A–Z'), rec === null ? '–' : U.num(rec, 1) + ' s']],
            nota: nuevo ? `¡Nuevo récord en «${nombre}»! (solo cuenta sin errores)` : 'El récord del alfabeto va aparte y no cuenta para tu marca general.', botones: '<button class="btn" data-a="sig">Otra vez</button>' });
          esc.res.querySelector('[data-a=sig]').onclick = () => empezar();
        }
      });
      esc.motor.foco();
    };
    const guarda = (k, f) => e => { const S = A.ajustes(); S[k] = f(e.target.value); A.guardarAjustes(S); empezar(); };
    U.$('#rRep', main).onchange = guarda('repPalabra', Number);
    U.$('#rLeng', main).onchange = guarda('lenguaje', String);
    U.$('#rCifL', main).onchange = guarda('cifrasLong', Number);
    U.$('#rAlfV', main).onchange = guarda('alfabeto', String);
    U.$('#rReto', main).onchange = guarda('reto', String);
    main.querySelectorAll('#rModos .chip').forEach(b => b.onclick = () => { const S = A.ajustes(); S.rapMode = b.dataset.m; A.guardarAjustes(S); main.querySelectorAll('#rModos .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); ['codigo:rLenguaje', 'cifras:rCifras', 'alfabeto:rAlfa'].forEach(x => { const [m, id] = x.split(':'); U.$('#' + id, main).hidden = S.rapMode !== m; }); empezar(); });
    U.$('#rLen', main).onchange = e => { const S = A.ajustes(); S.rapLen = e.target.value; A.guardarAjustes(S); empezar(); };
    U.$('#rCaps', main).onchange = guarda('capsPct', Number);
    U.$('#rPunct', main).onchange = guarda('punctPct', Number);
    empezar();
    const tecla = e => { if (MECA.atajo.es(e) && esc && esc.res.innerHTML && !e.target.matches('input,textarea,select')) { e.preventDefault(); empezar(); } };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }

  function vistaMisTextos(main) {
    const partes = () => A.get('mistextos', '').split(/\n\s*\n/).map(t => t.trim()).filter(Boolean);
    main.innerHTML = `<section class="band oscuro"><div class="wrap">${cabecera('mistextos')}
      <div class="grid2 mt-grid"><div><h3>Tus textos</h3><div class="cp-lista mt-lista" id="mLista"></div></div>
      <div class="f"><label for="mTa" style="color:var(--b-mute)">Pega aquí apuntes, definiciones o lo que quieras practicar. Separa cada texto con una línea en blanco.</label><textarea id="mTa" style="min-height:170px;background:var(--b-card);border-color:var(--b-line);color:var(--b-ink)"></textarea><p class="note" style="color:var(--b-mute)">Se guarda solo, en tu perfil. Practicar con tus apuntes es una forma de repasar mientras ganas velocidad.</p></div></div>
      <details class="pr-otros mt-bib"${MECA.biblio.lista().length ? ' open' : ''}><summary>Añadir muchos textos de golpe <span class="mute">(biblioteca personal)</span></summary><div id="mBib"></div></details></div></section><section class="band stage pegado" id="mSesWrap" hidden><div class="wrap" id="mSes"></div></section>`;
    enlazarPestanas(main);
    const ta = U.$('#mTa', main); ta.value = A.get('mistextos', '');
    let quitar = null;
    const pintar = () => {
      const p = partes();
      U.$('#mLista', main).innerHTML = p.length ? p.map((t, i) => `<button class="cp-texto" data-i="${i}"><span class="cp-t">${U.esc(t.slice(0, 60))}${t.length > 60 ? '…' : ''}</span><span class="cp-m">${t.split(/\s+/).length} palabras</span></button>`).join('') : '<p class="mute">Aún no has añadido textos. Escribe o pega uno en el cuadro.</p>';
      main.querySelectorAll('#mLista [data-i]').forEach(b => b.onclick = () => abrir(+b.dataset.i));
    };
    const abrir = i => {
      const p = partes(); if (!p[i]) return;
      quitar && quitar();
      U.$('#mSesWrap', main).hidden = false;
      quitar = sesionTexto(U.$('#mSes', main), { texto: p[i], titulo: 'Mis textos · ' + (i + 1), meta: { seccion: 'practica', modo: 'mistextos', titulo: 'Mis textos' }, siguiente: p.length > 1 ? () => abrir((i + 1) % p.length) : null });
      U.$('#mSesWrap', main).scrollIntoView({ behavior: 'smooth' });
    };
    ta.addEventListener('input', () => { A.set('mistextos', ta.value); pintar(); });
    MECA.biblio.panel(U.$('#mBib', main), x => {
      quitar && quitar(); U.$('#mSesWrap', main).hidden = false;
      quitar = sesionTexto(U.$('#mSes', main), { texto: x.texto, titulo: x.titulo, meta: { seccion: 'practica', modo: 'mistextos', titulo: 'Biblioteca: ' + x.titulo } });
      U.$('#mSesWrap', main).scrollIntoView({ behavior: 'smooth' });
    });
    pintar();
    return () => quitar && quitar();
  }

  MECA.vistas.practica = {
    titulo: 'Práctica',
    render(main, p) {
      if (p[0] === 'texto') return vistaTexto(main, p[1], p[2] === 'azar');
      if (p[0] === 'azar') return azar(p[1]);
      /* M08: práctica con las palabras del último intento (cada una 3 veces) */
      if (p[0] === 'intento' && MECA.palabrasIntento && MECA.palabrasIntento.length) {
        const w = [...new Set(MECA.palabrasIntento)], texto = U.barajar(w.concat(w, w)).join(' ');
        main.innerHTML = `<section class="band stage pegado"><div class="wrap"><p><a href="#/practica" class="mute">← Práctica</a></p><div id="pSes"></div></div></section>`;
        return sesionTexto(U.$('#pSes', main), { texto, titulo: 'Las palabras de tu último intento', meta: { seccion: 'practica', modo: 'intento', titulo: 'Palabras del intento' } });
      }
      if (p[0] === 'rapidos') return vistaRapidos(main);
      if (p[0] === 'mistextos') return vistaMisTextos(main);
      if (p[0] === 'libros') return MECA.libros.vista(main, p.slice(1), cabecera, enlazarPestanas);
      if (p[0] === 'historias') return MECA.vistas.historias.render(main, p.slice(1), cabecera, enlazarPestanas);
      /* 19/12/2026: el Examen es una pestaña de Práctica (#/practica/examen); #/examen redirige en js/app.js */
      if (p[0] === 'calentamiento') return MECA.vistas.calentamiento.render(main, p.slice(1), cabecera, enlazarPestanas);
      if (p[0] === 'examen') return MECA.vistas.examen.render(main, p.slice(1), cabecera, enlazarPestanas);
      if (p[0] === 'citas') return MECA.citas.vista(main, cabecera, enlazarPestanas);
      return vistaTextos(main);
    }
  };
})();
