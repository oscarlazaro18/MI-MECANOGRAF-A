/* Minijuego «Salta rocas»: tu pulpo avanza por el fondo del mar y le salen rocas al paso. Cada roca
   lleva una palabra: escríbela entera antes de que llegue y el pulpo la salta con un salto en arco
   (sube, flota un instante y baja al otro lado). Si la roca llega y la palabra no está completa,
   choca, la roca se rompe y pierdes una vida (hay 3); el juego sigue con las que te queden.
   Empieza lento y cada roca superada acelera un poco.
   Palabras: en una lección, solo con sus letras; desde la sala de minijuegos (op.variado) se usa
   todo el diccionario de la web con las letras elegidas, sin repetir hasta agotar la bolsa.
   Fondo: agua en degradado, rayos de luz, montes lejanos y algas con parallax, peces, burbujas y
   arena que avanza a la velocidad de las rocas. Con «reducir movimiento» el fondo queda quieto.
   op: {letras, velocidad (0.75-1.35), teclado, variado, tildes, soloTilde (solo palabras con tilde), n (rocas en una lección; sin n, hasta perder las vidas)}; alTerminar(res) */
(function () {
  const U = MECA.util, J = MECA.juegos = MECA.juegos || {};
  (J.info = J.info || {}).rocas = { nombre: 'Salta rocas', icono: '⛰️', ayuda: 'Escribe la palabra de cada roca antes de que llegue y tu pulpo la saltará. Tienes 3 vidas y cada vez va más rápido.', fin: '¡Fin del viaje por el mar!', min: 3, necesitaTeclado: false };
  /* icono ⛰️ (no 🪨): los emojis de 2020-2021 como 🪨 o 🫧 no se ven en Windows 10 y salía un cuadro vacío */

  const quieto = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* piezas del fondo (SVG en línea, colores por variables CSS para claro y oscuro) */
  const ALGA = (h, c) => `<svg viewBox="0 0 30 ${h}" width="30" height="${h}" aria-hidden="true"><path d="M15 ${h} C 5 ${h * .75}, 25 ${h * .55}, 13 ${h * .3} S 20 ${h * .08}, 15 0" fill="none" stroke="var(${c})" stroke-width="7" stroke-linecap="round"/><path d="M15 ${h * .62} q 9 -6 12 -16 M14 ${h * .4} q -9 -5 -11 -14" fill="none" stroke="var(${c})" stroke-width="5" stroke-linecap="round"/></svg>`;
  const PEZ = `<svg viewBox="0 0 40 22" aria-hidden="true"><path d="M30 11 L40 2 L40 20 Z" fill="var(--sr-pez)"/><ellipse cx="17" cy="11" rx="16" ry="9" fill="var(--sr-pez)"/><circle cx="8" cy="9" r="2" fill="#1b2430"/></svg>`;
  const ROCAS = [
    '<path d="M4 56 C 2 34, 14 12, 34 8 C 54 4, 70 22, 72 40 L74 56 Z" fill="var(--sr-roca)"/><path d="M48 56 C 60 46, 66 34, 62 22 C 70 30, 74 44, 74 56 Z" fill="var(--sr-roca2)"/><path d="M18 22 C 24 14, 32 12, 40 12" stroke="rgba(255,255,255,.28)" stroke-width="4" fill="none" stroke-linecap="round"/>',
    '<path d="M2 56 C 4 40, 10 26, 24 22 C 30 10, 50 8, 58 20 C 70 24, 76 40, 76 56 Z" fill="var(--sr-roca)"/><path d="M52 56 C 62 46, 64 32, 58 22 C 70 26, 76 40, 76 56 Z" fill="var(--sr-roca2)"/><path d="M14 34 C 18 28, 24 24, 30 24" stroke="rgba(255,255,255,.25)" stroke-width="4" fill="none" stroke-linecap="round"/>',
    '<path d="M6 56 C 4 44, 8 30, 20 26 C 22 16, 34 10, 44 14 C 58 12, 70 26, 70 40 L72 56 Z" fill="var(--sr-roca)"/><path d="M50 56 C 60 48, 62 34, 56 18 C 66 24, 72 40, 72 56 Z" fill="var(--sr-roca2)"/><circle cx="26" cy="40" r="3" fill="var(--sr-roca2)"/><circle cx="36" cy="30" r="2" fill="var(--sr-roca2)"/>'
  ];
  const ADORNO = ['', `<path d="M60 14 q 2 -10 -2 -16 M64 16 q 6 -8 4 -16" stroke="var(--sr-alga)" stroke-width="3" fill="none" stroke-linecap="round"/>`, `<path d="M16 24 l3 -6 3 6 -6 -4 h7 z" fill="#f0a35b"/>`];

  /* Bolsa de palabras sin repetir: se baraja y se vuelve a llenar al vaciarse */
  function bolsaPalabras(op) {
    const letras = [...new Set([...(op.letras || 'asdfjklñ').toLowerCase()].filter(c => /[a-zñ]/.test(c)))].join('') || 'asdfjklñ';
    const G = MECA.gen;
    let base = [];
    if (G) {
      const ok = new Set([...letras]);
      const sinTilde = c => 'áéíóúü'.includes(c) ? 'aeiouu'['áéíóúü'.indexOf(c)] : c;
      const vale = w => /^[a-zñáéíóúü]+$/.test(w) && [...w].every(c => ok.has(c) || (op.tildes && 'áéíóúü'.includes(c) && ok.has(sinTilde(c))));
      base = G.diccionario().filter(w => w.length >= (op.variado ? 3 : 2) && w.length <= 9 && vale(w));
      if (op.soloTilde) base = base.filter(w => /[áéíóúü]/.test(w));
      /* desde la sala, si las letras elegidas dan muy pocas palabras, se abre a todas */
      if (op.variado && base.length < 120) base = G.diccionario().filter(w => w.length >= 3 && w.length <= 9 && /^[a-zñ]+$/.test(w));
    }
    const porLargo = {};
    base.forEach(w => (porLargo[w.length] = porLargo[w.length] || []).push(w));
    const bolsas = {};
    let ultima = '';
    return function (largo) {
      /* palabras de largo-2 a largo; si no hay bastantes, se amplía el margen */
      let cand = [];
      for (let m = 2; m <= 6 && cand.length < 6; m++) { cand = []; for (let l = Math.max(2, largo - m); l <= largo + (m > 2 ? m - 2 : 0); l++) cand = cand.concat(porLargo[l] || []); }
      if (!cand.length) cand = base;
      if (!cand.length) return G ? G.grupos(letras, 1, [2, Math.min(5, largo)])[0] : U.pick([...letras]).repeat(3);
      const k = cand.length + ':' + largo;
      if (!bolsas[k] || !bolsas[k].length) bolsas[k] = U.barajar(cand.slice());
      let w = bolsas[k].pop();
      if (w === ultima && bolsas[k].length) w = bolsas[k].pop();
      ultima = w;
      return w;
    };
  }

  J.rocas = function (cont, op, alTerminar) {
    const palabraDe = bolsaPalabras(op);
    const C = J.contador();
    const V0 = 0.1 * (op.velocidad || 1);  /* fracción del ancho por segundo al empezar */
    const VMAX = 0.42, ACEL = 1.06, PULPO_X = 0.14;
    const sinMov = quieto();
    let vidas = 3, puntos = 0, superadas = 0, vel = V0, fin = false, empezado = false, raf = 0, ult = 0, tCuenta = null, recorrido = 0, reloj = 0, creadas = 0;
    const rocas = []; /* {w, x, hecho, roto, saltada, pos, el} */
    /* estado del pulpo: quieto, salto (con t0 y duración) o golpe */
    const P = { modo: 'nada', t0: 0, dur: 0, alto: 0, roca: null, aterriza: -1 };

    const pulpoSvg = MECA.avatar ? MECA.avatar.miPulpo({ animo: 'animo' }) : MECA.pulpo({ animo: 'animo' });
    const algas = Array.from({ length: 7 }, (_, i) => ({ x: i / 7 + Math.random() * .08, h: 50 + Math.round(Math.random() * 60), c: i % 2 ? '--sr-alga' : '--sr-alga2', d: (2.6 + Math.random() * 1.8).toFixed(2) }));
    cont.innerHTML = `<div class="rocas"><div class="jg-cab"><span class="sr-vidas" aria-label="Vidas">Vidas <b class="sr-v">3</b> <span class="sr-cor" aria-hidden="true">❤️❤️❤️</span></span><span>Puntos <b class="sr-p">0</b></span><span>Rocas <b class="sr-r">0</b></span><span class="sr-vel" aria-label="Velocidad">🌊 x<b class="sr-x">1,0</b></span></div>
      <div class="sr-mar${sinMov ? ' quieto' : ''}" aria-hidden="true">
        <div class="sr-luz"></div><div class="sr-lejos"></div>
        <div class="sr-peces">${[0, 1, 2].map(i => `<span class="sr-pez p${i}">${PEZ}</span>`).join('')}</div>
        <div class="sr-algas">${algas.map(a => `<span class="sr-alga" style="--d:${a.d}s">${ALGA(a.h, a.c)}</span>`).join('')}</div>
        <div class="sr-burbujas">${Array.from({ length: 9 }, (_, i) => `<i style="left:${(6 + i * 11 + Math.random() * 6).toFixed(1)}%;--d:${(5 + Math.random() * 5).toFixed(1)}s;--r:${(-Math.random() * 9).toFixed(1)}s;--s:${(4 + Math.random() * 7).toFixed(0)}px"></i>`).join('')}</div>
        <div class="sr-suelo"></div>
        <div class="sr-capa"></div>
        <div class="sr-sombra"></div>
        <div class="sr-pulpo">${pulpoSvg}<span class="sr-estrellas">💫</span></div>
      </div>
      <div class="sr-palabra" aria-live="off"></div>
      <p class="mute sr-msg" role="status">Prepárate… La primera roca sale en 3 segundos.</p></div>`;
    const $ = s => cont.querySelector(s);
    const mar = $('.sr-mar'), capa = $('.sr-capa'), pul = $('.sr-pulpo'), sombra = $('.sr-sombra'), $pal = $('.sr-palabra'), $msg = $('.sr-msg');
    const lejos = $('.sr-lejos'), suelo = $('.sr-suelo'), algasEl = [...cont.querySelectorAll('.sr-alga')];
    const ancho = () => mar.clientWidth || 600;
    const pulpoW = () => pul.offsetWidth || 80;

    function palabra() { return palabraDe(Math.min(9, 3 + Math.floor(superadas / 3))); }
    function nuevaRoca() {
      const w = palabra(), v = Math.floor(Math.random() * ROCAS.length), esc = (0.85 + Math.random() * 0.3).toFixed(2);
      const el = document.createElement('div'); el.className = 'sr-roca'; el.style.setProperty('--e', esc);
      el.innerHTML = `<span class="sr-w">${[...w].map(c => `<i>${U.esc(c)}</i>`).join('')}</span><svg class="sr-piedra" viewBox="0 0 78 58" aria-hidden="true">${ROCAS[v]}${ADORNO[Math.floor(Math.random() * ADORNO.length)]}</svg><span class="sr-trozos"><i></i><i></i><i></i><i></i></span>`;
      capa.appendChild(el); creadas++;
      rocas.push({ w, x: 1.08, hecho: false, pos: 0, el });
    }
    const objetivo = () => rocas.find(r => !r.hecho && !r.roto);
    function pintarPalabra() {
      const r = objetivo();
      rocas.forEach(x => x.el.classList.toggle('obj', x === r));
      if (!r) { $pal.innerHTML = ''; op.teclado && op.teclado.resaltar(null); return; }
      $pal.innerHTML = [...r.w].map((c, i) => `<span class="${i < r.pos ? 'ok' : i === r.pos ? 'cur' : ''}">${U.esc(c)}</span>`).join('');
      r.el.querySelectorAll('.sr-w i').forEach((x, i) => x.classList.toggle('ok', i < r.pos));
      op.teclado && op.teclado.resaltar(r.w[r.pos]);
    }
    function cabecera() {
      $('.sr-v').textContent = vidas; $('.sr-cor').textContent = '❤️'.repeat(Math.max(0, vidas)) + '🤍'.repeat(3 - Math.max(0, vidas));
      $('.sr-p').textContent = puntos; $('.sr-r').textContent = superadas; $('.sr-x').textContent = U.num(vel / V0, 1);
    }
    /* Duración del salto: lo que tarda la roca en pasar por debajo del pulpo (con márgenes) */
    function duracionSalto(r) {
      const W = ancho(), rocaW = (r.el.querySelector('.sr-piedra').getBoundingClientRect().width || 70);
      const dist = (rocaW + pulpoW() * 0.8) / W; /* fracción a recorrer bajo el pulpo */
      return U.clamp ? U.clamp(dist / vel, 0.7, 1.5) : Math.min(1.5, Math.max(0.7, dist / vel));
    }
    function empezarSalto(r, t) {
      P.modo = 'salto'; P.t0 = t; P.dur = duracionSalto(r); P.roca = r; r.saltada = true;
      P.alto = Math.min(mar.clientHeight * 0.48, 70 + (r.el.querySelector('.sr-piedra').getBoundingClientRect().height || 50) * 1.2);
      pul.classList.remove('golpe');
      MECA.sonido.salto ? MECA.sonido.salto() : null;
    }
    function chocar(r, t) {
      r.roto = true; r.el.classList.remove('obj'); r.el.classList.add('choque');
      P.modo = 'golpe'; P.t0 = t; P.dur = 0.7; pul.classList.add('golpe');
      vidas--; MECA.sonido.fallo && MECA.sonido.fallo();
      [...r.w.slice(r.pos)].forEach(c => { C.miss[c] = (C.miss[c] || 0) + 1; });
      mar.classList.remove('flash'); void mar.offsetWidth; mar.classList.add('flash');
      $msg.textContent = vidas > 0 ? `¡Choque! Te ${vidas === 1 ? 'queda 1 vida' : 'quedan ' + vidas + ' vidas'}. ¡Sigue!` : '¡Sin vidas!';
      cabecera();
      if (vidas <= 0 || (op.n && superadas + (3 - vidas) >= op.n)) terminar();
      else pintarPalabra();
    }
    /* Pose del pulpo en cada fotograma (todo por JS: sin animaciones CSS que se pisen) */
    function posePulpo(t) {
      let y = 0, rot = 0, sx = 1, sy = 1, dx = 0;
      if (P.modo === 'salto') {
        const k = (t - P.t0) / P.dur;
        if (k >= 1) { P.modo = 'nada'; P.aterriza = t; }
        else {
          /* arco: sube rápido, flota arriba (estamos bajo el agua) y baja suave */
          y = P.alto * Math.pow(Math.sin(Math.PI * k), 0.75);
          rot = -14 * Math.cos(Math.PI * k);                  /* morro arriba al subir, abajo al bajar */
          const est = k < 0.15 ? 1 + 0.18 * (1 - k / 0.15) : 1;  /* estirado al despegar */
          sx = 1 / Math.sqrt(est); sy = est;
        }
      } else if (P.modo === 'golpe') {
        const k = (t - P.t0) / P.dur;
        if (k >= 1) { P.modo = 'nada'; pul.classList.remove('golpe'); }
        else { dx = -26 * Math.sin(Math.PI * k); rot = -22 * Math.sin(Math.PI * k) * (1 - k); y = 18 * Math.sin(Math.PI * k); }
      }
      if (P.modo === 'nada') {
        const a = t - P.aterriza;
        if (P.aterriza >= 0 && a < 0.22) { const q = Math.sin(Math.PI * a / 0.22); sy = 1 - 0.2 * q; sx = 1 + 0.16 * q; }
        else if (!sinMov) { y = 3 * Math.sin(t * 3.2); sy = 1 + 0.025 * Math.sin(t * 6.4); }
      }
      pul.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), ${(-y).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      const s = Math.max(0.35, 1 - y / (P.alto || 120) * 0.65);
      sombra.style.transform = `translateX(calc(-50% + ${dx.toFixed(1)}px)) scale(${s.toFixed(2)})`;
      sombra.style.opacity = (0.35 * s).toFixed(2);
    }
    function fondo() {
      if (sinMov) return;
      const lx = (-recorrido * 0.18).toFixed(1) + 'px 100%'; lejos.style.webkitMaskPosition = lx; lejos.style.maskPosition = lx;
      suelo.style.backgroundPositionX = (-recorrido).toFixed(1) + 'px';
      const W = ancho(), span = W * 1.15;
      algasEl.forEach((el, i) => {
        let x = (algas[i].x * span - recorrido * 0.5) % span; if (x < 0) x += span;
        el.style.transform = `translateX(${(x - W * 0.08).toFixed(1)}px)`;
      });
    }
    function paso(ms) {
      if (fin) return;
      const t = ms / 1000, dt = Math.min(0.05, t - (ult || t)); ult = t; reloj = t;
      recorrido += vel * ancho() * dt;
      rocas.forEach(r => {
        r.x -= vel * dt;
        r.el.style.left = (r.x * 100).toFixed(2) + '%';
        /* salta cuando la roca está a medio salto de distancia; si ya está más cerca, salta ya */
        if (r.hecho && !r.saltada && P.modo !== 'salto') {
          const d = duracionSalto(r) * vel / 2;
          if (r.x <= PULPO_X + d) empezarSalto(r, t);
        }
        const toca = PULPO_X + (pulpoW() * 0.3 + 26) / ancho();
        if (!r.hecho && !r.roto && r.x <= toca) chocar(r, t);
      });
      for (let i = rocas.length - 1; i >= 0; i--) if (rocas[i].x < -0.15 || (rocas[i].roto && rocas[i].x < PULPO_X - 0.12)) { rocas[i].el.remove(); rocas.splice(i, 1); }
      const ultR = rocas[rocas.length - 1];
      const hueco = Math.max(0.34, 0.45 - superadas * 0.005);
      if (!fin && !(op.n && creadas >= op.n) && (!ultR || ultR.x < 1.08 - hueco)) { nuevaRoca(); pintarPalabra(); }
      posePulpo(t); fondo();
      if (!fin) raf = requestAnimationFrame(paso);
    }
    function reposo(ms) { /* antes de empezar: el pulpo respira y las algas se mueven */
      if (empezado || fin) return; posePulpo(ms / 1000); raf = requestAnimationFrame(reposo);
    }
    function empezar() {
      if (empezado || fin) return; empezado = true; cancelAnimationFrame(raf);
      $msg.textContent = '¡Escribe la palabra de la roca!';
      nuevaRoca(); pintarPalabra();
      raf = requestAnimationFrame(paso);
    }
    function terminar() {
      if (fin) return; fin = true; cancelAnimationFrame(raf); clearTimeout(tCuenta);
      if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; op.teclado && op.teclado.resaltar(null);
      const r = C.resultado(); r.puntos = puntos; r.resumen = `${superadas} ${superadas === 1 ? 'roca saltada' : 'rocas saltadas'} · velocidad final x${U.num(vel / V0, 1)}`;
      /* deja terminar el tropiezo antes del resumen */
      const t0 = performance.now();
      const fin2 = ms => { posePulpo(ms / 1000); if (performance.now() - t0 < 900) requestAnimationFrame(fin2); };
      requestAnimationFrame(fin2);
      setTimeout(() => alTerminar(r), 1100);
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
          r.hecho = true; r.el.querySelectorAll('.sr-w i').forEach(x => x.classList.add('ok')); r.el.classList.add('hecha');
          superadas++; puntos += 10 + r.w.length * 3 + Math.round((vel / V0 - 1) * 10);
          vel = Math.min(VMAX, vel * ACEL);
          $msg.textContent = U.pick(['¡Hop!', '¡Salto!', '¡Bien!', '¡Arriba!', '¡Allá va!']);
          cabecera();
          if (op.n && superadas + (3 - vidas) >= op.n) { $msg.textContent = '¡Viaje completado!'; setTimeout(terminar, 1300); }
        }
        pintarPalabra();
      } else {
        C.pulsa(esp, false); MECA.sonido.tecla(true);
        $pal.classList.remove('mal'); void $pal.offsetWidth; $pal.classList.add('mal');
      }
    }
    MECA.teclaJuego = tecla;
    tCuenta = setTimeout(empezar, 3000);
    raf = requestAnimationFrame(reposo);
    return () => { fin = true; cancelAnimationFrame(raf); clearTimeout(tCuenta); if (MECA.teclaJuego === tecla) MECA.teclaJuego = null; };
  };
})();
