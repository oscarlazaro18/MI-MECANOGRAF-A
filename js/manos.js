/* Manos sobre el teclado: dos manos translúcidas apoyadas en la fila guía. Cuando toca una
   tecla, el dedo que la pulsa se estira hasta ella (y el meñique de la Mayús, o el pulgar de
   AltGr, si hacen falta). Se activa o desactiva con la casilla «Manos» del teclado o en
   Perfil › Escritura y aspecto. Por defecto está desactivada.
   Estilo: «fem» (dedos más finos y uñas pintadas) o neutro. En automático se elige por el
   nombre del perfil; es solo estética y se cambia en el perfil.
   Para quitar esta función: borra este archivo, su línea en js/datos.js y las líneas que
   llaman a MECA.manosTeclado y MECA.estiloManos en js/teclado.js (comprueban que existan). */
(function () {
  /* Nombres femeninos frecuentes que no acaban en -a, y masculinos que sí */
  const FEM = new Set('carmen isabel raquel mercedes pilar belen ines rocio consuelo dolores beatriz esther ester ruth noemi itziar maite irene abril noelia sol luz paz montserrat nieves rosario lourdes marisol elisabet judith miriam carol yolanda begoña iratxe chloe zoe noa inmaculada asuncion encarnacion concepcion purificacion mari maribel nuria angeles remedios socorro amparo lidia lucia sofia elena raquel ainhoa leire nerea aitana olivia vega alba triana uxue nahia araceli arantxa nieves cristina clara candela jimena carlota ximena julieta ingrid astrid rut susan karen helen ivonne yasmin jasmin isis aroa ariadna desiree mireia mercè roser montse gemma emma'.split(' '));
  const MASC = new Set('luca borja josema jota bautista nicola joshua elias isaias jeremias matias tobias zacarias garcilaso'.split(' '));
  const normal = s => String(s || '').trim().split(/\s+/)[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ]/g, '');
  function nombreFemenino(nombre) {
    const n = normal(nombre); if (!n) return false;
    if (FEM.has(n)) return true; if (MASC.has(n)) return false;
    return /a$/.test(n);
  }
  MECA.estiloManos = function () {
    const S = MECA.alm.ajustes();
    if (S.manos === 'fem') return 'fem';
    if (S.manos === 'neutras') return 'neutras';
    const p = MECA.alm.activo();
    return p && nombreFemenino(p.nombre) ? 'fem' : 'neutras';
  };
  MECA.estiloManos.nombreFemenino = nombreFemenino;

  const NS = 'http://www.w3.org/2000/svg';
  const HOME = ['a', 's', 'd', 'f', 'j', 'k', 'l', 'ñ'];
  const UNA = '#e0457b';

  /* kb: el elemento .kb del teclado. Devuelve { apuntar(destinos), destruir() } */
  MECA.manosTeclado = function (kb) {
    const fem = MECA.estiloManos() === 'fem';
    const wrap = kb.parentElement;
    wrap.classList.add('con-manos-kb');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'manos-kb' + (fem ? ' fem' : ''));
    svg.setAttribute('aria-hidden', 'true');
    kb.appendChild(svg);
    let geo = null, tips = {}, anim = 0, destinos = {};

    const centro = el => { const r = el.getBoundingClientRect(), k = kb.getBoundingClientRect(); return { x: r.left - k.left + r.width / 2, y: r.top - k.top + r.height / 2, w: r.width, h: r.height }; };
    const tecla = k => kb.querySelector(`.k[data-k="${CSS.escape(k)}"]`);

    function medir() {
      const a = tecla('a'), esp = tecla(' ');
      if (!a || !esp || !a.offsetWidth) return null;
      const H = HOME.map(k => centro(tecla(k)));
      const kw = H[0].w, kh = H[0].h, gap = kh * 0.12;
      const fw = kw * (fem ? 0.5 : 0.64);
      const e = centro(esp);
      const g = { kw, kh, fw, H, alto: kb.clientHeight, ancho: kb.clientWidth, nudillos: {}, casa: {} };
      [[0, 1, 2, 3], [4, 5, 6, 7]].forEach((dedos, mano) => {
        const cx = (H[dedos[0]].x + H[dedos[3]].x) / 2;
        dedos.forEach((f, i) => {
          const largo = [1.55, 1.85, 1.95, 1.75][mano ? 3 - i : i];
          g.nudillos[f] = { x: H[f].x + (cx - H[f].x) * 0.18, y: H[f].y + (kh + gap) * largo };
          g.casa[f] = { x: H[f].x, y: H[f].y };
        });
      });
      /* pulgares: 8 izquierdo, 9 derecho */
      g.nudillos[8] = { x: H[3].x + kw * 0.1, y: e.y + kh * 1.25 }; g.casa[8] = { x: e.x - e.w * 0.14, y: e.y - kh * 0.1 };
      g.nudillos[9] = { x: H[4].x - kw * 0.1, y: e.y + kh * 1.25 }; g.casa[9] = { x: e.x + e.w * 0.14, y: e.y - kh * 0.1 };
      g.palmas = [[0, 3, 8], [7, 4, 9]].map(([ext, ind, pul]) => {
        const a1 = g.nudillos[ext], a2 = g.nudillos[ind];
        const izq = Math.min(a1.x, a2.x) - fw * 0.55, der = Math.max(a1.x, a2.x) + fw * 0.55;
        return { x: izq, y: Math.min(a1.y, a2.y) - fw * 0.2, w: der - izq, h: kh * 3.2 };
      });
      return g;
    }

    function pintar() {
      if (!geo) return;
      const g = geo;
      const extra = g.kh * 1.4;
      svg.setAttribute('viewBox', `0 0 ${g.ancho} ${g.alto + extra}`);
      svg.style.height = (g.alto + extra) + 'px';
      const pb = Math.round(extra) + 'px'; if (wrap.style.paddingBottom !== pb) wrap.style.paddingBottom = pb;
      let piel = '', encima = '';
      g.palmas.forEach(p => { piel += `<rect x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" width="${p.w.toFixed(1)}" height="${p.h.toFixed(1)}" rx="${(g.fw * 0.9).toFixed(1)}"/>`; });
      for (let f = 0; f <= 9; f++) {
        const n = g.nudillos[f], t = tips[f] || g.casa[f];
        const w = f >= 8 ? g.fw * 1.12 : f === 0 || f === 7 ? g.fw * 0.86 : g.fw;
        piel += `<line x1="${n.x.toFixed(1)}" y1="${n.y.toFixed(1)}" x2="${t.x.toFixed(1)}" y2="${t.y.toFixed(1)}" stroke-width="${w.toFixed(1)}"/>`;
        const activo = destinos[f] !== undefined;
        const ang = Math.atan2(t.y - n.y, t.x - n.x);
        if (fem) {
          const nx = t.x - Math.cos(ang) * w * 0.12, ny = t.y - Math.sin(ang) * w * 0.12;
          encima += `<ellipse cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" rx="${(w * 0.26).toFixed(1)}" ry="${(w * 0.32).toFixed(1)}" fill="${UNA}" opacity=".85" transform="rotate(${(ang * 180 / Math.PI + 90).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)})"/>`;
        }
        if (activo) encima += `<circle cx="${t.x.toFixed(1)}" cy="${t.y.toFixed(1)}" r="${(w * 0.62).toFixed(1)}" fill="none" stroke="${MECA.tecla.COLOR_DEDO[Math.min(f, 8)]}" stroke-width="3"/>`;
      }
      svg.innerHTML = `<g class="piel">${piel}</g>${encima}`;
    }

    function animar() {
      cancelAnimationFrame(anim);
      if (!geo) return;
      const desde = {}; for (let f = 0; f <= 9; f++) desde[f] = tips[f] || geo.casa[f];
      const hasta = {}; for (let f = 0; f <= 9; f++) { const el = destinos[f]; hasta[f] = el ? centro(el) : geo.casa[f]; }
      const t0 = performance.now(), D = 130;
      const paso = now => {
        const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
        for (let f = 0; f <= 9; f++) tips[f] = { x: desde[f].x + (hasta[f].x - desde[f].x) * e, y: desde[f].y + (hasta[f].y - desde[f].y) * e };
        pintar();
        if (k < 1) anim = requestAnimationFrame(paso);
      };
      anim = requestAnimationFrame(paso);
    }

    function rehacer() { cancelAnimationFrame(anim); geo = medir(); tips = {}; if (geo) { for (let f = 0; f <= 9; f++) { const el = destinos[f]; tips[f] = el ? centro(el) : geo.casa[f]; } pintar(); } }
    const ro = window.ResizeObserver ? new ResizeObserver(rehacer) : null;
    ro && ro.observe(kb);
    requestAnimationFrame(rehacer);

    return {
      /* d: { dedo: elementoTecla } con dedos 0-7 y 8 = pulgar (se usa el derecho salvo con AltGr, que también es el derecho) */
      apuntar(d) {
        destinos = {};
        Object.entries(d || {}).forEach(([f, el]) => { if (!el) return; f = +f; if (f === 8) f = 9; destinos[f] = el; });
        if (!geo) geo = medir();
        animar();
      },
      destruir() { cancelAnimationFrame(anim); ro && ro.disconnect(); svg.remove(); wrap.classList.remove('con-manos-kb'); wrap.style.paddingBottom = ''; }
    };
  };
})();
