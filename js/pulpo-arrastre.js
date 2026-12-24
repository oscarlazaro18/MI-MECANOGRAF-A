/* Octavio arrastrable en TODAS las páginas (cualquier svg.pulpo salvo el de los minijuegos donde es la
   ficha del juego). Imita la mascota de Claude Code: lo coges y cuelga balanceándose; si lo sueltas por
   ENCIMA de su sitio abre un paracaídas a rayas y baja meciéndose con ojos felices; si lo sueltas a su
   altura vuelve con dos propulsores dejando estela de humo; si lo sueltas por DEBAJO cae fuera de la
   pantalla y al rato vuelve volando desde abajo. Al posarse hace polvo y un pequeño rebote.
   Se dibuja una copia flotante (position:fixed) y el original queda invisible en su hueco, así funciona
   en cualquier página sin que lo recorten los contenedores. Ratón: basta moverlo unos píxeles. Móvil:
   mantener el dedo un momento (deslizar sigue haciendo scroll). Esc durante el arrastre lo devuelve.
   «Reducir movimiento» del sistema: vuelve a su sitio al instante. Un clic sin arrastrar no cambia nada
   (el mimo de js/mascota.js sigue igual) y el teclado tampoco.
   Para quitarlo: borra este archivo, su línea en js/datos.js, la llamada en js/vistas/inicio.js y el
   bloque «Pulpo arrastrable» de css/app.css. */
