/* Historias: texto largo interactivo y ramificado. Cada tramo (unos 2 minutos de escritura)
   termina con 2-3 opciones para decidir cómo sigue. Se guarda dónde vas para seguir otro día. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos, VU = () => MECA.vistaUtil;
  const prog = () => MECA.progreso.get();
  const guardarH = (id, h) => { const p = prog(); p.historias[id] = h; MECA.progreso.guardar(p); };
  const finales = h => Object.entries(h.nodos).filter(([, n]) => n.fin);

  /* Desde el 18/12/2026 «Crea historias» es una pestaña de Práctica (#/practica/historias).
     Las direcciones viejas #/historias/... se redirigen en js/app.js. */
  const BASE = '#/practica/historias';
  function lista(main, cabecera, enlazar) {
    const gustos = A.get('gustos', []);
    const todas = Object.values(D.historias);
    const tuyas = todas.filter(h => !gustos.length || h.temas.some(t => gustos.includes(t)));
    const otras = todas.filter(h => !tuyas.includes(h));
    const tarjeta = h => {
      const p = prog().historias[h.id], nf = finales(h).length;
      const tm = h.temas.map(t => D.temas.find(x => x.id === t)).filter(Boolean);
      const estado = p && p.nodo ? (h.nodos[p.nodo]?.fin ? 'Terminada' : `En curso · tramo ${p.camino.length + 1}`) : 'Sin empezar';
      return `<a class="historia" href="${BASE}/${h.id}"><span class="h-temas">${tm.map(t => t.icono + ' ' + U.esc(t.nombre)).join(' · ')}</span><b>${U.esc(h.titulo)}</b><p>${U.esc(h.resumen)}</p>
        <small>${estado} · Finales descubiertos: ${(p?.finales || []).length} de ${nf}</small></a>`;
    };
    main.innerHTML = `<section class="band oscuro"><div class="wrap${cabecera ? ' pr-wrap' : ''}">
      ${cabecera ? cabecera('historias') : `<div class="saludo">${MECA.miPulpo({ animo: 'feliz' })}<div><h1>Crea historias</h1><p class="mute">Escribe una historia y tú decides cómo sigue. Cada una tiene varios finales: ¿los descubrirás todos?</p></div></div>`}
      <h2 class="bloque-tit">${gustos.length ? 'De tus temas' : 'Todas las historias'}</h2><div class="historias">${tuyas.map(tarjeta).join('') || '<p class="mute">Todavía no hay historias de tus temas. Mira las demás o añade temas en tu perfil.</p>'}</div>
      ${otras.length ? `<h2 class="bloque-tit">Otras historias</h2><div class="historias">${otras.map(tarjeta).join('')}</div>` : ''}
      </div></section>`;
    if (enlazar) enlazar(main);
  }

  function jugar(main, id) {
    const h = D.historias[id]; if (!h) { location.replace(BASE); return; }
    let p = prog().historias[id] || { nodo: h.inicio, camino: [], finales: [] };
    if (!h.nodos[p.nodo]) p = { nodo: h.inicio, camino: [], finales: p.finales || [] };
    main.innerHTML = `<section class="band stage pegado"><div class="wrap">
      <p><a class="mute" href="${BASE}">← Todas las historias</a></p>
      <div class="titulo-texto"><h3>${U.esc(h.titulo)}</h3><span class="mute" style="font-size:14px" id="hEst"></span></div>
      <div id="hPrevio"></div><div id="hZona"></div></div></section>`;
    let esc, quitar = null;
    const zona = U.$('#hZona', main);
    function pintarEst() { U.$('#hEst', main).textContent = `Tramo ${p.camino.length + 1} · finales descubiertos: ${p.finales.length} de ${finales(h).length}`; }
    function mostrarFinal(n) {
      zona.innerHTML = `<div class="final"><div class="saludo">${MECA.miPulpo({ animo: 'animo', clase: 'bota' })}<div><p class="mute">Final ${p.finales.indexOf(p.nodo) + 1} de ${finales(h).length} descubierto</p><h2>${U.esc(n.final || 'Fin')}</h2>
        <p>${p.finales.length < finales(h).length ? 'Hay más finales por descubrir. ¿Pruebas otro camino?' : '¡Has descubierto todos los finales de esta historia!'}</p>
        <div class="acts"><button class="btn" data-a="otra">Empezar otra vez</button><a class="btn alt" href="${BASE}">Elegir otra historia</a></div></div></div></div>`;
      zona.querySelector('[data-a=otra]').onclick = () => { p = { nodo: h.inicio, camino: [], finales: p.finales }; guardarH(id, p); tramo(); };
      zona.querySelector('.btn').focus();
    }
    function opciones(n) {
      zona.innerHTML = `<div class="decision"><h3>¿Cómo sigue la historia?</h3><div class="opciones">${n.opciones.map((o, i) => `<button class="opcion-h" data-i="${i}"><kbd>${i + 1}</kbd><span>${U.esc(o.etiqueta)}</span></button>`).join('')}</div><p class="mute" style="font-size:14px">Pulsa ${n.opciones.map((_, i) => i + 1).join(', ')} o haz clic.</p></div>`;
      const elegir = i => { const o = n.opciones[i]; if (!o) return; MECA.teclaJuego = null; p.camino.push({ nodo: p.nodo, eleccion: o.etiqueta }); p.nodo = o.va; guardarH(id, p); tramo(); };
      zona.querySelectorAll('[data-i]').forEach(b => b.onclick = () => elegir(+b.dataset.i));
      zona.querySelector('[data-i]').focus();
      MECA.teclaJuego = e => { if (/^[1-3]$/.test(e.key)) { e.preventDefault(); elegir(+e.key - 1); } };
    }
    function tramo() {
      MECA.teclaJuego = null;
      const n = h.nodos[p.nodo];
      pintarEst();
      const ult = p.camino[p.camino.length - 1];
      U.$('#hPrevio', main).innerHTML = ult ? `<p class="eleccion">Elegiste: <b>${U.esc(ult.eleccion)}</b></p>` : '';
      zona.innerHTML = '';
      esc = VU().escenario(zona, {
        modo: 'texto', texto: n.texto, onReiniciar: tramo,
        onFin: res => {
          MECA.estad.registrar({ seccion: 'historia', modo: id, titulo: h.titulo, longitud: 'largo' }, res);
          MECA.refrescarCabecera();
          if (n.fin) { if (!p.finales.includes(p.nodo)) p.finales.push(p.nodo); guardarH(id, p); MECA.sonido.fin(); }
          VU().mostrarResultado(esc, res, { titulo: 'ppm en este tramo', botones: `<button class="btn" data-a="seguir">${n.fin ? 'Ver el final' : 'Decidir cómo sigue'} (Intro)</button><button class="btn alt" data-a="rep">Repetir el tramo</button>` });
          const seguir = () => { MECA.teclaJuego = null; n.fin ? mostrarFinal(n) : opciones(n); };
          esc.res.querySelector('[data-a=seguir]').onclick = seguir;
          esc.res.querySelector('[data-a=rep]').onclick = tramo;
          MECA.teclaJuego = e => { if (e.key === 'Enter' && !e.target.matches('button,a')) { e.preventDefault(); seguir(); } };
        }
      });
      esc.motor.foco();
    }
    if (h.nodos[p.nodo].fin && p.finales.includes(p.nodo) && p.camino.length) mostrarFinal(h.nodos[p.nodo]); else tramo();
    return () => { MECA.teclaJuego = null; };
  }

  MECA.vistas.historias = {
    titulo: 'Crea historias',
    /* Lo llama Práctica (js/vistas/practica.js) con su cabecera de pestañas */
    render(main, params, cabecera, enlazar) { return params[0] ? jugar(main, params[0]) : lista(main, cabecera, enlazar); }
  };
})();
