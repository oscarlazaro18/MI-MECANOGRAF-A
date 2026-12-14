/* Aprender › Intermedio (y base compartida con Avanzado): niveles con ejercicios que se
   aprueban por precisión y, si se indica, velocidad. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos, VU = () => MECA.vistaUtil;

  /* Texto de un ejercicio de Intermedio */
  function textoIntermedio(nv) {
    const G = MECA.gen;
    const n = nv.palabras || 30;
    const comunes = D.palabras.comunes || [];
    if (nv.letras) {
      let w = nv.lista ? nv.lista.split(' ') : G.palabrasCon(nv.letras, 2).filter(x => x.length <= 10);
      if (w.length < 5) w = w.concat(G.grupos(nv.letras, 20));
      return Array.from({ length: n }, () => U.pick(w)).join(' ');
    }
    if (nv.modo === 'tildes') {
      const t = G.palabrasQueContienen(['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü']);
      return Array.from({ length: n }, (_, i) => { let x = i % 2 ? U.pick(t) : U.pick(comunes); if (Math.random() < .25) x = U.cap(x); return x; }).join(' ');
    }
    if (nv.modo === 'puntuacion') {
      const out = []; let i = 0;
      while (out.length < n) {
        const frase = Array.from({ length: 3 + Math.floor(Math.random() * 4) }, () => U.pick(comunes));
        frase[0] = U.cap(frase[0]);
        const r = Math.random(), j = Math.floor(frase.length / 2);
        if (r < .25) { frase[0] = '¿' + frase[0]; frase[frase.length - 1] += '?'; }
        else if (r < .4) { frase[0] = '¡' + frase[0]; frase[frase.length - 1] += '!'; }
        else { frase[j - 1] += U.pick([',', ',', ';', ':']); frase[frase.length - 1] += '.'; }
        out.push(...frase); i++;
      }
      return out.join(' ');
    }
    if (nv.modo === 'numeros') return Array.from({ length: n }, (_, i) => i % 3 === 1 ? G.numero() : U.pick(comunes)).join(' ');
    return Array.from({ length: n }, () => U.pick(comunes)).join(' ');
  }

  /* Texto de un ejercicio de Avanzado */
  function textoAvanzado(nv) {
    const G = MECA.gen, temas = G.temasDeGustos();
    const recientes = A.sesiones().slice(-20).map(s => s.textoId).filter(Boolean);
    if (nv.modo === 'frases') {
      let f = G.frases(temas, nv.min, nv.max); if (f.length < nv.n) f = G.frases(null, nv.min, nv.max);
      return { texto: U.barajar(f).slice(0, nv.n).join(' ') };
    }
    if (nv.modo === 'tema') { const t = G.elegirTexto([nv.tema], '', recientes); return { texto: t.texto, textoId: t.id, titulo: t.titulo }; }
    let t = G.elegirTexto(temas, nv.longitud, recientes);
    return { texto: t.texto, textoId: t.id, titulo: t.titulo };
  }

  /* Vista genérica de niveles */
  function vistaNiveles(main, cursoId, params, op) {
    const curso = D.cursos[cursoId];
    if (!curso) { main.innerHTML = '<section class="band"><div class="wrap"><p>Falta el archivo de datos de este curso.</p></div></section>'; return; }
    const prog = () => MECA.progreso.get()[cursoId];
    const estado = id => prog()[id] || { aprobados: 0, intentos: 0, mejorPrec: 0, mejorPpm: 0 };
    const req = nv => `${nv.prec}% de precisión${nv.ppm ? ' y ' + nv.ppm + ' ppm' : ''}`;
    const sig = curso.niveles.find(nv => estado(nv.id).aprobados < nv.ejercicios) || curso.niveles[curso.niveles.length - 1];
    const nivelId = params[0];
    if (!nivelId) {
      main.innerHTML = `<section class="band oscuro mar"><div class="wrap">
        <div class="saludo">${MECA.pulpo({ animo: 'feliz' })}<div><h1>${U.esc(curso.titulo)}</h1><p class="mute">${U.esc(curso.descripcion)}</p>
        <div class="acts"><a class="btn" href="#/${cursoId}/${sig.id}">Seguir: ${U.esc(sig.titulo)}</a></div></div></div>
        <div class="niveles">${curso.niveles.map((nv, i) => {
          const e = estado(nv.id), ok = e.aprobados >= nv.ejercicios;
          return `<a class="nivel${ok ? ' hecho' : ''}${nv.id === sig.id ? ' sig' : ''}" href="#/${cursoId}/${nv.id}"><span class="nivel-n">${i + 1}</span><div><b>${U.esc(nv.titulo)}</b><p>${U.esc(nv.ayuda || '')}</p><small>Para superarlo: ${nv.ejercicios} ejercicios con ${req(nv)}</small></div>
            <div class="nivel-prog" aria-label="${Math.min(e.aprobados, nv.ejercicios)} de ${nv.ejercicios} aprobados">${Array.from({ length: nv.ejercicios }, (_, k) => `<i class="${k < e.aprobados ? 'on' : ''}"></i>`).join('')}${ok ? '<span class="ok">✓ Superado</span>' : ''}</div></a>`;
        }).join('')}</div></div></section>`;
      return;
    }
    const idx = curso.niveles.findIndex(n => n.id === nivelId);
    if (idx < 0) { location.replace('#/' + cursoId); return; }
    const nv = curso.niveles[idx];
    main.innerHTML = `<section class="band stage pegado"><div class="wrap">
      <p><a class="mute" href="#/${cursoId}">← ${U.esc(curso.titulo)}</a></p>
      <div class="titulo-texto"><h3>Nivel ${idx + 1}: ${U.esc(nv.titulo)}</h3><span class="mute" id="nvEst" style="font-size:14px"></span></div>
      <p class="mute" style="margin-bottom:6px">${U.esc(nv.ayuda || '')} Para aprobar: ${req(nv)}.</p>
      <div id="nvEsc"></div></div></section>`;
    const pintarEst = () => { const e = estado(nv.id); U.$('#nvEst', main).textContent = `Aprobados: ${Math.min(e.aprobados, nv.ejercicios)} de ${nv.ejercicios}${e.aprobados >= nv.ejercicios ? ' · ✓ nivel superado' : ''}`; };
    pintarEst();
    let esc;
    const empezar = () => {
      const t = op.texto(nv); const texto = typeof t === 'string' ? t : t.texto;
      esc = VU().escenario(U.$('#nvEsc', main), {
        modo: 'texto', texto, onReiniciar: empezar,
        onFin: res => {
          MECA.estad.registrar({ seccion: op.seccion, modo: nv.id, titulo: `${curso.titulo}: ${nv.titulo}`, textoId: t.textoId, tema: t.textoId ? (Object.values(D.textos).flat().find(x => x.id === t.textoId) || {}).tema : undefined }, res);
          const aprobado = res.completo && res.prec >= nv.prec && (!nv.ppm || res.ppm >= nv.ppm);
          const pr = MECA.progreso.get(); const e = pr[cursoId][nv.id] || { aprobados: 0, intentos: 0, mejorPrec: 0, mejorPpm: 0 };
          const antes = e.aprobados >= nv.ejercicios;
          e.intentos++; if (aprobado) e.aprobados++; e.mejorPrec = Math.max(e.mejorPrec, res.prec); e.mejorPpm = Math.max(e.mejorPpm, res.ppm);
          pr[cursoId][nv.id] = e; MECA.progreso.guardar(pr); pintarEst();
          const superado = !antes && e.aprobados >= nv.ejercicios;
          const sigNv = curso.niveles[idx + 1];
          const faltas = [];
          if (res.prec < nv.prec) faltas.push(`precisión ${U.num(res.prec, 1)}% (piden ${nv.prec}%)`);
          if (nv.ppm && res.ppm < nv.ppm) faltas.push(`velocidad ${res.ppm} ppm (piden ${nv.ppm})`);
          if (!res.completo) faltas.push('terminar el texto');
          const nota = superado ? `🎉 ¡Nivel superado!${sigNv ? ' Ya puedes pasar a «' + U.esc(sigNv.titulo) + '».' : ''}` : aprobado ? `✓ Ejercicio aprobado (${Math.min(e.aprobados, nv.ejercicios)} de ${nv.ejercicios}).` : `Casi: te ha faltado ${faltas.join(' y ')}. ¡Otra vez!`;
          VU().mostrarResultado(esc, res, {
            titulo: aprobado ? '¡Aprobado!' : 'palabras por minuto', nota,
            botones: `<button class="btn" data-a="otro">${aprobado ? 'Otro ejercicio' : 'Intentarlo de nuevo'} (Tab)</button>${superado && sigNv ? `<a class="btn alt" href="#/${cursoId}/${sigNv.id}">Siguiente nivel</a>` : ''}<a class="btn alt" href="#/${cursoId}">Ver niveles</a>`
          });
          esc.res.querySelector('[data-a=otro]').onclick = empezar;
          if (superado) MECA.sonido.fin();
        }
      });
      esc.motor.foco();
    };
    empezar();
    const tecla = e => { if (e.key === 'Tab' && esc && esc.res.innerHTML) { e.preventDefault(); empezar(); } };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }

  MECA.vistaNiveles = vistaNiveles;
  MECA.textoAvanzado = textoAvanzado;
  MECA.vistas.intermedio = {
    titulo: 'Intermedio',
    render(main, p) { return vistaNiveles(main, 'intermedio', p, { seccion: 'intermedio', texto: textoIntermedio }); }
  };
})();
