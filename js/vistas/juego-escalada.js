/* Minijuego «escalada»: Octavio sube por las rocas de un arrecife hasta la superficie.
   Cada plataforma tiene una secuencia de 3 letras que mezcla teclas nuevas y ya aprendidas.
   Al completarla, salta a la siguiente. Si falla, la letra se marca en rojo y Octavio no
   avanza hasta teclear la correcta. */
(function () {
  const U = MECA.util;
  const ALTO = 118;           // distancia vertical entre plataformas (px)
  const XS = [14, 56, 30, 66, 20, 50, 70, 34, 60, 16];

  function secuencias(nuevas, conocidas, n) {
    const N = [...nuevas], K = [...conocidas];
    return Array.from({ length: n }, () => {
      const s = [U.pick(N)];
      while (s.length < 3) s.push(K.length && Math.random() < .45 ? U.pick(K) : U.pick(N));
      return U.barajar(s);
    });
  }

  /* op: {nuevas, conocidas, plataformas, teclado}; alTerminar(res) */
  MECA.juegos.escalada = function (cont, op, alTerminar) {
    const n = op.plataformas || 6;
    const seqs = secuencias(op.nuevas || op.letras, op.conocidas || '', n);
    const C = MECA.juegos.contador();
    let cur = 0, pos = 0, saltando = false;
    const plataformas = [{ x: 40, y: 20, seq: null }].concat(seqs.map((s, i) => ({ x: XS[(i + 1) % XS.length], y: 20 + (i + 1) * ALTO, seq: s })));
    const alto = plataformas[plataformas.length - 1].y + 200;
    cont.innerHTML = `<div class="escalada">
      <div class="esc-cab"><span>Siguiente salto:</span><span class="esc-seq" aria-live="polite"></span><span class="esc-cuenta">0 / ${n}</span></div>
      <div class="esc-escena"><div class="esc-mundo" style="height:${alto}px">
        <div class="esc-superficie" style="bottom:${alto - 90}px"><span>☀️</span></div>
        ${plataformas.map((p, i) => `<div class="esc-roca${i === n ? ' cima' : ''}${i === 0 ? ' suelo' : ''}" style="left:${p.x}%;bottom:${p.y}px">${p.seq ? `<div class="esc-letras">${p.seq.map(c => `<span>${U.esc(c === ' ' ? '␣' : c)}</span>`).join('')}</div>` : ''}${i === n ? '<span class="esc-meta" aria-hidden="true">🏁</span>' : ''}</div>`).join('')}
        <div class="esc-pulpo">${MECA.pulpo({ animo: 'feliz', titulo: 'Octavio escalando' })}</div>
        <i class="burbuja" style="left:8%;--d:7s"></i><i class="burbuja" style="left:40%;--d:9s;--r:2s"></i><i class="burbuja" style="left:78%;--d:6s;--r:1s"></i><i class="burbuja" style="left:90%;--d:10s;--r:3s"></i>
      </div></div></div>`;
    const mundo = cont.querySelector('.esc-mundo'), pulpo = cont.querySelector('.esc-pulpo'), seqEl = cont.querySelector('.esc-seq'), cuenta = cont.querySelector('.esc-cuenta');
    const rocas = cont.querySelectorAll('.esc-roca');
    function colocar() {
      const p = plataformas[cur];
      pulpo.style.left = `calc(${p.x}% + 6px)`; pulpo.style.bottom = (p.y + 26) + 'px';
      mundo.style.transform = `translateY(${Math.max(0, p.y - 40)}px)`;
    }
    function pintarSeq() {
      const obj = plataformas[cur + 1]; if (!obj) { seqEl.innerHTML = ''; return; }
      seqEl.innerHTML = obj.seq.map((c, i) => `<b class="${i < pos ? 'ok' : i === pos ? 'act' : ''}">${U.esc(c === ' ' ? '␣' : c)}</b>`).join('');
      rocas.forEach((r, i) => r.classList.toggle('objetivo', i === cur + 1));
      rocas[cur + 1].querySelectorAll('.esc-letras span').forEach((s, i) => { s.className = i < pos ? 'ok' : i === pos ? 'act' : ''; });
      op.teclado && op.teclado.resaltar(obj.seq[pos] ?? null);
    }
    function tecla(e) {
      const ch = MECA.juegos.caracter(e); if (ch === null) return;
      e.preventDefault();
      if (saltando) return;
      const obj = plataformas[cur + 1]; if (!obj) return;
      const esperada = obj.seq[pos], ok = ch === esperada;
      C.pulsa(esperada, ok); op.teclado && op.teclado.pulsar(ch);
      if (!ok) {
        MECA.sonido.fallo();
        const b = seqEl.children[pos]; b.classList.add('mal');
        const s = rocas[cur + 1].querySelectorAll('.esc-letras span')[pos]; s.classList.add('mal');
        pulpo.classList.remove('duda'); void pulpo.offsetWidth; pulpo.classList.add('duda');
        return;
      }
      MECA.sonido.tecla(false);
      pos++;
      pintarSeq(); /* también la última letra se pone en verde antes del salto */
      if (pos < 3) return;
      /* secuencia completa: salto */
      saltando = true;
      setTimeout(() => {
      pos = 0; cur++;
      cuenta.textContent = `${cur} / ${n}`;
      MECA.sonido.salto();
      pulpo.classList.add('salta');
      colocar();
      setTimeout(() => {
        pulpo.classList.remove('salta'); saltando = false;
        rocas[cur].classList.add('hecha');
        if (cur >= n) { op.teclado && op.teclado.resaltar(null); MECA.teclaJuego = null; seqEl.innerHTML = '<b class="ok">¡Cima!</b>'; MECA.sonido.fin(); setTimeout(() => alTerminar(C.resultado()), 700); return; }
        pintarSeq();
      }, 520);
      }, 220);
    }
    colocar(); pintarSeq();
    MECA.teclaJuego = tecla;
    return () => { if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
