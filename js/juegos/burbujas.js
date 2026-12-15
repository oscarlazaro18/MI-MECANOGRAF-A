/* Minijuego «Burbujas»: suben burbujas con letras desde el fondo del mar. Teclea la letra
   para explotar la burbuja antes de que llegue a la superficie. Tres vidas.
   op: {letras, n, teclado, velocidad (0.6-1.6)}; alTerminar(res) con res.puntos */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).burbujas = { nombre: 'Burbujas', icono: '🫧', ayuda: 'Teclea la letra de cada burbuja antes de que llegue a la superficie. La más alta está marcada en el teclado.', fin: '¡Burbujas explotadas!', min: 1 };
  J.burbujas = function (cont, op, alTerminar) {
    const letras = [...op.letras], n = op.n || 20, vel = op.velocidad || 1;
    const C = J.contador();
    let vidas = 3, puntos = 0, combo = 0, salidas = 0, vivas = [], ultimoSpawn = -1e9, raf = 0, fin = false, t0 = 0;
    cont.innerHTML = `<div class="burbujas"><div class="jg-cab"><span>❤️ <b class="bb-vidas">3</b></span><span>Puntos <b class="bb-pts">0</b></span><span class="bb-cuenta">0 / ${n}</span></div><div class="bb-mar" aria-live="polite"><div class="bb-sup"></div></div></div>`;
    const mar = cont.querySelector('.bb-mar');
    const $v = cont.querySelector('.bb-vidas'), $p = cont.querySelector('.bb-pts'), $c = cont.querySelector('.bb-cuenta');
    let hechas = 0;
    /* Tiempo que tarda una burbuja en subir y cada cuánto sale otra: empiezan ágiles y se
       aceleran con cada burbuja (antes subían en 8-11 s y se hacía lento). */
    const dur = () => Math.max(1900, (5000 - hechas * 110) / vel);
    const cada = () => Math.max(380, (1050 - hechas * 30) / vel);
    function nueva(now) {
      const ch = U.pick(letras);
      const el = document.createElement('div'); el.className = 'bb'; el.textContent = ch === ' ' ? '␣' : ch;
      el.style.left = (6 + Math.random() * 82) + '%';
      mar.appendChild(el);
      vivas.push({ ch, el, t: now, d: dur() }); salidas++;
    }
    function marcar() { const v = vivas.slice().sort((a, b) => (b.t ? (performance.now() - b.t) / b.d : 0) - ((performance.now() - a.t) / a.d))[0]; op.teclado && op.teclado.resaltar(v ? v.ch : null); }
    function terminar() {
      if (fin) return; fin = true; cancelAnimationFrame(raf); MECA.teclaJuego = null; op.teclado && op.teclado.resaltar(null);
      const r = C.resultado(); r.puntos = puntos; r.resumen = `${hechas} burbujas · ${vidas} ${vidas === 1 ? 'vida' : 'vidas'}`; alTerminar(r);
    }
    function paso(now) {
      if (fin) return;
      if (!t0) t0 = now;
      if (salidas < n && now - ultimoSpawn > cada()) { nueva(now); ultimoSpawn = now; marcar(); }
      const alto = mar.clientHeight - 56;
      vivas = vivas.filter(b => {
        const k = (now - b.t) / b.d;
        b.el.style.transform = `translateY(${-k * alto}px)`;
        if (k >= 1) { b.el.classList.add('escapa'); setTimeout(() => b.el.remove(), 300); vidas--; combo = 0; $v.textContent = vidas; MECA.sonido.fallo(); C.miss[b.ch] = (C.miss[b.ch] || 0) + 1; hechas++; $c.textContent = `${hechas} / ${n}`; setTimeout(marcar, 0); return false; }
        return true;
      });
      if (vidas <= 0 || (salidas >= n && !vivas.length)) { terminar(); return; }
      raf = requestAnimationFrame(paso);
    }
    function tecla(e) {
      const ch = J.caracter(e); if (ch === null || fin) return; e.preventDefault();
      op.teclado && op.teclado.pulsar(ch);
      const now = performance.now();
      const cand = vivas.filter(b => b.ch === ch).sort((a, b) => (now - b.t) / b.d - (now - a.t) / a.d)[0];
      if (!cand) { const obj = vivas.slice().sort((a, b) => (now - b.t) / b.d - (now - a.t) / a.d)[0]; C.pulsa(obj ? obj.ch : ch, false); combo = 0; MECA.sonido.tecla(true); mar.classList.remove('mal'); void mar.offsetWidth; mar.classList.add('mal'); return; }
      C.pulsa(ch, true); combo++; puntos += 10 + Math.min(combo, 10) * 2; $p.textContent = puntos; MECA.sonido.pop ? MECA.sonido.pop() : MECA.sonido.tecla(false);
      vivas = vivas.filter(b => b !== cand); cand.el.classList.add('pop'); setTimeout(() => cand.el.remove(), 250);
      hechas++; $c.textContent = `${hechas} / ${n}`; marcar();
    }
    MECA.teclaJuego = tecla;
    raf = requestAnimationFrame(paso);
    return () => { fin = true; cancelAnimationFrame(raf); if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
