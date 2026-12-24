/* Teclado ISO español en pantalla: colores por dedo, teclas guía, resaltado de la
   siguiente tecla (y de la columna del dedo), mapa de fallos y manos guía. */
(function () {
  const U = MECA.util;
  // [base, mayús, ancho, dedo, altgr, modificador]
  const ROWS = [
    [['º', 'ª', 1, 0, '\\'], ['1', '!', 1, 0, '|'], ['2', '"', 1, 1, '@'], ['3', '·', 1, 2, '#'], ['4', '$', 1, 3, '~'], ['5', '%', 1, 3, '€'], ['6', '&', 1, 4, '¬'], ['7', '/', 1, 4], ['8', '(', 1, 5], ['9', ')', 1, 6], ['0', '=', 1, 7], ["'", '?', 1, 7], ['¡', '¿', 1, 7], ['⌫', '', 2, 7, , 1]],
    [['Tab', '', 1.5, 0, , 1], ['q', '', 1, 0], ['w', '', 1, 1], ['e', '', 1, 2, '€'], ['r', '', 1, 3], ['t', '', 1, 3], ['y', '', 1, 4], ['u', '', 1, 4], ['i', '', 1, 5], ['o', '', 1, 6], ['p', '', 1, 7], ['`', '^', 1, 7, '['], ['+', '*', 1, 7, ']'], ['Intro', '', 1.5, 7, , 1]],
    [['Bloq', '', 1.75, 0, , 1], ['a', '', 1, 0], ['s', '', 1, 1], ['d', '', 1, 2], ['f', '', 1, 3], ['g', '', 1, 3], ['h', '', 1, 4], ['j', '', 1, 4], ['k', '', 1, 5], ['l', '', 1, 6], ['ñ', '', 1, 7], ['´', '¨', 1, 7, '{'], ['ç', '', 1, 7, '}'], ['', '', 1.25, 7, , 1]],
    [['ShiftL', '', 1.25, 0, , 1], ['<', '>', 1, 0], ['z', '', 1, 0], ['x', '', 1, 1], ['c', '', 1, 2], ['v', '', 1, 3], ['b', '', 1, 3], ['n', '', 1, 4], ['m', '', 1, 4], [',', ';', 1, 5], ['.', ':', 1, 6], ['-', '_', 1, 7], ['ShiftR', '', 2.75, 7, , 1]],
    [['Ctrl', '', 1.25, , , 1], ['Win', '', 1.25, , , 1], ['Alt', '', 1.25, , , 1], [' ', '', 6.25, 8], ['AltGr', '', 1.25, , , 1], ['Win', '', 1.25, , , 1], ['Menú', '', 1.25, , , 1], ['Ctrl', '', 1.25, , , 1]]
  ];
  const DEDOS = ['meñique izquierdo', 'anular izquierdo', 'corazón izquierdo', 'índice izquierdo', 'índice derecho', 'corazón derecho', 'anular derecho', 'meñique derecho', 'pulgar'];
  const COLOR_DEDO = ['#e85d75', '#e8a23d', '#4fb3e8', '#7bd389', '#b58cf0', '#4fb3e8', '#e8a23d', '#e85d75', '#8d8f96'];
  const HOME = 'asdfjklñ';
  const MAP = {}, KEYF = {}, FILA = {};
  ROWS.forEach((r, fi) => r.forEach(([b, s, w, f, ag, mod]) => {
    if (mod) return;
    KEYF[b] = f; FILA[b] = fi;
    MAP[b] = { k: b };
    if (/[a-zñç]/.test(b)) MAP[b.toUpperCase()] = { k: b, sh: 1 };
    if (s) MAP[s] = { k: b, sh: 1 };
    if (ag) MAP[ag] = MAP[ag] || { k: b, ag: 1 };
  }));
  'aeiou'.split('').forEach(v => {
    const a = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }[v];
    MAP[a] = { k: v, dead: '´' }; MAP[a.toUpperCase()] = { k: v, sh: 1, dead: '´' };
  });
  MAP['ü'] = { k: 'u', dead: '´', dsh: 1 }; MAP['Ü'] = { k: 'u', sh: 1, dead: '´', dsh: 1 };

  /* Información de un carácter: tecla física, dedo y fila (0 números, 1 superior, 2 central, 3 inferior, 4 espacio) */
  function info(ch) {
    const m = MAP[ch]; if (!m) return null;
    return Object.assign({ dedo: KEYF[m.k], fila: FILA[m.k], nombreDedo: DEDOS[KEYF[m.k]] }, m);
  }
  const NOMBRE_FILA = ['números', 'superior', 'central', 'inferior', 'espacio'];

  function htmlTeclado() {
    let html = '';
    ROWS.forEach(r => {
      html += '<div class="row">';
      r.forEach(([b, s, w, f, ag, mod]) => {
        const label = mod ? (b.startsWith('Shift') ? 'Mayús' : b) : (b === ' ' ? '' : (/[a-zñç]/.test(b) ? b.toUpperCase() : b));
        const top = mod ? '' : (s || '') + (ag ? ' ' + ag : '');
        html += `<div class="k${mod ? ' mod' : ''}${HOME.includes(b) && b ? ' home' : ''}" style="--w:${w}" data-k="${U.esc(b)}"${f !== undefined && f !== null && !mod ? ` data-f="${f}"` : ''}><i>${U.esc(top)}</i><span>${U.esc(label)}</span></div>`;
      });
      html += '</div>';
    });
    return html;
  }

  /* Manos guía en SVG: cada dedo lleva data-d con su índice (0-7, pulgares 8) */
  function htmlManos(fem) {
    const dedo = (x, y, w, h, d, rot = 0) => {
      const tr = `transform="rotate(${rot} ${x + w / 2} ${y + h})"`;
      if (!fem) return `<rect class="dedo" data-d="${d}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" ${tr}/>`;
      const w2 = w * 0.78, x2 = x + (w - w2) / 2;
      return `<g ${tr}><rect class="dedo" data-d="${d}" x="${x2}" y="${y}" width="${w2}" height="${h}" rx="${w2 / 2}"/><rect class="una" x="${x2 + w2 * 0.2}" y="${y + 3}" width="${w2 * 0.6}" height="${w2 * 0.75}" rx="${w2 * 0.3}"/></g>`;
    };
    const izq = `<g class="mano">
      <path class="palma" d="M48 96 q-4 46 30 56 h70 q26-6 28-40 l2-16 z"/>
      ${dedo(46, 34, 24, 74, 0, -6)}${dedo(76, 14, 25, 90, 1, -2)}${dedo(107, 6, 26, 96, 2)}${dedo(139, 18, 26, 86, 3, 3)}${dedo(170, 84, 24, 52, 8, 14)}</g>`;
    const der = `<g class="mano" transform="translate(420 0) scale(-1 1)">
      <path class="palma" d="M48 96 q-4 46 30 56 h70 q26-6 28-40 l2-16 z"/>
      ${dedo(46, 34, 24, 74, 7, -6)}${dedo(76, 14, 25, 90, 6, -2)}${dedo(107, 6, 26, 96, 5)}${dedo(139, 18, 26, 86, 4, 3)}${dedo(170, 84, 24, 52, 8, 14)}</g>`;
    return `<svg class="manos${fem ? ' fem' : ''}" viewBox="0 0 420 160" role="img" aria-label="Manos guía: el dedo que toca se ilumina">${izq}${der}</svg>`;
  }

  function Teclado(cont, op = {}) {
    const S = MECA.alm.ajustes();
    op = Object.assign({ fing: S.fing, heat: S.heat, manos: false, barra: true, columna: false, encajar: true, ancla: null }, op);
    const hayManos = !!MECA.manosTeclado;
    if (op.manosKb === undefined) op.manosKb = !!S.manosKb;
    cont.innerHTML = (op.barra ? `<div class="kbbar"><label><input type="checkbox" class="oFing"${op.fing ? ' checked' : ''}> Colores por dedo</label><label><input type="checkbox" class="oHeat"${op.heat ? ' checked' : ''}> Mapa de fallos</label>${hayManos ? `<label><input type="checkbox" class="oManos"${op.manosKb ? ' checked' : ''}> Manos sobre el teclado</label>` : ''}</div>` : '') +
      `<div class="kbcaja"><div class="kb${op.fing ? ' fing' : ''}${op.heat ? ' heat' : ''}">${htmlTeclado()}</div></div>` +
      (op.manos ? htmlManos(MECA.estiloManos && MECA.estiloManos() === 'fem') : '') +
      `<div class="legend"><span style="--fc:#e85d75">Meñiques</span><span style="--fc:#e8a23d">Anulares</span><span style="--fc:#4fb3e8">Corazón</span><span style="--fc:#7bd389">Índice izquierdo</span><span style="--fc:#b58cf0">Índice derecho</span><span style="--fc:#8d8f96">Pulgares</span></div>`;
    const kb = cont.querySelector('.kb');
    /* T04: digitación para una sola mano (js/unamano.js): cambia los dedos de todo el teclado y la Mayús */
    const MANO = op.mano || null, dedoDe = k => MANO ? MECA.unaMano.dedo(k, MANO) : KEYF[k];
    if (MANO) kb.querySelectorAll('.k[data-f]').forEach(e => { const f = dedoDe(e.dataset.k); if (f !== undefined) e.dataset.f = f; });
    const keyEl = k => kb.querySelector(`.k[data-k="${CSS.escape(k)}"]`);
    let manosKb = null, ultimo = null;
    const ponerManos = on => {
      if (on && !manosKb && hayManos) { manosKb = MECA.manosTeclado(kb); T && T.resaltar(ultimo); }
      else if (!on && manosKb) { manosKb.destruir(); manosKb = null; }
    };
    let T = null;
    T = {
      el: kb,
      resaltar(ch) {
        ultimo = ch;
        manosKb && manosKb.apuntar({});
        kb.querySelectorAll('.next,.next2,.col').forEach(e => e.classList.remove('next', 'next2', 'col'));
        cont.querySelectorAll('.manos .on').forEach(e => e.classList.remove('on'));
        if (ch === undefined || ch === null) return;
        const m = MAP[ch]; if (!m) return;
        const el = keyEl(m.k); el && el.classList.add('next');
        const f = dedoDe(m.k) ?? 8;
        if (op.columna && f !== 8) kb.querySelectorAll(`.k[data-f="${f}"]`).forEach(e => e !== el && e.classList.add('col'));
        /* Mayús de la mano contraria; con una sola mano, la de esa mano */
        const left = MANO ? MANO === 'derecha' : f <= 3;
        const extra = [];
        if (m.sh) { const s = keyEl(left ? 'ShiftR' : 'ShiftL'); s && s.classList.add('next2'); extra.push(left ? 7 : 0); }
        if (m.ag) { const s = keyEl('AltGr'); s && s.classList.add('next2'); extra.push(8); }
        if (m.dead) { const d = keyEl('´'); d && d.classList.add('next2'); extra.push(7); if (m.dsh) { const s = keyEl('ShiftL'); s && s.classList.add('next2'); extra.push(0); } }
        if (manosKb) {
          const d = { [f]: el };
          if (m.sh) d[left ? 7 : 0] = keyEl(left ? 'ShiftR' : 'ShiftL');
          if (m.ag) d[8] = keyEl('AltGr');
          if (m.dead) { d[7] = keyEl('´'); if (m.dsh) d[0] = keyEl('ShiftL'); }
          manosKb.apuntar(d);
        }
        if (op.manos) { [f, ...extra].forEach(d => cont.querySelectorAll(`.manos [data-d="${d}"]`).forEach(e => e.classList.add('on'))); }
      },
      marcar(chars, clase = 'next') {
        kb.querySelectorAll('.' + clase).forEach(e => e.classList.remove(clase));
        [...chars].forEach(ch => { const m = MAP[ch]; const el = m && keyEl(m.k); el && el.classList.add(clase); });
      },
      pulsar(ch) { const m = MAP[ch]; if (!m) return; const el = keyEl(m.k); if (!el) return; el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 90); },
      calor(teclas) {
        kb.querySelectorAll('.k[data-h]').forEach(e => { e.removeAttribute('data-h'); e.style.removeProperty('--h'); });
        if (!kb.classList.contains('heat')) return;
        const agg = {};
        Object.entries(teclas || MECA.alm.get('teclas', {})).forEach(([c, v]) => { const m = MAP[c]; if (!m) return; const a = agg[m.k] || (agg[m.k] = { h: 0, m: 0 }); a.h += v[0]; a.m += v[1]; });
        Object.entries(agg).forEach(([k, v]) => { const n = v.h + v.m; if (n < 5) return; const el = keyEl(k); if (!el) return; el.dataset.h = 1; el.style.setProperty('--h', Math.min(90, Math.round(v.m / n * 500)) + '%'); });
      }
    };
    if (op.barra) {
      cont.querySelector('.oFing').onchange = e => { const s = MECA.alm.ajustes(); s.fing = e.target.checked; MECA.alm.guardarAjustes(s); kb.classList.toggle('fing', s.fing); };
      cont.querySelector('.oHeat').onchange = e => { const s = MECA.alm.ajustes(); s.heat = e.target.checked; MECA.alm.guardarAjustes(s); kb.classList.toggle('heat', s.heat); T.calor(); };
    }
    if (op.barra && cont.querySelector('.oManos')) cont.querySelector('.oManos').onchange = e => { const s = MECA.alm.ajustes(); s.manosKb = e.target.checked; MECA.alm.guardarAjustes(s); ponerManos(s.manosKb); T.reencajar(); };
    /* Encaje en pantalla: el teclado se hace más pequeño (o vuelve a crecer) para que, desde
       el «ancla» (título o zona del texto) hasta el final del teclado, todo quepa en la ventana
       bajo el menú fijo, sin hacer scroll. Las teclas escalan con el ancho (unidades cqw). */
    const altoMenu = () => { const n = document.getElementById('nav'); return n ? n.getBoundingClientRect().height : 0; };
    const altoVentana = () => window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const ancla = () => { const a = typeof op.ancla === 'function' ? op.ancla() : op.ancla; return a && a.isConnected && a.offsetHeight ? a : null; };
    T.encajar = () => {
      if (!op.encajar || !cont.isConnected) return;
      const a = ancla(); if (!a) { cont.style.maxWidth = ''; return; }
      if (!kb.offsetWidth) return;
      const total = cont.parentElement.clientWidth, minimo = Math.min(total, 300);
      const disp = altoVentana() - altoMenu() - 10;
      for (let i = 0; i < 4; i++) {
        const sobra = cont.getBoundingClientRect().bottom - a.getBoundingClientRect().top - disp;
        if (Math.abs(sobra) < 2) break;
        const caja = cont.querySelector('.kbcaja'), alto = caja.offsetHeight + (op.manos ? (cont.querySelector('.manos') || {}).clientHeight || 0 : 0);
        const ancho = cont.clientWidth;
        let w = ancho * Math.max(0.1, (alto - sobra) / alto);
        w = Math.max(minimo, Math.min(total, w));
        if (Math.abs(w - ancho) < 2) break;
        cont.style.maxWidth = Math.round(w) + 'px';
      }
    };
    /* Al empezar a escribir: si el bloque texto + teclado no se ve entero, desplaza la página
       para dejar el ancla justo bajo el menú. */
    T.enfocar = () => setTimeout(() => {
      const a = ancla(); if (!a || !op.encajar || !cont.isConnected) return;
      const arriba = a.getBoundingClientRect().top, abajo = cont.getBoundingClientRect().bottom;
      if (arriba < altoMenu() || abajo > altoVentana() + 1) window.scrollTo({ top: Math.max(0, window.scrollY + arriba - altoMenu() - 6), behavior: 'instant' });
    }, 80); /* tras el primer repintado (la cabecera puede cambiar de alto al empezar) */
    if (op.encajar) {
      cont.classList.add('kb-encaja');
      let rt = 0;
      const alCambiar = () => {
        if (!cont.isConnected) { window.removeEventListener('resize', alCambiar); window.visualViewport && window.visualViewport.removeEventListener('resize', alCambiar); return; }
        cancelAnimationFrame(rt); rt = requestAnimationFrame(T.encajar);
      };
      window.addEventListener('resize', alCambiar);
      window.visualViewport && window.visualViewport.addEventListener('resize', alCambiar);
      T.reencajar = alCambiar;
      requestAnimationFrame(T.encajar);
      /* las manos cambian el alto de la caja al medirse: se vuelve a encajar (converge solo) */
      if (window.ResizeObserver) new ResizeObserver(alCambiar).observe(cont.querySelector('.kbcaja'));
      document.fonts && document.fonts.ready.then(alCambiar);
    } else T.reencajar = () => { };
    T.ponerAncla = el => { op.ancla = el; T.reencajar(); };
    ponerManos(op.manosKb);
    T.calor();
    return T;
  }

  MECA.tecla = { info, MAP, KEYF, FILA, DEDOS, COLOR_DEDO, NOMBRE_FILA, HOME, htmlManos };
  MECA.Teclado = Teclado;
})();
