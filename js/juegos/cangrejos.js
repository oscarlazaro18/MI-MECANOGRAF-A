/* Minijuego «Cangrejos»: en la arena hay agujeros; de vez en cuando asoma un cangrejo con una
   letra. Teclea su letra antes de que se esconda para atraparlo. Cada vez salen más deprisa.
   Si se te escapan 4, se acaba. op: {letras, n, teclado, velocidad (0.6-1.6)}; alTerminar(res) */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).cangrejos = { nombre: 'Cangrejos', icono: '🦀', ayuda: 'Asoman cangrejos con letras en la arena. Teclea su letra antes de que se escondan. ¡Cada vez son más rápidos!', fin: '¡Menuda cosecha de cangrejos!', min: 1 };
  J.cangrejos = function (cont, op, alTerminar) {
    const letras = [...op.letras].filter(c => c !== ' ');
    if (!letras.length) letras.push('f', 'j');
    const n = op.n || 20, vel = op.velocidad || 1, HUECOS = 6;
    const C = J.contador();
    let fin = false, salidos = 0, hechos = 0, escapados = 0, puntos = 0, combo = 0, timers = [];
    const activos = new Map(); /* hueco → {ch, el, t} */
    cont.innerHTML = `<div class="cangrejos"><div class="jg-cab"><span>Escapados <b class="cg-e">0</b> / 4</span><span>Puntos <b class="cg-p">0</b></span><span class="cg-c">0 / ${n}</span></div>
      <div class="cg-playa">${Array.from({ length: HUECOS }, (_, i) => `<div class="cg-hueco" data-h="${i}"><div class="cg-cangrejo"><span class="cg-ojos" aria-hidden="true">👀</span><b></b></div></div>`).join('')}</div>
      <p class="mute cg-msg">Empiezan a salir en un momento…</p></div>`;
    const huecos = [...cont.querySelectorAll('.cg-hueco')];
    const $e = cont.querySelector('.cg-e'), $p = cont.querySelector('.cg-p'), $c = cont.querySelector('.cg-c');
    const visible = () => Math.max(900, (2300 - hechos * 55) / vel);
    const cada = () => Math.max(420, (1200 - hechos * 35) / vel);
    const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
    function marcar() {
      const v = [...activos.values()].sort((a, b) => a.t - b.t)[0];
      op.teclado && op.teclado.resaltar(v ? v.ch : null);
    }
    function contar() { $c.textContent = `${hechos + escapados} / ${n}`; if (salidos >= n && !activos.size) terminar(); }
    function salir() {
      if (fin) return;
      if (salidos >= n) return;
      const libres = huecos.map((_, i) => i).filter(i => !activos.has(i));
      if (libres.length) {
        const h = U.pick(libres), el = huecos[h];
        let ch; do { ch = U.pick(letras); } while (letras.length > 1 && [...activos.values()].some(a => a.ch === ch) && Math.random() < .85);
        el.querySelector('b').textContent = ch;
        el.classList.remove('pillado', 'escapa'); void el.offsetWidth; el.classList.add('fuera');
        const a = { ch, el, t: performance.now() };
        a.timer = later(() => {
          if (fin || activos.get(h) !== a) return;
          activos.delete(h); el.classList.remove('fuera'); el.classList.add('escapa');
          escapados++; combo = 0; $e.textContent = escapados; C.miss[ch] = (C.miss[ch] || 0) + 1;
          MECA.sonido.fallo(); marcar();
          if (escapados >= 4) { terminar(); return; }
          contar();
        }, visible());
        activos.set(h, a); salidos++;
        cont.querySelector('.cg-msg').textContent = '¡Atrápalos tecleando su letra!';
        marcar();
      }
      later(salir, cada());
    }
    function terminar() {
      if (fin) return; fin = true; timers.forEach(clearTimeout); MECA.teclaJuego = null; op.teclado && op.teclado.resaltar(null);
      const r = C.resultado(); r.puntos = puntos; r.resumen = `${hechos} cangrejos atrapados · ${escapados} escapados`;
      setTimeout(() => alTerminar(r), 350);
    }
    function tecla(e) {
      const ch = J.caracter(e); if (ch === null || fin) return; e.preventDefault();
      op.teclado && op.teclado.pulsar(ch);
      const cand = [...activos.entries()].filter(([, a]) => a.ch === ch).sort((x, y) => x[1].t - y[1].t)[0];
      if (!cand) {
        const obj = [...activos.values()].sort((a, b) => a.t - b.t)[0];
        C.pulsa(obj ? obj.ch : ch, false); combo = 0; MECA.sonido.tecla(true);
        const playa = cont.querySelector('.cg-playa'); playa.classList.remove('mal'); void playa.offsetWidth; playa.classList.add('mal');
        return;
      }
      const [h, a] = cand;
      clearTimeout(a.timer); activos.delete(h);
      a.el.classList.remove('fuera'); a.el.classList.add('pillado');
      C.pulsa(ch, true); hechos++; combo++;
      puntos += 10 + Math.min(combo, 10) * 2; $p.textContent = puntos; MECA.sonido.tecla(false);
      marcar(); contar();
    }
    MECA.teclaJuego = tecla;
    later(salir, 700);
    return () => { fin = true; timers.forEach(clearTimeout); if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
