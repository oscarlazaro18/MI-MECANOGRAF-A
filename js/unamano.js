/* T04 · Recorridos para una sola mano (izquierda o derecha), con digitación propia: la mano trabaja
   en su mitad del teclado y se desplaza a la otra mitad usando el dedo simétrico (índice ↔ índice,
   meñique ↔ meñique). La Mayús es siempre la de esa misma mano. Progreso aparte en progreso.unaMano
   (no cambia las lecciones ni sus estrellas). Ajuste «unaMano»: 'izquierda' | 'derecha'. */
(function () {
  const U = MECA.util, A = MECA.alm;
  const NIVELES = {
    izquierda: [['asdfg', 'Fila central izquierda'], ['qwert', 'Fila superior izquierda'], ['zxcvb', 'Fila inferior izquierda'], ['hjklñ', 'Fila central derecha'], ['yuiop', 'Fila superior derecha'], ['nm', 'Fila inferior derecha']],
    derecha: [['hjklñ', 'Fila central derecha'], ['yuiop', 'Fila superior derecha'], ['nm', 'Fila inferior derecha'], ['asdfg', 'Fila central izquierda'], ['qwert', 'Fila superior izquierda'], ['zxcvb', 'Fila inferior izquierda']]
  };
  function dedo(k, mano) {
    const f = MECA.tecla.KEYF[k]; if (f === undefined || f === 8) return f;
    if (mano === 'izquierda') return f <= 3 ? f : 7 - f;
    return f >= 4 ? f : 7 - f;
  }
  const prog = () => (MECA.progreso.get().unaMano || {});
  function guardarNivel(id, prec) {
    const p = MECA.progreso.get(); p.unaMano = p.unaMano || {};
    const est = prec >= 98 ? 3 : prec >= 95 ? 2 : prec >= 90 ? 1 : 0, ant = p.unaMano[id] || { estrellas: 0 };
    p.unaMano[id] = { estrellas: Math.max(est, ant.estrellas), prec, fecha: U.hoy() }; MECA.progreso.guardar(p); return est;
  }
  function vista(main, p) {
    const mano = p[0] === 'derecha' || p[0] === 'izquierda' ? p[0] : (A.ajustes().unaMano || 'izquierda');
    const S = A.ajustes(); if (S.unaMano !== mano) { S.unaMano = mano; A.guardarAjustes(S); }
    const n = p[1] ? +p[1] : null, pr = prog();
    main.innerHTML = `<section class="band stage pegado"><div class="wrap">
      <div class="vista-hd"><div><h1>Escribir con una mano</h1><p>Para quien usa una sola mano: cada tecla tiene su dedo y la Mayús es la de tu misma mano.</p></div></div>
      <div class="controles"><span class="lbl">Mano:</span><div class="chips">${['izquierda', 'derecha'].map(m => `<a class="chip" href="#/unamano/${m}" aria-pressed="${m === mano}">${m === 'izquierda' ? 'Izquierda' : 'Derecha'}</a>`).join('')}</div></div>
      ${n === null ? `<ol class="en-plan">${NIVELES[mano].map(([l, t], i) => { const e = pr[`um-${mano}-${i + 1}`]; return `<li><a class="btn alt" href="#/unamano/${mano}/${i + 1}">${i + 1}. ${t} (${l})</a> ${e ? '★'.repeat(e.estrellas) + '☆'.repeat(3 - e.estrellas) : ''}</li>`; }).join('')}</ol>` : '<h3 id="umTit"></h3><div id="umEsc"></div>'}
    </div></section>`;
    if (n === null) return;
    const niv = NIVELES[mano][n - 1]; if (!niv) { location.replace('#/unamano/' + mano); return; }
    const letras = NIVELES[mano].slice(0, n).map(x => x[0]).join(''), nuevas = niv[0];
    U.$('#umTit', main).textContent = `Nivel ${n}: ${niv[1]} · mano ${mano}`;
    const empezar = () => {
      let pal = MECA.gen.palabrasCon(letras, 2).filter(w => [...nuevas].some(c => w.includes(c)));
      const texto = (pal.length >= 6 ? Array.from({ length: 20 }, () => U.pick(pal)) : MECA.gen.grupos(nuevas + letras.slice(0, 4), 20)).join(' ');
      const esc = MECA.vistaUtil.escenario(U.$('#umEsc', main), { modo: 'texto', texto, onReiniciar: empezar,
        onFin: res => {
          MECA.estad.registrar({ seccion: 'leccion', modo: `um-${mano}-${n}`, titulo: `Una mano (${mano}) · nivel ${n}` }, res);
          const est = guardarNivel(`um-${mano}-${n}`, res.prec);
          MECA.vistaUtil.mostrarResultado(esc, res, { nota: est ? `${'★'.repeat(est)} ¡Nivel superado!` : 'Necesitas un 90 % de precisión para superarlo.', botones: `<button class="btn" data-a="otra">Otra vez</button>${NIVELES[mano][n] ? `<a class="btn alt" href="#/unamano/${mano}/${n + 1}">Siguiente nivel</a>` : ''}<a class="btn alt" href="#/unamano/${mano}">Todos los niveles</a>` });
          esc.res.querySelector('[data-a=otra]').onclick = empezar;
        } }, { mano, manosKb: false });
      esc.motor.foco();
    };
    empezar();
  }
  MECA.unaMano = { dedo, NIVELES };
  MECA.vistas.unamano = { titulo: 'Una mano', render: vista };
})();
