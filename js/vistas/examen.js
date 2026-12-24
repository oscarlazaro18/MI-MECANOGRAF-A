/* Modo examen: pruebas cronometradas con textos de tus temas, sin pausa. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos, VU = () => MECA.vistaUtil;
  let dur = 1, sinRetroceso = false, temas = null, idioma = 'es';

  /* R02: examen en inglés con textos propios (data/textos-en.js); marcas separadas por idioma del texto.
     El teclado sigue siendo el español y el curso no cambia. */
  function textoIngles(minutos) {
    const l = U.barajar(D.textosEn.slice()), necesario = minutos * 700; let txt = '';
    while (txt.length < necesario && l.length) txt += (txt ? ' ' : '') + l.map(t => U.limpiarTexto(t.texto)).join(' ');
    return { txt, ids: l.map(t => t.id) };
  }
  function textoExamen(minutos, ts) {
    if (idioma === 'en') return textoIngles(minutos);
    const usados = A.sesiones().filter(s => s.seccion === 'examen').slice(-10).flatMap(s => s.textos || []);
    let lista = U.barajar(MECA.gen.textos(ts.length ? ts : null));
    lista = lista.filter(t => !usados.includes(t.id)).concat(lista.filter(t => usados.includes(t.id)));
    const necesario = minutos * 700; let txt = '', ids = [];
    for (const t of lista) { if (txt.length >= necesario) break; txt += (txt ? ' ' : '') + U.limpiarTexto(t.texto); ids.push(t.id); }
    while (txt.length < necesario && lista.length) txt += ' ' + U.limpiarTexto(U.pick(lista).texto);
    return { txt, ids };
  }

  const grupo = s => s.modo + (s.borrado === 'no' ? ' sin retroceso' : '') + (s.idioma === 'en' ? ' · inglés' : '') + (s.v ? '' : ' (antiguo)');

  MECA.vistas.examen = {
    titulo: 'Modo examen',
    /* Lo llama Práctica (js/vistas/practica.js) con su cabecera de pestañas */
    render(main, params, cabecera, enlazar) {
      if (temas === null) temas = A.get('gustos', []).filter(id => D.textos[id]);
      const durs = (D.config.examen || {}).duraciones || [1, 3, 5];
      const previos = () => A.sesiones().filter(s => s.seccion === 'examen');
      main.innerHTML = `<section class="band stage pegado"><div class="wrap">
        ${cabecera ? cabecera('examen') : '<div class="vista-hd"><div><h1>Modo examen</h1><p>Una prueba cronometrada para medirte: texto nuevo de tus temas, sin pausa. El resultado se guarda en tu historial como examen.</p></div></div>'}
        <div id="xConf">
          <div class="controles"><span class="lbl">Duración:</span><div class="chips" id="xDur">${durs.map(d => `<button class="chip" data-d="${d}" aria-pressed="${dur === d}">${d} min</button>`).join('')}</div>
          <span class="sep"></span><label class="sw" style="color:var(--b-mute)"><input type="checkbox" id="xBack"${sinRetroceso ? ' checked' : ''}> Sin retroceso (no se puede borrar)</label></div>
          <div class="controles"><span class="lbl">Idioma del texto:</span><div class="chips" id="xIdi">${[['es', 'Español'], ['en', 'Inglés']].map(([k, t]) => `<button class="chip" data-i="${k}" aria-pressed="${idioma === k}">${t}</button>`).join('')}</div></div>
          <div class="controles"><span class="lbl">Temas:</span><div class="chips" id="xTemas">${VU().chipsTemas(temas)}</div></div>
          <div class="acts" style="margin:4px 0 20px"><button class="btn" id="xGo">Empezar examen</button></div>
        </div>
        <div id="xEsc"></div></div></section>
        <section class="band"><div class="wrap"><h2>Tus exámenes</h2><div id="xHist"></div></div></section>`;
      const pintarHist = () => {
        const p = previos();
        if (!p.length) { U.$('#xHist', main).innerHTML = '<p class="mute">Aún no has hecho ningún examen.</p>'; return; }
        /* B05: con y sin retroceso, y los registros antiguos sin esos datos, no compiten entre sí */
        const porDur = {}; p.forEach(s => { const g = grupo(s); (porDur[g] = porDur[g] || []).push(s); });
        U.$('#xHist', main).innerHTML = `<div class="tiles">${Object.entries(porDur).map(([m, l]) => `<div class="tile hi"><b>${Math.max(...l.map(s => s.ppm))}</b><span>Mejor en ${U.esc(m)} · media ${Math.round(U.media(l.map(s => s.ppm)))} ppm</span></div>`).join('')}</div>
          <div class="tabla"><table><thead><tr><th>Fecha</th><th>Duración</th><th>Ppm</th><th>Precisión</th><th>Errores</th></tr></thead><tbody>${p.slice(-15).reverse().map(s => `<tr><td>${U.fechaCorta(s.t)} ${U.hora(s.t)}</td><td>${U.esc(grupo(s))}</td><td class="n">${s.ppm}</td><td class="n">${U.num(s.prec, 1)}%</td><td class="n">${s.err}</td></tr>`).join('')}</tbody></table></div>`;
      };
      pintarHist();
      if (enlazar) enlazar(main);
      main.querySelectorAll('#xDur .chip').forEach(b => b.onclick = () => { dur = +b.dataset.d; main.querySelectorAll('#xDur .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); });
      U.$('#xBack', main).onchange = e => sinRetroceso = e.target.checked;
      main.querySelectorAll('#xIdi .chip').forEach(b => b.onclick = () => { idioma = b.dataset.i; main.querySelectorAll('#xIdi .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); });
      main.querySelectorAll('#xTemas .chip').forEach(b => b.onclick = () => {
        const id = b.dataset.tema;
        temas = id === '*' ? [] : temas.includes(id) ? temas.filter(x => x !== id) : [...temas, id];
        main.querySelectorAll('#xTemas .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.tema === '*' ? temas.length === 0 : temas.includes(c.dataset.tema)));
      });
      let esc;
      const empezar = () => {
        const { txt, ids } = textoExamen(dur, temas);
        U.$('#xConf', main).hidden = true;
        esc = VU().escenario(U.$('#xEsc', main), {
          modo: 'tiempo', duracion: dur * 60, texto: txt, retroceso: !sinRetroceso, pausable: false, inactividad: 0,
          fallo: MECA.alm.ajustes().modoFallo === 'parar' ? 'segundo' : MECA.alm.ajustes().modoFallo, etiqueta: 'Examen: escribe aquí',
          onReiniciar: () => { if (MECA.motorActivo) MECA.motorActivo.destruir(); U.$('#xEsc', main).innerHTML = ''; U.$('#xConf', main).hidden = false; U.$('#xGo', main).focus(); },
          onFin: res => {
            const ses = MECA.estad.registrar({ seccion: 'examen', modo: dur + ' min', titulo: 'Examen de ' + dur + ' min', textos: ids, longitud: dur >= 3 ? 'largo' : 'medio', idioma }, res);
            const V = MECA.validez, ant = ses ? previos().filter(s => s.id !== ses.id && V.clave(s) === V.clave(ses)) : [];
            const mejor = ant.length ? Math.max(...ant.map(s => s.ppm)) : 0, g = ses ? grupo(ses) : dur + ' min';
            const nota = !ses ? 'Demasiado corto: no se guarda.' : !ant.length ? `Es tu primer examen de este tipo (${g}): ya tienes una referencia.` : res.ppm > mejor ? `¡Superas tu mejor examen de ${g} (${mejor} ppm)!` : `Tu mejor examen de ${g} es de ${mejor} ppm; la media, ${Math.round(U.media(ant.map(s => s.ppm)))} ppm.`;
            VU().mostrarResultado(esc, res, { titulo: 'ppm en el examen', nota: nota + (ses && MECA.ahorro ? MECA.ahorro.frase(res.ppm) : ''), facts: sinRetroceso ? [['Modo', 'sin retroceso']] : [], botones: '<button class="btn" data-a="otro">Otro examen</button>' + (ses && MECA.informe && MECA.informe.vale(ses) ? `<a class="btn alt" href="#/informe/${ses.id}">Informe imprimible</a>` : '') + '<a class="btn alt" href="#/evolucion">Ver evolución</a><a class="btn alt" href="#/fallos">Practicar mis fallos</a>' });
            if (MECA.ahorro) MECA.ahorro.enlazar(esc.res);
            esc.res.querySelector('[data-a=otro]').onclick = () => { U.$('#xEsc', main).innerHTML = ''; U.$('#xConf', main).hidden = false; U.$('#xGo', main).focus(); };
            pintarHist();
          }
        });
        esc.motor.foco();
      };
      U.$('#xGo', main).onclick = empezar;
    }
  };
})();
