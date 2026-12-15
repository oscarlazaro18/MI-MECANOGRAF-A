/* Minijuego «Salta rocas»: tu pulpo avanza por el mar y le salen rocas al paso. Cada roca lleva
   una palabra: escríbela entera antes de que llegue y el pulpo la salta. Si la roca llega y la
   palabra no está completa, chocas y pierdes una vida (hay 3). Empieza lento y cada roca superada
   acelera un poco. Puntos por roca (más con palabras largas y a más velocidad).
   op: {letras, velocidad (0.75-1.35), teclado}; alTerminar(res) */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).rocas = { nombre: 'Salta rocas', icono: '🪨', ayuda: 'Escribe la palabra de cada roca antes de que llegue y tu pulpo la saltará. Tienes 3 vidas y cada vez va más rápido.', fin: '¡Fin del viaje por el mar!', min: 3, necesitaTeclado: false };

  J.rocas = function (cont, op, alTerminar) {
    const letras = [...new Set([...(op.letras || 'asdfjklñ').toLowerCase()].filter(c => /[a-zñ]/.test(c)))].join('') || 'asdfjklñ';
    let dicc = MECA.gen ? MECA.gen.palabrasCon(letras, 2).filter(w => /^[a-zñ]+$/.test(w)) : [];
    const C = J.contador();
    const V0 = 0.1 * (op.velocidad || 1);  /* fracción del ancho por segundo al empezar */
    const VMAX = 0.42, ACEL = 1.06, PULPO_X = 0.12, LLEGA = 0.2;
    let vidas = 3, puntos = 0, superadas = 0, vel = V0, fin = false, empezado = false, raf = 0, ult = 0, tCuenta = null;
    const rocas = []; /* {w, x, hecho, el, pos} */

    function palabra() {
      const largo = Math.min(8, 3 + Math.floor(superadas / 4));
      const l = dicc.filter(w => w.length >= Math.max(2, largo - 2) && w.length <= largo);
      if (l.length >= 3) return U.pick(l);
      if (dicc.length) return U.pick(dicc);
      return MECA.gen ? MECA.gen.grupos(letras, 1, [2, Math.min(5, largo)])[0] : U.pick([...letras]).repeat(3);
    }

    cont.innerHTML = `<div class="rocas"><div class="jg-cab"><span class="sr-vidas" aria-label="Vidas">Vidas <b class="sr-v">3</b> <span class="sr-cor" aria-hidden="true">❤️❤️❤️</span></span><span>Puntos <b class="sr-p">0</b></span><span>Rocas <b class="sr-r">0</b></span><span class="sr-vel" aria-label="Velocidad">🌊 x<b class="sr-x">1,0</b></span></div>
      <div class="sr-mar" aria-hidden="true"><div class="sr-cielo"></div><div class="sr-olas"></div><div class="sr-pulpo">${MECA.avatar ? MECA.avatar.miPulpo({ animo: 'animo' }) : MECA.pulpo({ animo: 'animo' })}</div><div class="sr-capa"></div></div>
      <div class="sr-palabra" aria-live="off"></div>
      <p class="mute sr-msg" role="status">Prepárate… La primera roca sale en 3 segundos.</p></div>`;
    const $ = s => cont.querySelector(s);
    const mar = $('.sr-mar'), capa = $('.sr-capa'), pul = $('.sr-pulpo'), $pal = $('.sr-palabra'), $msg = $('.sr-msg');

    function nuevaRoca() {
      const w = palabra();
      const el = document.createElement('div'); el.className = 'sr-roca';
      el.innerHTML = `<span class="sr-w">${[...w].map(c => `<i>${U.esc(c)}</i>`).join('')}</span><span class="sr-piedra"></span>`;
      capa.appendChild(el);
      rocas.push({ w, x: 1.05, hecho: false, pos: 0, el });
    }
    const objetivo = () => rocas.find(r => !r.hecho && !r.roto);
    function pintarPalabra() {
      const r = objetivo();
      if (!r) { $pal.innerHTML = ''; op.teclado && op.teclado.resaltar(null); return; }
      $pal.innerHTML = [...r.w].map((c, i) => `<span class="${i < r.pos ? 'ok' : i === r.pos ? 'cur' : ''}">${U.esc(c)}</span>`).join('');
      r.el.querySelectorAll('.sr-w i').forEach((x, i) => x.classList.toggle('ok', i < r.pos));
      r.el.classList.add('obj');
      op.teclado && op.teclado.resaltar(r.w[r.pos]);
    }
    function cabecera() {
      $('.sr-v').textContent = vidas; $('.sr-cor').textContent = '❤️'.repeat(vidas) + '🤍'.repeat(3 - vidas);
      $('.sr-p').textContent = puntos; $('.sr-r').textContent = superadas; $('.sr-x').textContent = U.num(vel / V0, 1);
    }
    function saltar() {
      pul.classList.remove('salta'); void pul.offsetWidth; pul.classList.add('salta');
    }
    function chocar(r) {
      r.roto = true; r.el.classList.add('choque');
      pul.classList.remove('choca'); void pul.offsetWidth; pul.classList.add('choca');
      vidas--; MECA.sonido.fallo && MECA.sonido.fallo();
      [...r.w.slice(r.pos)].forEach(c => { C.miss[c] = (C.miss[c] || 0) + 1; });
      $msg.textContent = vidas > 0 ? `¡Choque! Te ${vidas === 1 ? 'queda 1 vida' : 'quedan ' + vidas + ' vidas'}.` : '¡Sin vidas!';
      cabecera();
      if (vidas <= 0) terminar();
      else pintarPalabra();
    }
    function paso(t) {
      if (fin) return;
      const dt = Math.min(0.05, (t - (ult || t)) / 1000); ult = t;
      rocas.forEach(r => {
        r.x -= vel * dt;
        r.el.style.left = (r.x * 100).toFixed(2) + '%';
        if (r.hecho && !r.saltada && r.x <= PULPO_X + 0.04 + vel * 0.3) { r.saltada = true; saltar(); }
        if (!r.hecho && !r.roto && r.x <= PULPO_X + 0.03) chocar(r);
      });
      for (let i = rocas.length - 1; i >= 0; i--) if (rocas[i].x < -0.15) { rocas[i].el.parentNode && rocas[i].el.parentNode.removeChild(rocas[i].el); rocas.splice(i, 1); }
      const ultR = rocas[rocas.length - 1];
      const hueco = Math.max(0.36, 0.5 - superadas * 0.005);
      if (!ultR || ultR.x < 1.05 - hueco) { nuevaRoca(); pintarPalabra(); }
      raf = requestAnimationFrame(paso);
    }
    function empezar() {
      if (empezado || fin) return; empezado = true;
      $msg.textContent = '¡Escribe la palabra de la roca!';
      nuevaRoca(); pintarPalabra();
      raf = requestAnimationFrame(paso);
    }
    function terminar() {
      if (fin) return; fin = true; cancelAnimationFrame(raf); clearTimeout(tCuenta);
      if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; op.teclado && op.teclado.resaltar(null);
      const r = C.resultado(); r.puntos = puntos; r.resumen = `${superadas} ${superadas === 1 ? 'roca saltada' : 'rocas saltadas'} · velocidad final x${U.num(vel / V0, 1)}`;
      setTimeout(() => alTerminar(r), 900);
    }
    function tecla(e) {
      const ch = J.caracter(e); if (ch === null || fin) return;
      e.preventDefault();
      if (!empezado) { if (ch !== ' ') { clearTimeout(tCuenta); empezar(); } return; }
      const r = objetivo(); if (!r || ch === ' ') return;
      op.teclado && op.teclado.pulsar(ch);
      const esp = r.w[r.pos];
      if (ch.toLowerCase() === esp) {
        C.pulsa(esp, true); r.pos++; MECA.sonido.tecla(false);
        if (r.pos >= r.w.length) {
          r.hecho = true; r.el.querySelectorAll('.sr-w i').forEach(x => x.classList.add('ok')); r.el.classList.remove('obj'); r.el.classList.add('hecha');
          superadas++; puntos += 10 + r.w.length * 3 + Math.round((vel / V0 - 1) * 10);
          vel = Math.min(VMAX, vel * ACEL);
          $msg.textContent = U.pick(['¡Hop!', '¡Salto!', '¡Bien!', '¡Arriba!']);
          cabecera();
        }
        pintarPalabra();
      } else {
        C.pulsa(esp, false); MECA.sonido.tecla(true);
        $pal.classList.remove('mal'); void $pal.offsetWidth; $pal.classList.add('mal');
      }
    }
    MECA.teclaJuego = tecla;
    tCuenta = setTimeout(empezar, 3000);
    return () => { fin = true; cancelAnimationFrame(raf); clearTimeout(tCuenta); if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
