/* T05 · Unidad piloto de microlecciones: tildes. Explicación (con demostración), práctica, repaso y
   evaluación con un texto nuevo (≥90 % de precisión). Progreso en progreso.micro.tildes; no cambia
   las 26 lecciones ni sus estrellas. */
(function () {
  const U = MECA.util;
  const PASOS = [['explica', 'Explicación'], ['practica', 'Práctica: á é í ó ú'], ['repaso', 'Repaso con ñ y ü'], ['evaluacion', 'Evaluación con un texto nuevo']];
  const prog = () => ((MECA.progreso.get().micro || {}).tildes || { pasos: {}, estrellas: 0 });
  function guardar(paso, prec) {
    const p = MECA.progreso.get(); p.micro = p.micro || {}; const t = p.micro.tildes = p.micro.tildes || { pasos: {}, estrellas: 0 };
    t.pasos[paso] = true; if (paso === 'evaluacion') t.estrellas = Math.max(t.estrellas, prec >= 98 ? 3 : prec >= 95 ? 2 : prec >= 90 ? 1 : 0);
    MECA.progreso.guardar(p);
  }
  function palabras(re, n) { const l = MECA.gen.diccionario().filter(w => re.test(w) && w.length <= 9); return Array.from({ length: n }, () => U.pick(l)); }
  /* texto de evaluación: frases del catálogo con tildes que no contienen ninguna palabra practicada */
  function textoEvaluacion(usadas) {
    const f = MECA.gen.frases(null, 40, 140).filter(x => /[áéíóú]/.test(x) && !x.toLowerCase().split(/[^a-zñáéíóúü]+/).some(w => usadas.has(w)));
    return U.barajar(f).slice(0, 2).join(' ');
  }
  MECA.vistas.tildes = {
    titulo: 'Unidad: tildes',
    render(main, p) {
      const st = prog(), paso = p[0];
      main.innerHTML = `<section class="band stage pegado"><div class="wrap"><div class="vista-hd"><div><h1>Unidad piloto: tildes</h1><p>Cuatro microlecciones cortas. ${st.estrellas ? '★'.repeat(st.estrellas) : ''}</p></div></div>
        ${!paso ? `<ol class="en-plan">${PASOS.map(([k, t]) => `<li><a class="btn alt" href="#/tildes/${k}">${st.pasos[k] ? '✓ ' : ''}${t}</a></li>`).join('')}</ol>` : `<p><a class="mute" href="#/tildes">← Unidad de tildes</a></p><div id="tCont"></div>`}</div></section>`;
      if (!paso) return;
      const c = U.$('#tCont', main);
      if (paso === 'explica') {
        c.innerHTML = `<h3>Cómo se escriben</h3><p>En el teclado español la tilde es una «tecla muerta»: pulsas ´ (a la derecha de la Ñ) y no sale nada; después pulsas la vocal y aparece con tilde. Para la ü, Mayús + ´ y luego la u.</p>
          <p>Truco: el meñique derecho hace la tilde y vuelve enseguida a la Ñ.</p>${MECA.demos.botones()}<p><a class="btn" href="#/tildes/practica" id="tSig">Entendido, a practicar</a></p>`;
        MECA.demos.enlazar(c); guardar('explica'); return;
      }
      const usadas = MECA.tildesUsadas = MECA.tildesUsadas || new Set();
      const texto = paso === 'practica' ? palabras(/[áéíóú]/, 18).join(' ') : paso === 'repaso' ? palabras(/[áéíóúñü]/, 22).join(' ') : textoEvaluacion(usadas);
      if (paso !== 'evaluacion') texto.split(' ').forEach(w => usadas.add(w));
      c.innerHTML = '<div class="esc"></div>';
      const empezar = () => {
        const esc = MECA.vistaUtil.escenario(c.querySelector('.esc'), { modo: 'texto', texto, onReiniciar: empezar,
          onFin: res => {
            MECA.estad.registrar({ seccion: 'leccion', modo: 'micro-tildes-' + paso, titulo: 'Tildes · ' + paso }, res);
            const ok = paso !== 'evaluacion' || res.prec >= 90; if (ok) guardar(paso, res.prec);
            const i = PASOS.findIndex(x => x[0] === paso), sig = PASOS[i + 1];
            MECA.vistaUtil.mostrarResultado(esc, res, { nota: paso === 'evaluacion' ? (ok ? '¡Unidad superada!' : 'Necesitas un 90 % de precisión. Repasa y vuelve a intentarlo.') : '', botones: `${sig && ok ? `<a class="btn" href="#/tildes/${sig[0]}">${sig[1]}</a>` : ''}<a class="btn alt" href="#/tildes">Volver a la unidad</a>` });
          } });
        esc.motor.foco();
      };
      empezar();
    }
  };
  MECA.tildes = { textoEvaluacion, palabras };
})();
