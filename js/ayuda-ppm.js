/* Bocadillo que explica las ppm (o cpm) al pasar el ratón, al enfocar con el teclado o al tocar
   la cifra de velocidad: en la barra de cifras al escribir, en el resultado y en cualquier cuadro de
   datos (.facts) que muestre ppm o cpm. Marca explícita: atributo data-ayuda-ppm (js/motor.js).
   Para quitarlo: borra este archivo, su línea en js/datos.js, los data-ayuda-ppm de js/motor.js
   y el bloque «Bocadillo de ppm» de css/app.css. */
(function () {
  const TXT = {
    ppm: 'ppm = palabras por minuto: se cuentan los caracteres que quedan bien escritos (con espacios y signos), se dividen entre 5, que es lo que mide una «palabra» estándar, y entre los minutos que has estado escribiendo (sin contar las pausas).',
    cpm: 'cpm = caracteres por minuto: se cuentan los caracteres que quedan bien escritos (con espacios y signos) y se dividen entre los minutos que has estado escribiendo (sin contar las pausas). 5 cpm = 1 ppm.'
  };
  const RE = /\b(ppm|cpm)\b|palabras por minuto|caracteres por minuto/i;
  let tip = null, actual = null;
  function objetivo(el) {
    if (!el || !el.closest) return null;
    const m = el.closest('[data-ayuda-ppm]'); if (m) return m;
    const f = el.closest('.facts > div'); return f && RE.test(f.textContent) ? f : null;
  }
  function mostrar(el) {
    if (!tip) { tip = document.createElement('div'); tip.className = 'ayuda-ppm'; tip.id = 'ayuda-ppm'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    actual = el;
    tip.textContent = /cpm|caracteres por minuto/i.test(el.textContent) ? TXT.cpm : TXT.ppm;
    el.setAttribute('aria-describedby', 'ayuda-ppm');
    tip.hidden = false;
    const r = el.getBoundingClientRect(), w = Math.min(320, innerWidth - 16);
    tip.style.maxWidth = w + 'px';
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const x = Math.max(8, Math.min(innerWidth - tw - 8, r.left + r.width / 2 - tw / 2));
    const arriba = r.top - th - 10 > 0;
    tip.style.left = Math.round(x + scrollX) + 'px';
    tip.style.top = Math.round((arriba ? r.top - th - 10 : r.bottom + 10) + scrollY) + 'px';
  }
  function ocultar() { if (tip) tip.hidden = true; if (actual) actual.removeAttribute('aria-describedby'); actual = null; }
  document.addEventListener('mouseover', e => { const el = objetivo(e.target); if (el) { if (el !== actual) mostrar(el); } else if (actual && !actual.contains(document.activeElement)) ocultar(); });
  document.addEventListener('focusin', e => { const el = objetivo(e.target); el ? mostrar(el) : ocultar(); });
  document.addEventListener('focusout', () => setTimeout(() => { if (actual && !actual.contains(document.activeElement) && !actual.matches(':hover')) ocultar(); }, 0));
  /* en el móvil: tocar la cifra lo abre; tocar fuera lo cierra */
  document.addEventListener('click', e => { const el = objetivo(e.target); if (el) mostrar(el); else ocultar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && actual) ocultar(); });
  addEventListener('scroll', () => actual && ocultar(), { passive: true });
  addEventListener('hashchange', ocultar);
  MECA.ayudaPpm = { TXT, mostrar, ocultar };
})();
