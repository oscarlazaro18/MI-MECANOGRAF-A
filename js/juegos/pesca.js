/* Minijuego «Pesca de palabras»: cruzan peces con palabras escritas. Empieza a escribir una
   palabra y el pez queda enganchado; termínala para pescarlo antes de que se escape.
   op: {letras, n, teclado, palabras (opcional)}; alTerminar(res) */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).pesca = { nombre: 'Pesca de palabras', icono: '🎣', ayuda: 'Escribe la palabra de un pez para pescarlo. Con la primera letra queda enganchado: termínala antes de que salga por el otro lado.', fin: '¡Buena pesca!', min: 4 };
  const PECES = ['🐟', '🐠', '🐡', '🦑', '🦐', '🦀'];
  J.pesca = function (cont, op, alTerminar) {
    const n = op.n || 12;
    let lista = op.palabras;
    if (!lista || !lista.length) {
      const w = MECA.gen.palabrasCon(op.letras, 2).filter(x => x.length >= 2 && x.length <= 7);
      lista = w.length >= 6 ? w : MECA.gen.grupos([...new Set([...op.letras])].filter(c => c !== ' ').join(''), 30, [2, 4]);
    }
    const C = J.contador();
    let peces = [], salidos = 0, pescados = 0, escapados = 0, puntos = 0, raf = 0, fin = false, ultimo = 0, enganche = null, carril = 0;
    cont.innerHTML = `<div class="pesca"><div class="jg-cab"><span>Pescados <b class="ps-ok">0</b></span><span>Escapados <b class="ps-ko">0</b></span><span>Puntos <b class="ps-p">0</b></span></div><div class="ps-mar"></div></div>`;
    const mar = cont.querySelector('.ps-mar'), T = op.teclado;
    const vel = op.velocidad || 1;
    function nuevo(now) {
      const w = U.pick(lista);
      const el = document.createElement('div'); el.className = 'pez';
      el.innerHTML = `<span class="pz-ico">${U.pick(PECES)}</span><span class="pz-w">${[...w].map(c => `<i>${U.esc(c)}</i>`).join('')}</span>`;
      el.style.top = (8 + (carril++ % 4) * 23) + '%';
      mar.appendChild(el);
      peces.push({ w, el, t: now, d: Math.max(6000, (9000 + w.length * 900 - salidos * 120)) / vel, pos: 0 });
      salidos++;
    }
    function pintarEnganche() {
      peces.forEach(p => { p.el.classList.toggle('enganchado', p === enganche); [...p.el.querySelectorAll('i')].forEach((x, i) => x.classList.toggle('ok', p === enganche && i < p.pos)); });
      const obj = enganche ? enganche.w[enganche.pos] : null;
      T && T.resaltar(obj);
    }
    function quitar(p, cl) { peces = peces.filter(x => x !== p); p.el.classList.add(cl); setTimeout(() => p.el.remove(), 350); if (enganche === p) enganche = null; pintarEnganche(); }
    function paso(now) {
      if (fin) return;
      if (salidos < n && (now - ultimo > 2600 / vel || !peces.length) && peces.length < 3) { nuevo(now); ultimo = now; }
      const W = mar.clientWidth;
      peces.slice().forEach(p => {
        const k = (now - p.t) / p.d;
        p.el.style.transform = `translateX(${(-p.el.offsetWidth + k * (W + p.el.offsetWidth)).toFixed(1)}px)`;
        if (k >= 1) { escapados++; cont.querySelector('.ps-ko').textContent = escapados; MECA.sonido.fallo(); quitar(p, 'escapa'); }
      });
      if (salidos >= n && !peces.length) { terminar(); return; }
      raf = requestAnimationFrame(paso);
    }
    function terminar() {
      fin = true; cancelAnimationFrame(raf); MECA.teclaJuego = null; T && T.resaltar(null);
      const r = C.resultado(); r.puntos = puntos; r.resumen = `${pescados} de ${n} peces pescados`; alTerminar(r);
    }
    function tecla(e) {
      const ch = J.caracter(e); if (ch === null || fin) return; e.preventDefault();
      T && T.pulsar(ch);
      if (!enganche) {
        const cand = peces.filter(p => p.w[0] === ch).sort((a, b) => a.t - b.t)[0];
        if (!cand) { C.pulsa(peces[0] ? peces[0].w[0] : ch, false); MECA.sonido.tecla(true); return; }
        enganche = cand; enganche.pos = 0;
      }
      const obj = enganche.w[enganche.pos];
      if (ch !== obj) { C.pulsa(obj, false); MECA.sonido.tecla(true); enganche.el.classList.remove('mal'); void enganche.el.offsetWidth; enganche.el.classList.add('mal'); return; }
      C.pulsa(obj, true); MECA.sonido.tecla(false); enganche.pos++;
      if (enganche.pos >= enganche.w.length) { pescados++; puntos += enganche.w.length * 10; cont.querySelector('.ps-ok').textContent = pescados; cont.querySelector('.ps-p').textContent = puntos; MECA.sonido.acierto(); quitar(enganche, 'pescado'); }
      else pintarEnganche();
    }
    MECA.teclaJuego = tecla;
    raf = requestAnimationFrame(paso);
    return () => { fin = true; cancelAnimationFrame(raf); if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
