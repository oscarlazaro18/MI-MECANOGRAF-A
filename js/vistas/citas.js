/* M12 · Citas y fragmentos breves (data/citas.js) con autor, procedencia, idioma y longitud.
   Se eligen por extensión e idioma, evitando repetir (o repitiendo la última). La atribución sale en el resultado. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos;
  const largo = c => c.texto.length < 120 ? 'corta' : c.texto.length < 220 ? 'media' : 'larga';
  let filtro = { largo: '', idioma: 'es', evitar: true }, ultima = null;
  function elegir(f = filtro, ses = A.sesiones()) {
    const l = D.citas.filter(c => (!f.largo || largo(c) === f.largo) && (!f.idioma || c.idioma === f.idioma));
    if (!l.length) return null;
    if (!f.evitar && ultima && l.includes(ultima)) return ultima;
    const usadas = new Set(ses.map(h => h.textoId));
    const nuevas = l.filter(c => !usadas.has(c.id));
    return U.pick(nuevas.length ? nuevas : l);
  }
  function vista(main, cabecera, enlazar) {
    main.innerHTML = `<section class="band stage pegado"><div class="wrap">${cabecera('citas')}
      <div class="controles"><span class="lbl">Longitud:</span><div class="chips" id="cLar">${[['', 'Todas'], ['corta', 'Cortas'], ['media', 'Medias'], ['larga', 'Largas']].map(([k, t]) => `<button class="chip" data-l="${k}" aria-pressed="${filtro.largo === k}">${t}</button>`).join('')}</div>
        <span class="sep"></span><select id="cIdi" aria-label="Idioma"><option value="es">Español</option><option value="en"${filtro.idioma === 'en' ? ' selected' : ''}>Inglés</option></select>
        <label class="sw" style="color:var(--b-mute);font-size:14px"><input type="checkbox" id="cEvi"${filtro.evitar ? ' checked' : ''}> Evitar las ya escritas</label></div>
      <div id="cSes"></div></div></section>`;
    enlazar(main);
    let quitar = null;
    const empezar = () => {
      const c = elegir(); ultima = c; quitar && quitar();
      if (!c) { U.$('#cSes', main).innerHTML = '<p class="mute">No hay citas con este filtro.</p>'; return; }
      quitar = MECA.sesionTexto(U.$('#cSes', main), {
        texto: c.texto, titulo: 'Cita', sub: `— ${U.esc(c.autor)}, ${U.esc(c.fuente)}`, notaFin: `Cita de ${U.esc(c.autor)} (${U.esc(c.fuente)}).`,
        meta: { seccion: 'practica', modo: 'cita', textoId: c.id, titulo: 'Cita: ' + c.autor, idioma: c.idioma }, siguiente: empezar
      });
    };
    main.querySelectorAll('#cLar .chip').forEach(b => b.onclick = () => { filtro.largo = b.dataset.l; main.querySelectorAll('#cLar .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); empezar(); });
    U.$('#cIdi', main).onchange = e => { filtro.idioma = e.target.value; empezar(); };
    U.$('#cEvi', main).onchange = e => { filtro.evitar = e.target.checked; };
    empezar();
    return () => quitar && quitar();
  }
  MECA.citas = { vista, elegir, largo };
})();
