/* Práctica: textos por tema (entrada principal), ejercicios rápidos y Mis textos. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos, VU = () => MECA.vistaUtil;
  const LONG = { corto: 'Corto', medio: 'Medio', largo: 'Largo' };
  const RAPIDOS = [['palabras', 'Palabras'], ['frases', 'Frases'], ['acentos', 'Tildes y ñ'], ['numeros', 'Números y signos'], ['codigo', 'Código']];
  const LENS = [['t15', '15 s'], ['t30', '30 s'], ['t60', '1 min'], ['t120', '2 min'], ['t300', '5 min'], ['w10', '10 palabras'], ['w25', '25 palabras'], ['w50', '50 palabras'], ['w100', '100 palabras']];
  let filtroTemas = null, filtroLong = '';

  function cabecera(tab) {
    return `<div class="vista-hd"><div><h1>Práctica</h1><p>Textos largos de tus temas para ganar velocidad y resistencia, ejercicios rápidos para calentar y tus propios apuntes.</p></div></div>
      <div class="pestanas" role="tablist">
        <button role="tab" aria-selected="${tab === 'textos'}" data-tab="">Textos por tema</button>
        <button role="tab" aria-selected="${tab === 'rapidos'}" data-tab="rapidos">Ejercicios rápidos</button>
        <button role="tab" aria-selected="${tab === 'mistextos'}" data-tab="mistextos">Mis textos</button></div>`;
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
          const best = ses && marcasPrevias !== null && res.ppm > marcasPrevias && marcasPrevias > 0;
          VU().mostrarResultado(esc, res, {
            titulo: best ? '¡Nueva mejor marca en este texto!' : 'palabras por minuto',
            facts: [['Texto', res.completo ? 'completo' : Math.round(res.chars / U.limpiarTexto(op.texto).length * 100) + '%']],
            nota: res.ks < 10 ? 'Sesión demasiado corta: no se guarda en tu historial.' : '',
            botones: (op.siguiente ? '<button class="btn" data-a="sig">Siguiente texto</button>' : '') + '<button class="btn alt" data-a="rep">Repetir</button>' + (op.volver ? `<a class="btn alt" href="${op.volver}">Elegir otro</a>` : '') + '<a class="btn alt" href="#/fallos">Practicar mis fallos</a>'
          });
          esc.res.querySelector('[data-a=rep]').onclick = empezar;
          const s = esc.res.querySelector('[data-a=sig]'); if (s) s.onclick = op.siguiente;
        }
      });
      esc.motor.foco();
    };
    const marcasPrevias = op.meta.textoId ? (marcas()[op.meta.textoId] || 0) : null;
    cont.innerHTML = `<div class="titulo-texto"><h3>${U.esc(op.titulo)}</h3><span class="mute" style="font-size:14px">${op.sub || ''}</span></div><div class="esc"></div>`;
    empezar();
    const tecla = e => { if (MECA.atajo.es(e) && esc && esc.res.innerHTML && op.siguiente && !e.target.matches('input,textarea')) { e.preventDefault(); op.siguiente(); } };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }
  MECA.sesionTexto = sesionTexto;

  function vistaTextos(main) {
    if (filtroTemas === null) filtroTemas = A.get('gustos', []).filter(id => D.textos[id]);
    main.innerHTML = `<section class="band oscuro"><div class="wrap">${cabecera('textos')}
      <div class="controles"><span class="lbl">Temas:</span><div class="chips" id="pTemas">${VU().chipsTemas(filtroTemas)}</div></div>
      <div class="controles"><span class="lbl">Longitud:</span><div class="chips" id="pLong">${[['', 'Todas'], ['corto', 'Cortos'], ['medio', 'Medios'], ['largo', 'Largos']].map(([k, l]) => `<button class="chip" data-l="${k}" aria-pressed="${filtroLong === k}">${l}</button>`).join('')}</div>
      <span class="sep"></span><button class="btn" id="pAzar">Uno al azar</button></div>
      <div class="lista-textos" id="pLista"></div></div></section>`;
    enlazarPestanas(main);
    const pintar = () => {
      const m = marcas();
      const l = MECA.gen.textos(filtroTemas, filtroLong);
      U.$('#pLista', main).innerHTML = l.length ? l.map(t => {
        const tm = D.temas.find(x => x.id === t.tema) || {};
        return `<a class="ltexto" href="#/practica/texto/${t.id}"><b>${U.esc(t.titulo)}</b><small>${tm.icono || ''} ${U.esc(tm.nombre || '')} · ${LONG[t.longitud] || ''} · ${U.limpiarTexto(t.texto).split(' ').length} palabras</small>${m[t.id] ? `<span class="hecho">✓ Mejor marca: ${m[t.id]} ppm</span>` : ''}</a>`;
      }).join('') : '<p class="mute">No hay textos con este filtro.</p>';
    };
    main.querySelectorAll('#pTemas .chip').forEach(b => b.onclick = () => {
      const id = b.dataset.tema;
      if (id === '*') filtroTemas = []; else filtroTemas = filtroTemas.includes(id) ? filtroTemas.filter(x => x !== id) : [...filtroTemas, id];
      main.querySelectorAll('#pTemas .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.tema === '*' ? filtroTemas.length === 0 : filtroTemas.includes(c.dataset.tema)));
      pintar();
    });
    main.querySelectorAll('#pLong .chip').forEach(b => b.onclick = () => { filtroLong = b.dataset.l; main.querySelectorAll('#pLong .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); pintar(); });
    U.$('#pAzar', main).onclick = () => { const t = MECA.gen.elegirTexto(filtroTemas, filtroLong, recientes()); if (t) location.hash = '#/practica/texto/' + t.id; };
    pintar();
  }
  const recientes = () => A.sesiones().slice(-30).map(s => s.textoId).filter(Boolean);

  function vistaTexto(main, id) {
    const t = Object.values(D.textos).flat().find(x => x.id === id);
    if (!t) { location.replace('#/practica'); return; }
    const tm = D.temas.find(x => x.id === t.tema) || {};
    main.innerHTML = `<section class="band stage pegado"><div class="wrap"><p><a href="#/practica" class="mute">← Todos los textos</a></p><div id="pSes"></div></div></section>`;
    return sesionTexto(U.$('#pSes', main), {
      texto: t.texto, titulo: t.titulo, sub: `${tm.icono || ''} ${U.esc(tm.nombre || '')} · ${LONG[t.longitud] || ''}`,
      meta: { seccion: 'practica', modo: 'texto', tema: t.tema, textoId: t.id, titulo: t.titulo, longitud: t.longitud },
      volver: '#/practica',
      siguiente: () => { const n = MECA.gen.elegirTexto(filtroTemas && filtroTemas.length ? filtroTemas : [t.tema], '', recientes().concat(t.id)); location.hash = '#/practica/texto/' + n.id; }
    });
  }

  function vistaRapidos(main) {
    const S = A.ajustes();
    main.innerHTML = `<section class="band stage pegado"><div class="wrap">${cabecera('rapidos')}
      <div class="controles"><div class="chips" id="rModos">${RAPIDOS.map(([k, l]) => `<button class="chip" data-m="${k}" aria-pressed="${S.rapMode === k}">${l}</button>`).join('')}</div>
      <span class="sep"></span><select id="rLen" aria-label="Duración">${LENS.map(([k, l]) => `<option value="${k}"${S.rapLen === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
      <label class="sw" style="color:var(--b-mute);font-size:14px"><input type="checkbox" id="rCaps"${S.caps ? ' checked' : ''}> Mayúsculas</label>
      <label class="sw" style="color:var(--b-mute);font-size:14px"><input type="checkbox" id="rPunct"${S.punct ? ' checked' : ''}> Signos</label></div>
      <div id="rEsc"></div></div></section>`;
    enlazarPestanas(main);
    let esc, ultimas = null;
    const empezar = (repetir) => {
      const S = A.ajustes(); if (!RAPIDOS.some(r => r[0] === S.rapMode)) S.rapMode = 'palabras';
      const isT = S.rapLen[0] === 't', n = +S.rapLen.slice(1);
      const gen = MECA.gen.flujo(S.rapMode, S);
      let texto = null;
      if (!isT) { texto = repetir && ultimas ? ultimas : Array.from({ length: n }, gen).join(' '); }
      ultimas = texto;
      esc = VU().escenario(U.$('#rEsc', main), {
        modo: isT ? 'tiempo' : 'texto', duracion: n, generador: isT ? gen : null, texto, pausable: false, inactividad: 0,
        mostrarProgreso: !isT, onReiniciar: () => empezar(),
        onFin: res => {
          MECA.estad.registrar({ seccion: 'practica', modo: S.rapMode, titulo: RAPIDOS.find(r => r[0] === S.rapMode)[1] }, res);
          VU().mostrarResultado(esc, res, { botones: '<button class="btn" data-a="sig">Siguiente</button>' + (texto ? '<button class="btn alt" data-a="rep">Repetir este texto</button>' : '') + '<a class="btn alt" href="#/fallos">Practicar mis fallos</a>' });
          esc.res.querySelector('[data-a=sig]').onclick = () => empezar();
          const r = esc.res.querySelector('[data-a=rep]'); if (r) r.onclick = () => empezar(true);
        }
      });
      esc.motor.foco();
    };
    main.querySelectorAll('#rModos .chip').forEach(b => b.onclick = () => { const S = A.ajustes(); S.rapMode = b.dataset.m; A.guardarAjustes(S); main.querySelectorAll('#rModos .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); empezar(); });
    U.$('#rLen', main).onchange = e => { const S = A.ajustes(); S.rapLen = e.target.value; A.guardarAjustes(S); empezar(); };
    U.$('#rCaps', main).onchange = e => { const S = A.ajustes(); S.caps = e.target.checked; A.guardarAjustes(S); empezar(); };
    U.$('#rPunct', main).onchange = e => { const S = A.ajustes(); S.punct = e.target.checked; A.guardarAjustes(S); empezar(); };
    empezar();
    const tecla = e => { if (MECA.atajo.es(e) && esc && esc.res.innerHTML && !e.target.matches('input,textarea,select')) { e.preventDefault(); empezar(); } };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }

  function vistaMisTextos(main) {
    const partes = () => A.get('mistextos', '').split(/\n\s*\n/).map(t => t.trim()).filter(Boolean);
    main.innerHTML = `<section class="band oscuro"><div class="wrap">${cabecera('mistextos')}
      <div class="grid2"><div><h3>Tus textos</h3><div class="lista-textos" id="mLista" style="grid-template-columns:1fr"></div></div>
      <div class="f"><label for="mTa" style="color:var(--b-mute)">Pega aquí apuntes, definiciones o lo que quieras practicar. Separa cada texto con una línea en blanco.</label><textarea id="mTa" style="min-height:260px;background:var(--b-card);border-color:var(--b-line);color:var(--b-ink)"></textarea><p class="note" style="color:#a9abb2">Se guarda solo, en tu perfil. Practicar con tus apuntes es una forma de repasar mientras ganas velocidad.</p></div></div>
      </div></section><section class="band stage pegado" id="mSesWrap" hidden><div class="wrap" id="mSes"></div></section>`;
    enlazarPestanas(main);
    const ta = U.$('#mTa', main); ta.value = A.get('mistextos', '');
    let quitar = null;
    const pintar = () => {
      const p = partes();
      U.$('#mLista', main).innerHTML = p.length ? p.map((t, i) => `<button class="ltexto" data-i="${i}"><b>${U.esc(t.slice(0, 60))}${t.length > 60 ? '…' : ''}</b><small>${t.split(/\s+/).length} palabras</small></button>`).join('') : '<p class="mute">Aún no has añadido textos. Escribe o pega uno en el cuadro.</p>';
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
    pintar();
    return () => quitar && quitar();
  }

  MECA.vistas.practica = {
    titulo: 'Práctica',
    render(main, p) {
      if (p[0] === 'texto') return vistaTexto(main, p[1]);
      /* M08: práctica con las palabras del último intento (cada una 3 veces) */
      if (p[0] === 'intento' && MECA.palabrasIntento && MECA.palabrasIntento.length) {
        const w = [...new Set(MECA.palabrasIntento)], texto = U.barajar(w.concat(w, w)).join(' ');
        main.innerHTML = `<section class="band stage pegado"><div class="wrap"><p><a href="#/practica" class="mute">← Práctica</a></p><div id="pSes"></div></div></section>`;
        return sesionTexto(U.$('#pSes', main), { texto, titulo: 'Las palabras de tu último intento', meta: { seccion: 'practica', modo: 'intento', titulo: 'Palabras del intento' } });
      }
      if (p[0] === 'rapidos') return vistaRapidos(main);
      if (p[0] === 'mistextos') return vistaMisTextos(main);
      return vistaTextos(main);
    }
  };
})();
