/* Minijuego «Contrarreloj»: 30 segundos para teclear todas las letras que puedas, una a una.
   Las rachas sin fallo multiplican los puntos. op: {letras, segundos, teclado}; alTerminar(res) */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).sprint = { nombre: 'Contrarreloj', icono: '⚡', ayuda: 'Tienes 30 segundos. Teclea la letra grande; cada 10 seguidas sin fallo sube el multiplicador.', fin: '¡Tiempo!', min: 1 };
  J.sprint = function (cont, op, alTerminar) {
    const letras = [...op.letras].filter(c => c !== ' ');
    const S = op.segundos || 30;
    const C = J.contador();
    let obj = null, puntos = 0, racha = 0, t0 = 0, fin = false, iv = 0;
    cont.innerHTML = `<div class="sprint"><div class="jg-cab"><span>⏱️ <b class="sp-t">${S}</b> s</span><span>Puntos <b class="sp-p">0</b></span><span>× <b class="sp-x">1</b></span></div>
      <div class="sp-letra" aria-live="polite"></div><div class="sp-hechas" aria-hidden="true"></div><div class="sp-sig mute"></div><p class="mute sp-msg">El tiempo empieza con tu primera pulsación.</p></div>`;
    const $l = cont.querySelector('.sp-letra'), $h = cont.querySelector('.sp-hechas'), $n = cont.querySelector('.sp-sig'), T = op.teclado;
    let sig = U.pick(letras);
    function nueva() { obj = sig; do { sig = U.pick(letras); } while (letras.length > 1 && sig === obj && Math.random() < .7); $l.textContent = obj; $n.textContent = 'después: ' + sig; T && T.resaltar(obj); }
    /* acierto: la caja parpadea en verde y la letra acertada se queda en verde en la fila de acertadas */
    function bien(c) {
      $l.classList.remove('mal', 'bien'); void $l.offsetWidth; $l.classList.add('bien');
      const b = document.createElement('b'); b.textContent = c; $h.appendChild(b);
      while ($h.children.length > 10) $h.firstChild.remove();
    }
    const mult = () => 1 + Math.min(4, Math.floor(racha / 10));
    function terminar() {
      fin = true; clearInterval(iv); MECA.teclaJuego = null; T && T.resaltar(null);
      const r = C.resultado(); r.s = S; r.ppm = Math.round(C.good / 5 / (S / 60)); r.puntos = puntos; r.resumen = `${C.good} letras en ${S} s`; alTerminar(r);
    }
    function tecla(e) {
      const ch = J.caracter(e); if (ch === null || fin) return; e.preventDefault();
      T && T.pulsar(ch);
      if (!t0) { t0 = performance.now(); cont.querySelector('.sp-msg').textContent = ''; iv = setInterval(() => { const q = Math.max(0, S - (performance.now() - t0) / 1000); cont.querySelector('.sp-t').textContent = Math.ceil(q); if (q <= 0) terminar(); }, 100); }
      const ok = ch === obj; C.pulsa(obj, ok);
      if (ok) { racha++; puntos += 5 * mult(); MECA.sonido.tecla(false); bien(obj); nueva(); }
      else { racha = 0; MECA.sonido.tecla(true); $l.classList.remove('mal'); void $l.offsetWidth; $l.classList.add('mal'); }
      cont.querySelector('.sp-p').textContent = puntos; cont.querySelector('.sp-x').textContent = mult();
    }
    nueva();
    MECA.teclaJuego = tecla;
    return () => { fin = true; clearInterval(iv); if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
