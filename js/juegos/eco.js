/* Minijuego «Eco»: Octavio enseña una serie de letras una a una y luego la esconde.
   Hay que escribirla de memoria. Cada acierto alarga la serie; tres fallos terminan.
   op: {letras, n (rondas), teclado}; alTerminar(res) */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).eco = { nombre: 'Eco', icono: '🔁', ayuda: 'Mira la serie de letras que aparece y, cuando se esconda, escríbela de memoria. Cada acierto la alarga.', fin: '¡Buen eco!', min: 2 };
  J.eco = function (cont, op, alTerminar) {
    const letras = [...op.letras].filter(c => c !== ' ');
    const rondas = op.n || 8;
    const C = J.contador();
    let largo = 3, mejor = 0, vidas = 3, ronda = 0, puntos = 0, serie = [], pos = 0, fase = 'ver', fin = false, timers = [];
    cont.innerHTML = `<div class="eco"><div class="jg-cab"><span>❤️ <b class="ec-v">3</b></span><span>Ronda <b class="ec-r">1</b> / ${rondas}</span><span>Puntos <b class="ec-p">0</b></span></div>
      <div class="ec-zona"><div class="ec-serie" aria-live="polite"></div><p class="ec-msg mute"></p></div></div>`;
    const $s = cont.querySelector('.ec-serie'), $m = cont.querySelector('.ec-msg');
    const T = op.teclado;
    const casillas = (vis) => $s.innerHTML = serie.map((c, i) => `<span class="ec-c${i < pos ? ' ok' : ''}${i === pos && fase === 'escribir' ? ' cur' : ''}">${vis || i < pos ? U.esc(c) : ''}</span>`).join('');
    function mostrar() {
      fase = 'ver'; pos = 0; serie = Array.from({ length: largo }, () => U.pick(letras));
      cont.querySelector('.ec-r').textContent = ronda + 1;
      $m.textContent = 'Mira bien…'; $s.innerHTML = serie.map(() => '<span class="ec-c"></span>').join('');
      T && T.resaltar(null);
      serie.forEach((c, i) => timers.push(setTimeout(() => { const el = $s.children[i]; if (el) { el.textContent = c; el.classList.add('vista'); } }, 300 + i * 650)));
      timers.push(setTimeout(() => { fase = 'escribir'; casillas(false); $m.textContent = 'Ahora escríbela de memoria.'; }, 300 + largo * 650 + 700));
    }
    function terminar() {
      fin = true; MECA.teclaJuego = null; timers.forEach(clearTimeout);
      const r = C.resultado(); r.puntos = puntos; r.resumen = mejor ? `Serie más larga: ${mejor} letras` : 'Ninguna serie completa esta vez'; alTerminar(r);
    }
    function sig() { ronda++; if (ronda >= rondas || vidas <= 0) terminar(); else timers.push(setTimeout(mostrar, 700)); }
    function tecla(e) {
      const ch = J.caracter(e); if (ch === null || fin) return; e.preventDefault();
      if (fase !== 'escribir') return;
      T && T.pulsar(ch);
      const ok = ch === serie[pos];
      C.pulsa(serie[pos], ok);
      if (ok) {
        pos++; MECA.sonido.tecla(false); casillas(false);
        if (pos >= serie.length) { fase = 'ver'; puntos += largo * 10; mejor = Math.max(mejor, largo); cont.querySelector('.ec-p').textContent = puntos; $m.textContent = '¡Perfecto! La serie crece.'; MECA.sonido.acierto(); largo = Math.min(9, largo + 1); sig(); }
      } else {
        fase = 'ver'; vidas--; cont.querySelector('.ec-v').textContent = vidas; MECA.sonido.fallo();
        casillas(true); $s.children[pos] && $s.children[pos].classList.add('mal');
        $m.textContent = `Era «${serie.join('')}».` + (vidas > 0 ? ' Otra serie igual de larga.' : ''); sig();
      }
    }
    mostrar();
    MECA.teclaJuego = tecla;
    return () => { fin = true; timers.forEach(clearTimeout); if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
