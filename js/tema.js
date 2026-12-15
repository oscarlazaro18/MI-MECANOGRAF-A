/* Modo claro / oscuro. Se carga en <head> antes que el CSS pinte, para que no haya destello.
   Preferencia: 'auto' (como el sistema), 'claro' u 'oscuro'. Se guarda en meca2.tema (para todo el
   navegador, también antes de elegir perfil) y en los ajustes del perfil (S.tema), que la sincroniza
   js/app.js. El botón de la cabecera (#temaBtn) alterna entre claro y oscuro con un clic;
   «Automático» se elige en Perfil y ajustes. Para quitar el botón: borra #temaBtn de index.html. */
(function () {
  const CLAVE = 'meca2.tema';
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const leer = () => { try { const v = JSON.parse(localStorage.getItem(CLAVE)); return ['claro', 'oscuro'].includes(v) ? v : 'auto'; } catch (e) { return 'auto'; } };
  const T = window.MecaTema = {
    pref: leer(),
    sistemaOscuro: () => !!(mq && mq.matches),
    /* Lo que se ve ahora: 'claro' u 'oscuro' */
    actual: () => T.pref === 'auto' ? (T.sistemaOscuro() ? 'oscuro' : 'claro') : T.pref,
    aplicar(pref) {
      if (pref) T.pref = ['claro', 'oscuro'].includes(pref) ? pref : 'auto';
      const r = document.documentElement;
      if (T.pref === 'claro') r.dataset.theme = 'light'; else if (T.pref === 'oscuro') r.dataset.theme = 'dark'; else delete r.dataset.theme;
      const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = T.actual() === 'oscuro' ? '#15171c' : '#f4f3ef';
      T.pintarBoton();
    },
    guardar(pref) { T.aplicar(pref); try { localStorage.setItem(CLAVE, JSON.stringify(T.pref)); } catch (e) { } },
    alternar() { T.guardar(T.actual() === 'oscuro' ? 'claro' : 'oscuro'); return T.pref; },
    pintarBoton() {
      const b = document.getElementById('temaBtn'); if (!b) return;
      const osc = T.actual() === 'oscuro';
      b.dataset.modo = osc ? 'oscuro' : 'claro';
      b.setAttribute('aria-pressed', String(osc));
      const t = `Modo ${osc ? 'oscuro' : 'claro'}${T.pref === 'auto' ? ' (como el sistema)' : ''}. Pulsa para cambiar a modo ${osc ? 'claro' : 'oscuro'}.`;
      b.title = t; b.setAttribute('aria-label', t);
      const l = b.querySelector('.tema-lbl'); if (l) l.textContent = osc ? 'Oscuro' : 'Claro';
    }
  };
  T.aplicar();
  if (mq) (mq.addEventListener ? mq.addEventListener('change', () => T.aplicar()) : mq.addListener(() => T.aplicar()));
})();
