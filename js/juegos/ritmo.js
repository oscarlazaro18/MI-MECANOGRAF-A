/* Minijuego «Al compás»: las letras llegan por una pista y hay que pulsarlas justo cuando
   pasan por la línea. Premia teclear con un ritmo regular, sin acelerones.
   op: {letras, n, teclado, bpm}; alTerminar(res) */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).ritmo = { nombre: 'Al compás', icono: '🥁', ayuda: 'Pulsa cada letra cuando cruce la línea naranja. Lo importante es el ritmo: ni antes ni después.', fin: '¡Qué ritmo!', min: 1 };
  J.ritmo = function (cont, op, alTerminar) {
    const letras = [...op.letras].filter(c => c !== ' ');
    const n = op.n || 24, bpm = op.bpm || 52, intervalo = 60000 / bpm;
    const VENTANA = 260, VISTA = 3200; /* ms de margen y ms que tarda una nota en cruzar la pista */
    const C = J.contador();
    const notas = Array.from({ length: n }, (_, i) => ({ ch: U.pick(letras), t: 1800 + i * intervalo, hecho: false }));
    let t0 = 0, raf = 0, fin = false, puntos = 0, combo = 0, perf = 0, bien = 0, fallo = 0;
    cont.innerHTML = `<div class="ritmo"><div class="jg-cab"><span>Puntos <b class="rt-p">0</b></span><span>Combo <b class="rt-c">0</b></span><span class="rt-msg" aria-live="polite"></span></div>
      <div class="rt-pista"><div class="rt-linea"></div>${notas.map((x, i) => `<span class="rt-n" data-i="${i}">${U.esc(x.ch)}</span>`).join('')}</div></div>`;
    const pista = cont.querySelector('.rt-pista'), els = [...pista.querySelectorAll('.rt-n')], $msg = cont.querySelector('.rt-msg');
    const T = op.teclado;
    let siguiente = 0;
    const aviso = (t, cl) => { $msg.textContent = t; $msg.className = 'rt-msg ' + cl; };
    function paso(now) {
      if (fin) return;
      if (!t0) t0 = now;
      const t = now - t0, W = pista.clientWidth, X = W * 0.18;
      notas.forEach((x, i) => {
        const el = els[i];
        const pos = X + (x.t - t) / VISTA * (W - X);
        el.style.transform = `translateX(${pos.toFixed(1)}px)`;
        el.style.opacity = pos > W + 40 || pos < -40 ? 0 : 1;
        if (!x.hecho && t - x.t > VENTANA) { x.hecho = true; x.mal = true; el.classList.add('perdida'); combo = 0; fallo++; C.miss[x.ch] = (C.miss[x.ch] || 0) + 1; aviso('¡Se escapó!', 'mal'); }
      });
      while (siguiente < n && notas[siguiente].hecho) siguiente++;
      T && T.resaltar(siguiente < n ? notas[siguiente].ch : null);
      if (siguiente >= n && t > notas[n - 1].t + VENTANA + 400) { terminar(); return; }
      raf = requestAnimationFrame(paso);
    }
    function terminar() {
      fin = true; cancelAnimationFrame(raf); MECA.teclaJuego = null; T && T.resaltar(null);
      const r = C.resultado(); r.puntos = puntos; r.resumen = `${perf} perfectas · ${bien} a tiempo · ${fallo} fuera de ritmo`; alTerminar(r);
    }
    function tecla(e) {
      const ch = J.caracter(e); if (ch === null || fin) return; e.preventDefault();
      T && T.pulsar(ch);
      if (!t0) return;
      const t = performance.now() - t0;
      const x = notas[siguiente]; if (!x) return;
      const d = Math.abs(t - x.t);
      if (d > VENTANA * 1.6) { C.pulsa(x.ch, false); combo = 0; aviso(t < x.t ? 'Demasiado pronto' : 'Tarde', 'mal'); MECA.sonido.tecla(true); return; }
      x.hecho = true;
      const el = els[siguiente];
      if (ch !== x.ch) { C.pulsa(x.ch, false); combo = 0; fallo++; el.classList.add('perdida'); aviso('Letra equivocada', 'mal'); MECA.sonido.fallo(); return; }
      C.pulsa(x.ch, true); combo++;
      const tipo = d < 90 ? 'perfecta' : d <= VENTANA ? 'bien' : 'justa';
      if (tipo === 'perfecta') perf++; else bien++;
      puntos += (tipo === 'perfecta' ? 30 : tipo === 'bien' ? 20 : 10) + Math.min(combo, 10) * 2;
      el.classList.add('tocada', tipo);
      aviso(tipo === 'perfecta' ? '¡Perfecta!' : tipo === 'bien' ? 'Bien' : 'Justo', tipo);
      cont.querySelector('.rt-p').textContent = puntos; cont.querySelector('.rt-c').textContent = combo;
      MECA.sonido.golpe ? MECA.sonido.golpe(tipo === 'perfecta') : MECA.sonido.tecla(false);
    }
    MECA.teclaJuego = tecla;
    raf = requestAnimationFrame(paso);
    return () => { fin = true; cancelAnimationFrame(raf); if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
