/* Octavio arrastrable en Inicio: con el ratón o el dedo lo llevas por la pantalla y, al soltarlo,
   vuelve a su sitio volando o en paracaídas (al azar). Con el ratón basta moverlo unos píxeles; en el
   móvil hay que mantener el dedo un momento encima (así deslizar sobre él sigue haciendo scroll).
   Con «reducir movimiento» del sistema vuelve sin animación. Un toque o clic sin arrastrar sigue
   dándole un mimo (js/mascota.js) y el teclado no cambia. Para quitarlo: borra este archivo, su línea
   en js/datos.js, la llamada en js/vistas/inicio.js y el bloque «Pulpo arrastrable» de css/app.css. */
(function () {
  const UMBRAL = 6, ESPERA_TACTIL = 280;
  const PARACAIDAS = `<span class="paraca" aria-hidden="true"><svg viewBox="0 0 120 90"><path d="M6 44 Q60 -26 114 44 Q100 36 87 44 Q74 36 60 44 Q46 36 33 44 Q20 36 6 44Z" fill="#f0532d"/><path d="M33 44 Q46 36 60 44 Q74 36 87 44 Q60 6 33 44Z" fill="#fff" opacity=".85"/><path d="M8 45 L52 88 M33 45 L56 88 M87 45 L64 88 M112 45 L68 88" stroke="#8a8d95" stroke-width="1.6" fill="none"/></svg></span>`;
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function enlazar(root) {
    const el = (root || document).querySelector('.inicio .m-toque') || (root || document).querySelector('.inicio .mi-pulpo .pulpo');
    if (!el || el.dataset.arrastre) return;
    el.dataset.arrastre = '1'; el.classList.add('arrastrable');
    let ini = null, dx = 0, dy = 0, arrastrando = false, anim = null, lim = null, timerT = null;

    const mover = (x, y) => {
      dx = Math.max(lim.x0, Math.min(lim.x1, x - ini.x)); dy = Math.max(lim.y0, Math.min(lim.y1, y - ini.y));
      el.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-18, Math.min(18, dx / 12))}deg) scale(1.08)`;
    };
    function empezar(x, y) {
      if (anim) { anim.cancel(); anim = null; el.querySelector('.paraca')?.remove(); }
      const r = el.getBoundingClientRect(), m = 10;
      lim = { x0: m - r.left, x1: innerWidth - r.right - m, y0: m - r.top, y1: innerHeight - r.bottom - m };
      ini = { x, y }; dx = dy = 0;
    }
    function arrancar() { arrastrando = true; el.classList.add('arrastrando'); }
    function soltar() {
      clearTimeout(timerT);
      if (!arrastrando) { ini = null; return; }
      arrastrando = false; ini = null; el.classList.remove('arrastrando');
      /* el clic que llega justo después de soltar no cuenta como mimo */
      const tragar = e => { e.stopImmediatePropagation(); e.preventDefault(); };
      el.addEventListener('click', tragar, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', tragar, { capture: true }), 80);
      volver();
    }
    function volver() {
      const desde = el.style.transform; el.style.transform = '';
      if (quieto() || !el.animate || (Math.abs(dx) < 4 && Math.abs(dy) < 4)) return;
      const tipo = Math.random() < 0.5 ? 'vuela' : 'paracaidas';
      el.classList.add('volviendo');
      const fin = () => { el.classList.remove('volviendo'); el.querySelector('.paraca')?.remove(); anim = null; };
      if (tipo === 'vuela') {
        /* vuelo en arco con una voltereta */
        const alto = Math.min(160, 60 + Math.hypot(dx, dy) / 3);
        anim = el.animate([
          { transform: desde },
          { transform: `translate(${dx * 0.5}px,${Math.min(dy, 0) * 0.5 - alto}px) rotate(200deg) scale(1.05)`, offset: 0.5 },
          { transform: 'translate(0,-10px) rotate(350deg) scale(1)', offset: 0.88 },
          { transform: 'translate(0,0) rotate(360deg) scale(1)' }
        ], { duration: 900, easing: 'cubic-bezier(.3,.6,.4,1)' });
      } else {
        /* sube por encima de su sitio, abre el paracaídas y baja balanceándose */
        el.insertAdjacentHTML('beforeend', PARACAIDAS);
        const alto = Math.max(160, Math.min(320, innerHeight * 0.35)), k = [];
        k.push({ transform: desde, offset: 0 });
        k.push({ transform: `translate(0,${-alto}px) rotate(0deg)`, offset: 0.18, easing: 'ease-in-out' });
        for (let i = 1; i <= 5; i++) k.push({ transform: `translate(${i % 2 ? 14 : -14}px,${-alto + alto * i / 6}px) rotate(${i % 2 ? 8 : -8}deg)`, offset: 0.18 + 0.75 * i / 6, easing: 'ease-in-out' });
        k.push({ transform: 'translate(0,0) rotate(0deg)', offset: 0.93 });
        k.push({ transform: 'translate(0,3px) scale(1.06,.94)', offset: 0.97 });
        k.push({ transform: 'translate(0,0)', offset: 1 });
        anim = el.animate(k, { duration: 2600 });
        el.querySelector('.paraca').animate([{ opacity: 0, transform: 'translateX(-50%) scale(.2)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: 0.25 }, { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: 0.9 }, { opacity: 0, transform: 'translateX(-50%) scale(.6)' }], { duration: 2600 });
      }
      anim.onfinish = anim.oncancel = fin;
    }

    /* ratón y lápiz: pointer events */
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      empezar(e.clientX, e.clientY);
      const mv = ev => {
        if (!ini) return;
        if (!arrastrando && Math.hypot(ev.clientX - ini.x, ev.clientY - ini.y) > UMBRAL) { arrancar(); try { el.setPointerCapture(e.pointerId); } catch (_) {} }
        if (arrastrando) { ev.preventDefault(); mover(ev.clientX, ev.clientY); }
      };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); soltar(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    el.addEventListener('dragstart', e => e.preventDefault());

    /* táctil: mantener el dedo un momento; si se desliza antes, es scroll normal */
    el.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0]; empezar(t.clientX, t.clientY);
      clearTimeout(timerT); timerT = setTimeout(() => { if (ini) { arrancar(); if (navigator.vibrate) try { navigator.vibrate(15); } catch (_) {} } }, ESPERA_TACTIL);
    }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (!ini) return;
      const t = e.touches[0];
      if (!arrastrando) { if (Math.hypot(t.clientX - ini.x, t.clientY - ini.y) > UMBRAL) { clearTimeout(timerT); ini = null; } return; }
      e.preventDefault(); mover(t.clientX, t.clientY);
    }, { passive: false });
    el.addEventListener('touchend', e => { if (arrastrando) e.preventDefault(); soltar(); });
    el.addEventListener('touchcancel', soltar);
    el.addEventListener('contextmenu', e => { if (arrastrando || ini) e.preventDefault(); });
  }
  MECA.pulpoArrastre = { enlazar };
})();
