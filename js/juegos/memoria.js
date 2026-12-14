/* Minijuego «¿Qué tecla es?»: el teclado de la pantalla se queda sin letras y se ilumina una
   tecla. Hay que pulsar la letra que está en esa posición. Entrena el mapa del teclado en la
   cabeza. Si fallas, se muestra cuál era. op: {letras, n, teclado}; alTerminar(res) */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).memoria = { nombre: '¿Qué tecla es?', icono: '🧠', ayuda: 'El teclado se queda sin letras. Pulsa la tecla que está iluminada: tienes que saber cuál es por su posición.', fin: '¡Qué memoria!', min: 2, necesitaTeclado: true };
  J.memoria = function (cont, op, alTerminar) {
    const T = op.teclado;
    const letras = [...op.letras].filter(c => /[a-zñ]/.test(c));
    if (!letras.length) letras.push('f', 'j');
    const n = op.n || 12;
    const C = J.contador();
    let ronda = 0, puntos = 0, racha = 0, obj = null, bloqueado = false, fin = false;
    cont.innerHTML = `<div class="memoria"><div class="jg-cab"><span>Ronda <b class="mm-r">1</b> / ${n}</span><span>Puntos <b class="mm-p">0</b></span><span>Racha <b class="mm-s">0</b></span></div><p class="mm-msg" aria-live="polite">¿Qué tecla está iluminada en el teclado de abajo?</p></div>`;
    const msg = cont.querySelector('.mm-msg');
    T && T.el.classList.add('sin-letras');
    const keyEl = k => T && T.el.querySelector(`.k[data-k="${CSS.escape(k)}"]`);
    function nueva() {
      let c; do { c = U.pick(letras); } while (letras.length > 1 && c === obj);
      obj = c; T && T.marcar(obj, 'next');
      cont.querySelector('.mm-r').textContent = ronda + 1;
    }
    function terminar() {
      fin = true; MECA.teclaJuego = null;
      if (T) { T.el.classList.remove('sin-letras'); T.marcar('', 'next'); }
      const r = C.resultado(); r.puntos = puntos; r.resumen = `${C.good} de ${n} acertadas`; alTerminar(r);
    }
    function tecla(e) {
      const ch = J.caracter(e); if (ch === null || bloqueado || fin) return; e.preventDefault();
      const c = ch.toLowerCase(), ok = c === obj;
      C.pulsa(obj, ok); bloqueado = true;
      const el = keyEl(obj);
      if (ok) { racha++; puntos += 10 + racha * 2; MECA.sonido.acierto(); msg.textContent = U.pick(['¡Esa es!', '¡Bien!', '¡Exacto!', '¡Muy bien!']); el && el.classList.add('acierto'); }
      else { racha = 0; MECA.sonido.fallo(); msg.innerHTML = `Era la <b>${U.esc(obj.toUpperCase())}</b>${MECA.tecla.info(obj) ? ', con el ' + MECA.tecla.info(obj).nombreDedo : ''}.`; el && el.classList.add('revela'); const m = keyEl(c); m && m.classList.add('fallo'); }
      cont.querySelector('.mm-p').textContent = puntos; cont.querySelector('.mm-s').textContent = racha;
      setTimeout(() => {
        T && T.el.querySelectorAll('.acierto,.revela,.fallo').forEach(x => x.classList.remove('acierto', 'revela', 'fallo'));
        bloqueado = false; ronda++;
        if (ronda >= n) terminar(); else { msg.textContent = '¿Y esta?'; nueva(); }
      }, ok ? 450 : 1300);
    }
    nueva();
    MECA.teclaJuego = tecla;
    return () => { fin = true; if (T) { T.el.classList.remove('sin-letras'); T.marcar('', 'next'); } if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
