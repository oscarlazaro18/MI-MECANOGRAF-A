/* Aspecto del texto al escribir: colores y fondos de las letras acertadas, erróneas, la actual y
   las pendientes, marca extra para los errores (para no depender solo del color), tipografía,
   tamaño, espacio entre letras y cursor. Se guarda en los ajustes del perfil (S.vista; S.size y
   S.caret siguen donde estaban) y se aplica con variables CSS --t-* en <html> (css/app.css).
   Con S.vista = null todo usa los valores por defecto del modo claro/oscuro (css/base.css).
   Para quitarlo: borra este archivo, su línea en js/datos.js, la llamada en aplicarAjustes
   (js/app.js) y el panel «Aspecto del texto» de js/vistas/perfil.js. */
(function () {
  const U = MECA.util, A = MECA.alm;

  const FUENTES = {
    jetbrains: { t: 'JetBrains Mono (la de siempre)', css: "'JetBrains Mono',ui-monospace,monospace" },
    atkinson: { t: 'Atkinson Hyperlegible Mono (muy legible)', css: "'Atkinson Hyperlegible Mono',ui-monospace,monospace", g: 'Atkinson+Hyperlegible+Mono:wght@400;600' },
    roboto: { t: 'Roboto Mono', css: "'Roboto Mono',ui-monospace,monospace", g: 'Roboto+Mono:wght@400;600' },
    sistema: { t: 'La del sistema (monoespaciada)', css: "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" },
    sora: { t: 'Sora (no monoespaciada)', css: "Sora,system-ui,sans-serif" }
  };
  const MARCAS = { sub: 'Subrayado', ond: 'Subrayado ondulado', tach: 'Tachado', no: 'Ninguna (solo color)' };
  /* Valores por defecto: colores null = los del modo claro/oscuro */
  const DEF = { ok: null, okBg: null, okFondo: true, okInt: 16, no: null, noBg: null, noFondo: true, noInt: 18, marca: 'sub',
    cur: null, curLetra: true, pend: null, fuente: 'jetbrains', ls: 0, sep: true, espacios: false, fantasma: 'abajo', cursorModo: 'normal' };
  /* «Sin cursor» (para quien se lía con el cursor): texto completo y fijo, sin cursor, sin desplazamiento
     ni resaltado de la letra actual. 'sin' = sigue marcando aciertos y errores; 'blanco' = texto plano, sin marcas.
     Se aplica con data-sincur en <html> (css/app.css) y js/motor.js no mueve el texto. Para quitarlo: esta
     clave, su línea en aplicar(), el selector del panel, el bloque «Sin cursor» de css/app.css y SINCUR en js/motor.js. */
  const CURSOR_MODOS = { normal: 'Con cursor (lo normal)', sin: 'Sin cursor: texto fijo, marca aciertos y errores', blanco: 'Sin cursor ni marcas: texto en blanco' };
  const PRESETS = {
    fondos: { t: 'Con fondos de color', v: {} },
    clasico: { t: 'Clásico (sin fondos)', v: { okFondo: false, ok: null, marca: 'no', sep: false, curLetra: false } },
    contraste: { t: 'Alto contraste', v: { okInt: 30, noInt: 34, marca: 'ond', fuente: 'atkinson', ls: 0.04 } }
  };

  const leer = S => Object.assign({}, DEF, (S || A.ajustes()).vista || {});
  const cargadas = new Set();
  function cargarFuente(k) {
    const f = FUENTES[k]; if (!f || !f.g || cargadas.has(k)) return;
    cargadas.add(k);
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${f.g}&display=swap`;
    document.head.appendChild(l);
  }
  const mezcla = (col, pct) => `color-mix(in srgb, ${col} ${pct}%, transparent)`;

  function aplicar(S) {
    const v = leer(S), r = document.documentElement, st = r.style;
    const set = (k, val) => val == null ? st.removeProperty(k) : st.setProperty(k, val);
    set('--t-ok', v.ok); set('--t-no', v.no); set('--t-cur', v.cur); set('--t-pend', v.pend);
    set('--t-ok-bg', v.okFondo ? mezcla(v.okBg || v.ok || 'var(--t-ok-base)', v.okInt) : 'transparent');
    set('--t-no-bg', v.noFondo ? mezcla(v.noBg || v.no || 'var(--t-no-base)', v.noInt) : 'transparent');
    set('--t-no-bg2', v.noFondo ? mezcla(v.noBg || v.no || 'var(--t-no-base)', Math.min(70, v.noInt * 2.5)) : mezcla(v.noBg || v.no || 'var(--t-no-base)', 35));
    set('--t-font', (FUENTES[v.fuente] || FUENTES.jetbrains).css);
    set('--t-ls', v.ls ? v.ls + 'em' : null);
    r.dataset.marca = v.marca;
    r.classList.toggle('t-sep', !!v.sep);
    r.classList.toggle('t-esp', !!v.espacios); r.dataset.fant = v.fantasma;
    r.classList.toggle('t-curletra', !!v.curLetra);
    if (v.cursorModo && v.cursorModo !== 'normal') r.dataset.sincur = v.cursorModo; else delete r.dataset.sincur;
    cargarFuente(v.fuente);
  }

  /* Color que se ve ahora para un ajuste (para el selector de color cuando está en automático) */
  function colorActual(varCss) {
    const d = document.createElement('span'); d.style.color = `var(${varCss})`; d.style.display = 'none'; document.body.appendChild(d);
    const c = getComputedStyle(d).color; d.remove();
    const m = c.match(/\d+(\.\d+)?/g); if (!m) return '#888888';
    return '#' + m.slice(0, 3).map(x => Math.round(+x).toString(16).padStart(2, '0')).join('');
  }

  const MUESTRA = 'Querido Dan, salí de los cultivos de maíz.';
  function vistaPrevia(S) {
    const ch = [...MUESTRA];
    const estado = i => i < 8 ? 'ok' : i === 8 ? 'no' : i === 9 ? 'cur' : i === 13 ? 'pend' : 'pend';
    let html = '<span class="w">';
    ch.forEach((c, i) => {
      const e = estado(i), sp = c === ' ';
      if (sp) html += '</span>';
      html += `<span class="c${sp ? ' sp' : ''}${e === 'ok' ? ' ok' : e === 'no' ? ' no' : e === 'cur' ? ' cur' : ''}">${sp ? ' ' : U.esc(c)}</span>`;
      if (sp) html += '<span class="w">';
    });
    html += '</span>';
    const caret = S.caret === 'b' ? ' caret-b' : S.caret === 'u' ? ' caret-u' : '';
    return `<div class="box prev-box typing${caret}"><div class="txt">${html}</div></div>
      <p class="note">Acertadas: «Querido». Error: la «D» (escribiste otra letra). Letra actual: la «a».</p>`;
  }

  /* Panel de ajustes con vista previa y botón de restablecer */
  function panel(cont) {
    const pintar = () => {
      const S = A.ajustes(), v = leer(S);
      const color = (k, varCss, etiqueta) => `<label class="asp-col"><input type="color" data-col="${k}" value="${v[k] || colorActual(varCss)}"><span>${etiqueta}${v[k] ? ` <button type="button" class="asp-auto" data-auto="${k}" title="Volver al color automático">auto</button>` : ' <small class="mute">(auto)</small>'}</span></label>`;
      cont.innerHTML = `<div class="asp">
        <div class="asp-prev" aria-label="Vista previa">${vistaPrevia(S)}</div>
        <div class="asp-presets chips"><span class="mute">Estilos rápidos:</span>${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="chip" data-preset="${k}">${p.t}</button>`).join('')}</div>
        <div class="asp-grid">
          <fieldset><legend>✔ Letras acertadas</legend>
            ${color('ok', '--t-ok', 'Color de la letra')}
            <label class="sw"><input type="checkbox" data-chk="okFondo"${v.okFondo ? ' checked' : ''}> Con fondo</label>
            ${v.okFondo ? color('okBg', '--t-ok-base', 'Color del fondo') + `<label class="asp-rng">Intensidad del fondo <input type="range" min="5" max="60" step="1" value="${v.okInt}" data-rng="okInt"></label>` : ''}
          </fieldset>
          <fieldset><legend>✘ Letras erróneas</legend>
            ${color('no', '--t-no', 'Color de la letra')}
            <label class="sw"><input type="checkbox" data-chk="noFondo"${v.noFondo ? ' checked' : ''}> Con fondo</label>
            ${v.noFondo ? color('noBg', '--t-no-base', 'Color del fondo') + `<label class="asp-rng">Intensidad del fondo <input type="range" min="5" max="60" step="1" value="${v.noInt}" data-rng="noInt"></label>` : ''}
            <label class="asp-sel">Marca extra (no depende del color) <select data-sel="marca">${Object.entries(MARCAS).map(([k, t]) => `<option value="${k}"${v.marca === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
          </fieldset>
          <fieldset><legend>▍ Letra actual y pendientes</legend>
            <label class="asp-sel">Seguimiento del texto <select data-sel="cursorModo">${Object.entries(CURSOR_MODOS).map(([k, t]) => `<option value="${k}"${v.cursorModo === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
            ${v.cursorModo !== 'normal' ? '<p class="note">El texto se queda quieto y completo. El teclado de abajo sigue señalando la tecla que toca, si lo tienes activado.</p>' : ''}
            <label class="asp-sel">Cursor <select data-sel="caret"><option value="l"${S.caret === 'l' ? ' selected' : ''}>Línea</option><option value="b"${S.caret === 'b' ? ' selected' : ''}>Bloque</option><option value="u"${S.caret === 'u' ? ' selected' : ''}>Subrayado</option></select></label>
            ${color('cur', '--acc', 'Color del cursor')}
            <label class="sw"><input type="checkbox" data-chk="curLetra"${v.curLetra ? ' checked' : ''}> La letra actual también en ese color</label>
            ${color('pend', '--b-pend', 'Letras por escribir')}
          </fieldset>
          <fieldset><legend>Aa Letra y tamaño</legend>
            <label class="asp-sel">Tipografía <select data-sel="fuente">${Object.entries(FUENTES).map(([k, f]) => `<option value="${k}"${v.fuente === k ? ' selected' : ''}>${f.t}</option>`).join('')}</select></label>
            <label class="asp-rng">Tamaño: <b>${S.size}</b> px <input type="range" min="18" max="44" step="1" value="${S.size}" data-rng="size"></label>
            <label class="asp-rng">Espacio entre letras: <b>${U.num(v.ls, 2)}</b> <input type="range" min="0" max="0.3" step="0.02" value="${v.ls}" data-rng="ls"></label>
            <label class="sw"><input type="checkbox" data-chk="espacios"${v.espacios ? ' checked' : ''}> Mostrar los espacios con un punto ·</label>
            <label class="asp-sel">Letra equivocada <select data-sel="fantasma">${[['abajo', 'Debajo de la letra'], ['arriba', 'Encima de la letra'], ['no', 'No mostrarla']].map(([k, t]) => `<option value="${k}"${v.fantasma === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
            <label class="sw"><input type="checkbox" data-chk="sep"${v.sep ? ' checked' : ''}> Separar los fondos de cada letra</label>
          </fieldset>
        </div>
        <p class="note">Los colores en «auto» cambian solos con el modo claro y oscuro. Si eliges un color, se usa en los dos modos.</p>
        <div class="acts"><button type="button" class="btn alt" data-reset>Restablecer el aspecto</button></div>
      </div>`;
      enlazar();
    };
    const guardarV = (cambios, repintar) => {
      const S = A.ajustes(); S.vista = Object.assign(leer(S), cambios); A.guardarAjustes(S);
      MECA.aplicarAjustes();
      if (repintar) pintar(); else cont.querySelector('.asp-prev').innerHTML = vistaPrevia(A.ajustes());
    };
    const guardarS = (k, val, repintar) => { const S = A.ajustes(); S[k] = val; A.guardarAjustes(S); MECA.aplicarAjustes(); if (repintar) pintar(); else cont.querySelector('.asp-prev').innerHTML = vistaPrevia(A.ajustes()); };
    function enlazar() {
      cont.querySelectorAll('[data-col]').forEach(i => {
        i.oninput = () => guardarV({ [i.dataset.col]: i.value }, false);
        i.onchange = () => guardarV({ [i.dataset.col]: i.value }, true);
      });
      cont.querySelectorAll('[data-auto]').forEach(b => b.onclick = e => { e.preventDefault(); guardarV({ [b.dataset.auto]: null }, true); });
      cont.querySelectorAll('[data-chk]').forEach(i => i.onchange = () => guardarV({ [i.dataset.chk]: i.checked }, true));
      cont.querySelectorAll('[data-rng]').forEach(i => i.oninput = () => {
        const k = i.dataset.rng, val = +i.value;
        const b = i.parentElement.querySelector('b'); if (b) b.textContent = k === 'ls' ? U.num(val, 2) : val;
        if (k === 'size') guardarS('size', val, false); else guardarV({ [k]: val }, false);
      });
      cont.querySelectorAll('[data-sel]').forEach(s => s.onchange = () => s.dataset.sel === 'caret' ? guardarS('caret', s.value, true) : guardarV({ [s.dataset.sel]: s.value }, true));
      cont.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { const S = A.ajustes(); S.vista = Object.assign({}, DEF, PRESETS[b.dataset.preset].v); A.guardarAjustes(S); MECA.aplicarAjustes(); pintar(); U.aviso('Estilo aplicado: ' + PRESETS[b.dataset.preset].t); });
      U.confirmarDoble(cont.querySelector('[data-reset]'), () => {
        const S = A.ajustes(); S.vista = null; S.size = A.AJUSTES_DEF.size; S.caret = A.AJUSTES_DEF.caret; A.guardarAjustes(S);
        MECA.aplicarAjustes(); pintar(); U.aviso('Aspecto restablecido');
      }, '¿Seguro? Pulsa otra vez');
    }
    pintar();
  }

  MECA.aspecto = { aplicar, panel, leer, DEF, FUENTES, CURSOR_MODOS, sinCursor: () => leer().cursorModo !== 'normal' && leer().cursorModo };
})();