(function () {
  const UMBRAL = 6, ESPERA_TACTIL = 280, NO = '.esc-pulpo, .sr-pulpo, [data-sin-arrastre]';
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PARACAIDAS = `<span class="pa-paraca" aria-hidden="true"><svg viewBox="0 0 120 92"><defs><clipPath id="pa-cup"><path d="M4 46 Q8 2 60 2 Q112 2 116 46 Q106 40 95 46 Q84 40 72 46 Q60 40 48 46 Q36 40 25 46 Q14 40 4 46Z"/></clipPath></defs>
    <g clip-path="url(#pa-cup)"><rect x="0" y="0" width="120" height="50" fill="#d9573a"/><rect x="25" y="0" width="23" height="50" fill="#f4e4c6"/><rect x="72" y="0" width="23" height="50" fill="#f4e4c6"/><path d="M0 30 H120 V50 H0Z" fill="#000" opacity=".08"/></g>
    <path d="M6 46 L44 90 M30 46 L50 90 M90 46 L70 90 M114 46 L76 90" stroke="#9a9ca3" stroke-width="1.6" fill="none"/></svg></span>`;
  const JETS = '<i class="pa-jet izq" aria-hidden="true"><b></b></i><i class="pa-jet der" aria-hidden="true"><b></b></i>';
  const OJOS = '<g class="pa-ojos"><ellipse cx="80" cy="82" rx="14" ry="15" class="cabeza"/><ellipse cx="120" cy="82" rx="14" ry="15" class="cabeza"/><path d="M70 88 q10 -12 20 0 M110 88 q10 -12 20 0" fill="none" stroke="#1c1f26" stroke-width="4" stroke-linecap="round"/></g>';

  let pre = null;   /* pulsación pendiente (aún no es arrastre) */
  let v = null;     /* vuelo en curso: copia flotante y su estado */

  const objetivo = t => { const s = t && t.closest && t.closest('svg.pulpo'); return s && !s.closest(NO) && !s.closest('.pa-vuelo') ? s : null; };
  const casa = () => v.orig.getBoundingClientRect();

  function crear(orig, px, py) {
    const r = orig.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'pa-vuelo';
    d.style.width = r.width + 'px'; d.style.height = r.height + 'px';
    const c = orig.cloneNode(true); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); c.classList.add('pa-copia');
    d.appendChild(c); document.body.appendChild(d);
    orig.classList.add('pa-ausente'); document.body.classList.add('pa-arrastrando');
    v = { d, svg: c, orig, w: r.width, h: r.height, x: r.left, y: r.top, ox: px - r.left, oy: py - r.top, rot: 0, sx: 1, sy: 1,
      modo: 'arrastre', t: 0, hist: [], humo: 0, raf: 0, last: performance.now() };
    d.addEventListener('pointerdown', reagarrar);
    pintar(); bucle();
  }
  function pintar() {
    v.d.style.transform = `translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px) rotate(${v.rot.toFixed(2)}deg) scale(${v.sx.toFixed(3)},${v.sy.toFixed(3)})`;
  }
  function quitarExtras() {
    v.d.querySelectorAll('.pa-paraca,.pa-jet').forEach(e => e.remove());
    v.svg.querySelector('.pa-ojos')?.remove();
    v.d.classList.remove('pa-cuelga');
  }
  function terminar() {
    if (!v) return;
    cancelAnimationFrame(v.raf); v.d.remove(); document.body.classList.remove('pa-arrastrando'); v.orig.classList.remove('pa-ausente');
    v = null;
  }

  /* --- arrastre --- */
  function arrastrar(px, py) {
    if (v.modo !== 'arrastre') { quitarExtras(); v.modo = 'arrastre'; }
    v.d.classList.add('pa-cuelga');
    const m = 8;
    v.x = Math.max(m - v.w * 0.5, Math.min(innerWidth - v.w * 0.5 - m, px - v.ox));
    v.y = Math.max(m - v.h * 0.3, Math.min(innerHeight - v.h * 0.4, py - v.oy));
    const ahora = performance.now();
    v.hist.push({ x: px, y: py, t: ahora }); while (v.hist.length > 2 && ahora - v.hist[0].t > 90) v.hist.shift();
  }
  function soltar(cancelado) {
    if (!v || v.modo !== 'arrastre') return;
    v.d.classList.remove('pa-cuelga'); document.body.classList.remove('pa-arrastrando');
    const h = v.hist, a = h[0], b = h[h.length - 1], dt = a && b && b.t > a.t ? (b.t - a.t) / 1000 : 0;
    v.vx = dt ? (b.x - a.x) / dt : 0; v.vy = dt ? (b.y - a.y) / dt : 0;
    const c = casa();
    if (!c.width || quieto()) return terminar();
    if (Math.hypot(v.x - c.left, v.y - c.top) < 6) return terminar();
    v.t = 0;
    if (cancelado) return empezarJet();
    if (v.y < c.top - Math.max(50, v.h * 0.6)) empezarParaca();
    else if (v.y > c.top + Math.max(60, v.h * 0.8)) { v.modo = 'cae'; v.vy = Math.max(v.vy, 0); v.vx *= 0.35; }
    else empezarJet();
  }
  function reagarrar(e) {
    if (!v || v.modo === 'arrastre' || e.button > 0) return;
    e.preventDefault(); e.stopPropagation();
    v.ox = e.clientX - v.x; v.oy = e.clientY - v.y; v.hist = []; v.rot = 0; v.sx = v.sy = 1;
    document.body.classList.add('pa-arrastrando'); arrastrar(e.clientX, e.clientY);
    seguirPuntero();
  }

  /* --- modos de vuelta --- */
  function empezarParaca() {
    v.modo = 'paraca'; v.y0 = v.y; v.x0 = v.x; v.vy = Math.min(Math.max(v.vy, 60), 420); v.rot = 0;
    v.d.insertAdjacentHTML('beforeend', PARACAIDAS);
    v.svg.insertAdjacentHTML('beforeend', OJOS);
  }
  function empezarJet() {
    quitarExtras();
    v.modo = 'jet'; v.t = 0; v.p0 = { x: v.x, y: v.y };
    v.d.insertAdjacentHTML('beforeend', JETS);
    const c = casa(), dist = Math.hypot(c.left - v.x, c.top - v.y);
    v.dur = Math.max(0.75, Math.min(1.7, dist / 520));
  }
  function aterrizar() {
    v.modo = 'posa'; v.t = 0;
    const p = v.d.querySelector('.pa-paraca');
    if (p) p.classList.add('pa-cierra');
    v.d.querySelectorAll('.pa-jet').forEach(j => j.classList.add('pa-apaga'));
    const c = casa(); polvo(c.left + v.w / 2, c.top + v.h * 0.97);
    if (MECA.sonido && MECA.sonido.pulpo) try { MECA.sonido.pulpo('bien'); } catch (_) {}
  }

  /* --- humo y polvo (cuadraditos grises que se desvanecen) --- */
  function bolita(x, y, dx, dy, ms, tam) {
    if (document.querySelectorAll('.pa-humo').length > 80) return;
    const s = document.createElement('i'); s.className = 'pa-humo';
    s.style.cssText = `left:${x}px;top:${y}px;width:${tam}px;height:${tam}px`;
    document.body.appendChild(s);
    const an = s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: .85 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.5)`, opacity: 0 }], { duration: ms, easing: 'ease-out' });
    an.onfinish = () => s.remove();
  }
  function humo() {
    const rad = v.rot * Math.PI / 180, cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    [-0.47, 0.47].forEach(k => {
      const lx = k * v.w, ly = 0.38 * v.h;
      const x = cx + lx * Math.cos(rad) - ly * Math.sin(rad), y = cy + lx * Math.sin(rad) + ly * Math.cos(rad);
      bolita(x + (Math.random() - .5) * 4, y, (Math.random() - .5) * 8, 8 + Math.random() * 10, 650, Math.max(4, v.w * 0.06));
    });
  }
  function polvo(x, y) {
    for (let i = 0; i < 6; i++) { const lado = i % 2 ? 1 : -1; bolita(x + lado * v.w * 0.25, y, lado * (18 + i * 7), -6 - Math.random() * 8, 520, Math.max(4, v.w * 0.055)); }
  }

  /* --- bucle de animación --- */
  const suave = t => 0.5 - Math.cos(Math.PI * Math.min(1, t)) / 2;
  function bucle() {
    v.raf = requestAnimationFrame(() => {
      if (!v) return;
      const ahora = performance.now(), dt = Math.min(0.05, (ahora - v.last) / 1000); v.last = ahora; v.t += dt;
      if (!v.orig.isConnected) { terminar(); return; }
      const c = casa();
      if (v.modo === 'arrastre') {
        /* cuelga: se inclina según la velocidad del ratón y vuelve al centro como un péndulo */
        const h = v.hist, a = h[0], b = h[h.length - 1];
        const vel = a && b && b.t > a.t && ahora - b.t < 120 ? (b.x - a.x) / ((b.t - a.t) / 1000) : 0;
        const meta = Math.max(-28, Math.min(28, -vel / 40));
        v.rot += (meta - v.rot) * Math.min(1, dt * 10);
      } else if (v.modo === 'paraca') {
        v.vy += (95 - v.vy) * Math.min(1, dt * 3.5);
        v.y += v.vy * dt;
        const tramo = c.top - v.y0, prog = tramo > 0 ? Math.max(0, Math.min(1, (v.y - v.y0) / tramo)) : 1;
        v.x = v.x0 + (c.left - v.x0) * suave(prog) + Math.sin(v.t * 2.6) * 6 * (1 - prog);
        v.rot = Math.sin(v.t * 2.6 + 0.6) * 7 * (1 - prog * 0.6);
        if (v.y >= c.top) { v.y = c.top; v.x = c.left; v.rot = 0; aterrizar(); }
      } else if (v.modo === 'cae') {
        v.vy += 2600 * dt; v.x += v.vx * dt; v.y += v.vy * dt; v.rot += v.vx * dt * 0.15 + 120 * dt;
        if (v.y > innerHeight + 10) { v.modo = 'fuera'; v.t = 0; v.d.style.visibility = 'hidden'; }
      } else if (v.modo === 'fuera') {
        if (v.t > 0.7) {
          v.d.style.visibility = ''; v.rot = 0;
          v.x = Math.max(10, Math.min(innerWidth - v.w - 10, v.x)); v.y = innerHeight + 10;
          empezarJet();
        }
      } else if (v.modo === 'jet') {
        /* curva con un pequeño bajón (como un vuelo de dron) hasta quedar flotando encima de su sitio */
        const k = suave(v.t / v.dur), p0 = v.p0, p2 = { x: c.left, y: c.top - Math.max(14, v.h * 0.2) };
        const dist = Math.hypot(p2.x - p0.x, p2.y - p0.y);
        const p1 = { x: (p0.x + p2.x) / 2, y: Math.max(p0.y, p2.y) + Math.min(80, dist * 0.18) };
        const nx = (1 - k) * (1 - k) * p0.x + 2 * (1 - k) * k * p1.x + k * k * p2.x;
        const ny = (1 - k) * (1 - k) * p0.y + 2 * (1 - k) * k * p1.y + k * k * p2.y;
        const vx = (nx - v.x) / Math.max(dt, 0.001);
        v.rot += (Math.max(-14, Math.min(14, vx / 45)) - v.rot) * Math.min(1, dt * 8);
        v.x = nx; v.y = ny + Math.sin(v.t * 18) * 0.8;
        if ((v.humo -= dt) <= 0) { humo(); v.humo = 0.045; }
        if (v.t >= v.dur) { v.modo = 'baja'; v.t = 0; v.yb = v.y; }
      } else if (v.modo === 'baja') {
        const k = Math.min(1, v.t / 0.45);
        v.x = c.left; v.y = v.yb + (c.top - v.yb) * suave(k); v.rot *= 0.85;
        if ((v.humo -= dt) <= 0) { humo(); v.humo = 0.07; }
        if (k >= 1) { v.y = c.top; v.rot = 0; aterrizar(); }
      } else if (v.modo === 'posa') {
        /* rebote: se aplasta y recupera la forma */
        v.x = c.left; v.y = c.top;
        const k = Math.min(1, v.t / 0.4), e = Math.sin(k * Math.PI) * (1 - k * 0.5);
        v.sx = 1 + 0.12 * e; v.sy = 1 - 0.12 * e;
        v.d.style.transformOrigin = '50% 100%';
        if (k >= 1) { pintar(); terminar(); return; }
      }
      pintar(); bucle();
    });
  }

  /* --- entrada: ratón y lápiz --- */
  function tragarClic() {
    const tr = e => { e.stopImmediatePropagation(); e.preventDefault(); };
    document.addEventListener('click', tr, { capture: true, once: true });
    setTimeout(() => document.removeEventListener('click', tr, { capture: true }), 120);
  }
  function seguirPuntero() {
    const mv = ev => { if (v && v.modo === 'arrastre') { ev.preventDefault(); arrastrar(ev.clientX, ev.clientY); } };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', esc, true); tragarClic(); soltar(false); };
    const esc = ev => { if (ev.key === 'Escape' && v && v.modo === 'arrastre') { ev.preventDefault(); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', esc, true); soltar(true); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', esc, true);
  }
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0 || v) return;
    const s = objetivo(e.target); if (!s) return;
    pre = { s, x: e.clientX, y: e.clientY };
    const mv = ev => {
      if (!pre) return fin();
      if (Math.hypot(ev.clientX - pre.x, ev.clientY - pre.y) > UMBRAL) {
        const p = pre; fin();
        window.getSelection && getSelection().removeAllRanges();
        crear(p.s, p.x, p.y); arrastrar(ev.clientX, ev.clientY); seguirPuntero();
      }
    };
    const fin = () => { pre = null; removeEventListener('pointermove', mv); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); };
    addEventListener('pointermove', mv); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  });
  document.addEventListener('dragstart', e => { if (objetivo(e.target)) e.preventDefault(); });

  /* --- entrada: táctil (mantener el dedo; si se desliza antes, es scroll normal) --- */
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || v) return;
    const s = objetivo(e.target); if (!s) return;
    const t0 = e.touches[0], tgt = e.target, p = { x: t0.clientX, y: t0.clientY };
    let activo = false;
    const timer = setTimeout(() => { activo = true; crear(s, p.x, p.y); arrastrar(p.x, p.y); if (navigator.vibrate) try { navigator.vibrate(15); } catch (_) {} }, ESPERA_TACTIL);
    const mv = ev => {
      const t = ev.touches[0];
      if (!activo) { if (Math.hypot(t.clientX - p.x, t.clientY - p.y) > UMBRAL) fin(); return; }
      ev.preventDefault(); if (v) arrastrar(t.clientX, t.clientY);
    };
    const end = ev => { if (activo) { ev.preventDefault(); tragarClic(); soltar(false); } fin(); };
    const fin = () => { clearTimeout(timer); tgt.removeEventListener('touchmove', mv); tgt.removeEventListener('touchend', end); tgt.removeEventListener('touchcancel', end); };
    tgt.addEventListener('touchmove', mv, { passive: false }); tgt.addEventListener('touchend', end); tgt.addEventListener('touchcancel', end);
  }, { passive: true });
  document.addEventListener('contextmenu', e => { if (v && v.modo === 'arrastre' || pre) e.preventDefault(); });

  /* compatibilidad: antes solo se enlazaba el de Inicio; ahora vale para todos y no hace falta llamar a nada */
  MECA.pulpoArrastre = { enlazar() {}, enVuelo: () => (v ? v.modo : null) };
})();
