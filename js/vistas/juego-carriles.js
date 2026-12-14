/* Minijuego «carriles»: cola de 4 filas con una letra cada una, a la izquierda o a la derecha
   según su lado del teclado. Se teclea la de abajo: acierto = check verde y la cola baja;
   fallo = la fila se pone roja. El teclado resalta la tecla y la columna del dedo. */
(function () {
  const U = MECA.util;
  MECA.juegos = MECA.juegos || {};
  const VISIBLES = 4;

  /* Utilidad común de los minijuegos: lleva la cuenta de pulsaciones y arma el resultado */
  MECA.juegos.contador = function () {
    const C = { ks: 0, good: 0, err: 0, teclas: {}, miss: {}, t0: 0 };
    C.pulsa = (esperada, ok) => {
      if (!C.t0) C.t0 = performance.now();
      C.ks++; const v = C.teclas[esperada] || (C.teclas[esperada] = [0, 0]);
      if (ok) { C.good++; v[0]++; } else { C.err++; v[1]++; C.miss[esperada] = (C.miss[esperada] || 0) + 1; }
    };
    C.resultado = () => {
      const s = Math.max(1, (performance.now() - (C.t0 || performance.now())) / 1000);
      return { ks: C.ks, good: C.good, err: C.err, s: Math.round(s), chars: C.good, correctas: C.good, ppm: Math.round(C.good / 5 / (s / 60)), bruto: Math.round(C.ks / 5 / (s / 60)), prec: C.ks ? Math.round(C.good / C.ks * 1000) / 10 : 100, teclas: C.teclas, miss: C.miss, secs: [], pares: {}, palabras: {} };
    };
    return C;
  };
  /* Tecla pulsada → carácter comparable (ignora modificadores y teclas especiales) */
  MECA.juegos.caracter = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return null;
    if (e.key === ' ' || e.key === 'Spacebar') return ' ';
    return e.key.length === 1 ? e.key : null;
  };
  MECA.juegos.lado = ch => { const i = MECA.tecla.info(ch); return !i || i.dedo === 8 ? 'centro' : i.dedo <= 3 ? 'izq' : 'der'; };
  const mostrar = ch => ch === ' ' ? '␣' : ch;

  /* op: {letras, n, teclado}; alTerminar(res) */
  MECA.juegos.carriles = function (cont, op, alTerminar) {
    const letras = [...op.letras];
    let anterior = null;
    const nueva = () => { let c; do { c = U.pick(letras); } while (letras.length > 1 && c === anterior && Math.random() < .7); anterior = c; return c; };
    const cola = Array.from({ length: Math.min(VISIBLES, op.n) }, nueva);
    let hechas = 0, generadas = cola.length, bloqueado = false;
    const C = MECA.juegos.contador();
    cont.innerHTML = `<div class="carriles" aria-live="polite">
      <div class="car-cab"><span>Teclea la letra de la fila de abajo</span><span class="car-cuenta">0 / ${op.n}</span></div>
      <div class="car-pista"></div></div>`;
    const pista = cont.querySelector('.car-pista'), cuenta = cont.querySelector('.car-cuenta');
    function pintar() {
      /* la cola se pinta de arriba (última) a abajo (la activa) */
      pista.innerHTML = cola.slice().reverse().map((c, i, a) => {
        const activa = i === a.length - 1;
        return `<div class="car-fila${activa ? ' activa' : ''}"><span class="car-letra ${MECA.juegos.lado(c)}">${U.esc(mostrar(c))}</span>${activa ? '<span class="car-marca" aria-hidden="true"></span>' : ''}</div>`;
      }).join('');
      op.teclado && op.teclado.resaltar(cola[0]);
    }
    function tecla(e) {
      const ch = MECA.juegos.caracter(e); if (ch === null || bloqueado) return;
      e.preventDefault();
      const obj = cola[0]; if (obj === undefined) return;
      const ok = ch === obj;
      C.pulsa(obj, ok);
      op.teclado && op.teclado.pulsar(ch);
      const fila = pista.lastElementChild;
      if (!ok) { MECA.sonido.fallo(); fila.classList.remove('mal'); void fila.offsetWidth; fila.classList.add('mal'); return; }
      MECA.sonido.tecla(false);
      fila.classList.remove('mal'); fila.classList.add('bien');
      hechas++; cuenta.textContent = `${hechas} / ${op.n}`;
      bloqueado = true;
      setTimeout(() => {
        bloqueado = false;
        cola.shift();
        if (generadas < op.n) { cola.push(nueva()); generadas++; }
        if (!cola.length) { op.teclado && op.teclado.resaltar(null); MECA.teclaJuego = null; MECA.sonido.acierto(); alTerminar(C.resultado()); return; }
        pintar();
        pista.classList.remove('baja'); void pista.offsetWidth; pista.classList.add('baja');
      }, 160);
    }
    pintar();
    MECA.teclaJuego = tecla;
    return () => { if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
