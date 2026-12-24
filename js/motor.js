/* Motor de escritura reutilizable (Práctica, Examen, Fallos, lecciones e Historias).
   Mide ppm = (caracteres correctos ÷ 5) por minuto y precisión = correctas ÷ totales. */
(function () {
  const U = MECA.util;

  function Motor(cont, op) {
    const S = MECA.alm.ajustes();
    op = Object.assign({
      modo: 'tiempo', duracion: 60, texto: null, generador: null, teclado: null,
      retroceso: true, pausable: true, blind: S.blind, caret: S.caret,
      inactividad: 10, mostrarProgreso: true, etiqueta: 'Escribe aquí',
      onFin: null, onEmpezar: null, onReiniciar: null, onProgreso: null
    }, op);
    /* Modo de fallo: 'segundo' (de serie) = el primer error se marca en rojo y avanza, pero si la
       siguiente tecla también es incorrecta no deja avanzar hasta acertarla (solo cuenta el primer
       error); 'parar' = para en cada error; 'seguir' = avanza siempre. stop: true/false fuerza parar/seguir. */
    const FALLO = op.fallo || (op.stop === true ? 'parar' : op.stop === false ? 'seguir' : (S.modoFallo || 'segundo'));
    cont.innerHTML = `
      <div class="live" aria-live="off">
        <div><b class="lt">0</b><span class="ltl">s</span></div>
        <div data-ayuda-ppm><b class="lw">0</b><button type="button" class="unidad" title="Cambiar entre palabras y caracteres por minuto"></button></div>
        <div><b class="la">100</b>%</div>
        <div class="hint" aria-live="polite"></div>
        <button type="button" class="concentra-btn" aria-pressed="false" title="Oculta el menú, el teclado y las cifras mientras escribes">◎ Concentración</button>
        <button type="button" class="voz-btn" hidden title="Repetir la palabra en voz alta">🔊 Repetir</button>
        <button type="button" class="reini">↻ Reiniciar</button>
      </div>
      <div class="pbar"${op.modo === 'texto' && op.mostrarProgreso ? '' : ' hidden'}><i></i></div>
      <div class="box idle">
        <div class="view"><div class="txt"></div></div>
        <input class="hid" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${U.esc(op.etiqueta)}">
        <div class="veil"><span>Empieza tecleando la primera letra (marcada con el cursor y en el teclado). El tiempo cuenta desde esa pulsación.</span></div>
      </div>`;
    const box = cont.querySelector('.box'), txt = cont.querySelector('.txt'), hid = cont.querySelector('.hid'), veil = cont.querySelector('.veil span');
    const $l = s => cont.querySelector(s);
    box.classList.toggle('caret-b', op.caret === 'b'); box.classList.toggle('caret-u', op.caret === 'u'); box.classList.toggle('blind', !!op.blind);
    /* Tab y Mayús+Tab mueven el foco con normalidad (B03); reiniciar = botón o atajo configurable */
    const AT = MECA.atajo.actual();
    const pausaEsc = op.modo === 'texto' && op.pausable && AT !== 'esc';
    const HINT = [pausaEsc ? 'Esc pausa' : '', AT !== 'no' ? MECA.atajo.nombre(AT) + ' reinicia' : '', op.reto && op.reto.tipo ? 'Reto: ' + MECA.motorUI.textoReto(op.reto) : ''].filter(Boolean).join(' · ');
    $l('.hint').textContent = HINT;
    $l('.reini').title = 'Reiniciar' + (AT !== 'no' ? ' (' + MECA.atajo.nombre(AT) + ')' : '');
    function avisar(msg, ms) {
      const h = $l('.hint'); h.textContent = msg; h.classList.add('aviso');
      clearTimeout(avisar.t); if (ms) avisar.t = setTimeout(() => { h.textContent = HINT; h.classList.remove('aviso'); }, ms);
    }

    let T = null, timer = null;
    /* reloj: el real (monotónico) o uno virtual para las repeticiones (js/repeticion.js) */
    const now = op.reloj || (() => performance.now());
    /* T01: grabación temporal de la sesión (solo este ejercicio y solo en memoria) */
    const GRABA = !op.replay && MECA.alm.ajustes().repeticion !== false;
    /* M02: cursor de ritmo (ajuste ritmoCursor u op.ritmoPpm) */
    /* M09: desplazamiento continuo en una línea y próximas palabras resaltadas (ajustes desplaza, proximas) */
    /* «Sin cursor» (js/aspecto.js): texto fijo y completo, sin desplazamiento ni próximas palabras */
    const SINCUR = !op.replay && MECA.aspecto && MECA.aspecto.sinCursor ? MECA.aspecto.sinCursor() : false;
    box.classList.toggle('sincur', !!SINCUR);
    const CONTINUO = !SINCUR && (op.desplaza || MECA.alm.ajustes().desplaza) === 'continuo', PROX = !SINCUR && !!MECA.alm.ajustes().proximas;
    box.classList.toggle('continuo', CONTINUO);
    /* T03: lectura en voz alta de cada palabra (ajuste voz), solo con voz española local */
    const VOZ = !op.replay && (op.voz != null ? op.voz : !!MECA.alm.ajustes().voz) && MECA.voz && MECA.voz.disponible();
    const MAYUS = op.mayusOpuesta != null ? op.mayusOpuesta : !!MECA.alm.ajustes().mayusOpuesta;
    const RITMO = op.ritmoPpm != null ? op.ritmoPpm : MECA.motorUI.ritmoDe(MECA.alm.ajustes().ritmoCursor);
    const wordsHtml = (ws, lead) => (lead ? '<span class="c sp"> </span>' : '') + ws.map(w => '<span class="w">' + [...w].map(c => `<span class="c">${U.esc(c)}</span>`).join('') + '</span>').join('<span class="c sp"> </span>');

    function nuevo() {
      clearInterval(timer);
      let words;
      if (op.texto) words = U.limpiarTexto(op.texto).split(' ');
      else { words = []; const n = Math.max(60, op.duracion * 2); for (let i = 0; i < n; i++) words.push(op.generador()); }
      T = { text: words.join(' '), pos: 0, ok: [], start: 0, acum: 0, corriendo: false, ks: 0, good: 0, err: 0, corr: 0, rOk: false, ritmo: {}, shift: null, motivoFin: '', ev: [], t0: null, okT: [], errT: [], subs: [], rIdx: -1, done: false, secs: [], miss: {}, errPos: new Set(), pares: {}, teclas: {}, tiempos: {}, lastSec: 0, lastKey: 0 };
      txt.innerHTML = wordsHtml(words); txt.style.transform = '';
      T.spans = txt.querySelectorAll('.c');
      box.classList.add('idle'); box.classList.remove('typing', 'pausa');
      veil.textContent = SINCUR ? 'Empieza tecleando la primera letra del texto. El tiempo cuenta desde esa pulsación.' : 'Empieza tecleando la primera letra (marcada con el cursor y en el teclado). El tiempo cuenta desde esa pulsación.';
      setCur(); live();
    }
    function extend() {
      const add = []; for (let i = 0; i < 40; i++) add.push(op.generador());
      T.text += ' ' + add.join(' ');
      txt.insertAdjacentHTML('beforeend', wordsHtml(add, true));
      T.spans = txt.querySelectorAll('.c');
    }
    function setCur() {
      const prev = txt.querySelector('.cur'); prev && prev.classList.remove('cur', 'mal');
      const s = T.spans[T.pos];
      if (s && SINCUR) s.classList.add('cur');
      else if (s && CONTINUO) { s.classList.add('cur'); const w = txt.parentNode.clientWidth; txt.style.transform = `translateX(${Math.round(Math.min(0, w * 0.35 - s.offsetLeft))}px)`; }
      else if (s) { s.classList.add('cur'); const lh = parseFloat(getComputedStyle(txt).lineHeight); const top = s.offsetTop; txt.style.transform = top > lh ? `translateY(${-(top - lh)}px)` : ''; }
      /* M09: resaltar las próximas palabras; T03: leer la palabra que empieza */
      if (s && (PROX || VOZ)) {
        const w = s.closest('.w') || (s.nextElementSibling && s.nextElementSibling.closest('.w'));
        if (PROX) { txt.querySelectorAll('.w.siguiente').forEach(x => x.classList.remove('siguiente')); let n = w, k = 0; while (n && k < 2) { if (n.classList.contains('w')) { n.classList.add('siguiente'); k++; } n = n.nextElementSibling; } }
        if (VOZ && w && w !== T.vozW && (T.pos === 0 || T.text[T.pos - 1] === ' ')) { T.vozW = w; MECA.voz.hablar(w.textContent); }
      }
      if (op.teclado) op.teclado.resaltar(T.text[T.pos]);
      if (op.modo === 'texto') $l('.pbar i').style.width = (T.pos / T.text.length * 100).toFixed(1) + '%';
    }
    const elapsed = () => T.acum + (T.corriendo ? (now() - T.start) / 1000 : 0);
    function correctas() { let c = 0; for (let i = 0; i < T.pos; i++) if (T.ok[i]) c++; return c; }
    /* durante los 2 primeros segundos no se publica velocidad (sería inestable) */
    function ppm() { const e = elapsed(); return e > 2 ? Math.round(MECA.validez.metricas(correctas(), e).ppm) : 0; }
    const prec = () => T.ks ? T.good / T.ks * 100 : 100;
    function live() {
      const e = elapsed();
      if (op.modo === 'tiempo') { $l('.lt').textContent = Math.max(0, Math.ceil(op.duracion - e)); $l('.ltl').textContent = 's'; }
      else { const m = Math.floor(e / 60), s = Math.floor(e % 60); $l('.lt').textContent = m ? `${m}:${U.pad(s)}` : s; $l('.ltl').textContent = m ? '' : 's'; }
      $l('.lw').textContent = e > 2 ? (UNI() === 'cpm' ? ppm() * 5 : ppm()) : '–'; $l('.unidad').textContent = UNI() === 'cpm' ? 'cpm' : 'ppm'; $l('.la').textContent = Math.floor(prec());
    }
    /* M05/M06: retos que terminan la prueba. op.reto = {tipo: 'perfecta' | 'sinfallos' | 'minimos', ppm, prec}.
       Los mínimos se comprueban tras un periodo de gracia de 10 s para que la primera pulsación no suspenda. */
    const RETO = op.reto && op.reto.tipo ? op.reto : null, GRACIA = 10;
    function terminarPor(motivo) { T.motivoFin = motivo; fin(); }
    function tick() {
      if (!T.corriendo) return;
      if (!cont.isConnected && !op.replay) { M.destruir(); return; } /* la vista ya no está: nadie debe recibir un onFin fantasma */
      const e = elapsed(), s = Math.floor(e);
      if (RETO && RETO.tipo === 'minimos' && e >= GRACIA && !op.replay) {
        if (RETO.ppm && ppm() < RETO.ppm) { terminarPor(`Bajaste de ${RETO.ppm} ppm (ibas a ${ppm()}).`); return; }
        if (RETO.prec && prec() < RETO.prec) { terminarPor(`Bajaste del ${RETO.prec} % de precisión (${Math.floor(prec())} %).`); return; }
      }
      if (s > T.lastSec) { T.lastSec = s; T.secs.push(ppm()); }
      live();
      ritmoCur(e);
      if (op.replay) return;
      if (op.modo === 'tiempo' && e >= op.duracion) { fin(); return; }
      if (op.modo === 'texto' && op.inactividad && now() - T.lastKey > op.inactividad * 1000) pausar(true);
      op.onProgreso && op.onProgreso({ pos: T.pos, total: T.text.length, segundos: e });
    }
    function arrancar() {
      if (T.corriendo) return;
      T.start = now(); T.corriendo = true;
      clearInterval(timer); timer = setInterval(tick, 200);
      box.classList.remove('idle', 'pausa');
      concentra(MECA.alm.ajustes().concentracion);
    }
    function ritmoCur(e) {
      if (!RITMO || !T.spans) return;
      const i = Math.min(T.spans.length - 1, Math.floor(RITMO * 5 * e / 60));
      if (i === T.rIdx) return;
      T.spans[T.rIdx] && T.spans[T.rIdx].classList.remove('ritmo'); T.rIdx = i; T.spans[i] && T.spans[i].classList.add('ritmo');
    }
    const grabar = (tipo, x, mal) => { if (!GRABA) return; if (T.t0 === null) T.t0 = now(); T.ev.push([tipo, x, Math.round(now() - T.t0), mal ? 1 : 0]); };
    function pausar(auto) {
      if (!T.corriendo) return;
      grabar('p', auto ? 1 : 0);
      /* en pausa automática no se cuenta el tiempo de inactividad */
      T.acum += ((auto ? T.lastKey : now()) - T.start) / 1000; T.rOk = false;
      T.corriendo = false; clearInterval(timer);
      box.classList.add('idle', 'pausa');
      veil.textContent = auto ? 'En pausa por inactividad. Sigue tecleando la letra marcada para continuar.' : 'En pausa. Sigue tecleando la letra marcada para continuar.';
      live();
    }
    function stat(c, ok) {
      if (c === undefined) return;
      const v = T.teclas[c] || (T.teclas[c] = [0, 0]); ok ? v[0]++ : v[1]++;
    }
    /* la letra pulsada por error aparece un instante en rojo bajo la letra que toca */
    function fantasma(ch) {
      const s = T.spans[T.pos]; if (!s) return;
      s.dataset.mal = ch === ' ' ? '␣' : ch;
      s.classList.remove('mal'); void s.offsetWidth; s.classList.add('mal');
      clearTimeout(fantasma.t); fantasma.t = setTimeout(() => s.classList.remove('mal'), 800);
    }
    function teclear(ch) {
      if (!T || T.done) return;
      const primera = !T.start && !T.acum;
      arrancar();
      if (primera && op.teclado && op.teclado.enfocar) op.teclado.enfocar();
      if (primera && op.onEmpezar) op.onEmpezar();
      const ahora = now(), dt = primera || !T.lastKey ? 0 : ahora - T.lastKey;
      T.lastKey = ahora;
      box.classList.add('typing'); clearTimeout(teclear.t); teclear.t = setTimeout(() => box.classList.remove('typing'), 600);
      const exp = T.text[T.pos];
      /* M07: Mayús de la mano contraria (ajuste mayusOpuesta). Solo si el teclado dice qué Mayús se pulsó */
      if (MAYUS && ch === exp && ch !== ch.toLowerCase() && T.shift) {
        const inf = MECA.tecla.info(ch.toLowerCase());
        if (inf && inf.dedo < 8 && (inf.dedo < 4) === (T.shift === 'L')) { ch = '⇧'; avisar('Usa la Mayús de la otra mano', 2500); }
      }
      grabar('k', ch, ch !== exp);
      op.teclado && op.teclado.pulsar(ch);
      /* Dos espacios tras un punto (costumbre de máquina de escribir): el espacio de más no cuenta como
         fallo ni como pulsación, y no mueve el cursor. Solo uno de más, tras . ! ? (16/12/2026) */
      if (ch === ' ' && exp !== ' ' && T.pos >= 2 && T.text[T.pos - 1] === ' ' && T.ok[T.pos - 1] && /[.!?…]/.test(T.text[T.pos - 2]) && T.espExtra !== T.pos) {
        T.espExtra = T.pos; MECA.sonido.tecla(false); return;
      }
      /* segundo error seguido: no avanza ni cuenta otro error, hasta pulsar la tecla correcta */
      if (ch !== exp && FALLO === 'segundo' && T.pos > 0 && T.ok[T.pos - 1] === false) {
        MECA.sonido.tecla(true); fantasma(ch); return;
      }
      T.ks++;
      /* K01: intervalo entre dos correctos seguidos, asociado a la tecla de destino (js/ritmo.js) */
      if (exp !== ' ') { const r = T.ritmo[exp] || (T.ritmo[exp] = { t: [], a: [] }); r.a.push(ch === exp ? 1 : 0); if (ch === exp && T.rOk && dt > 0 && dt <= 2000) r.t.push(Math.round(dt)); }
      T.rOk = ch === exp;
      if (ch === exp) {
        T.good++; T.ok[T.pos] = true; T.okT.push(elapsed()); stat(exp, 1); MECA.sonido.tecla(false);
        /* tiempo hasta acertar esta tecla (para «teclas más lentas»); se ignoran pausas de más de 3 s */
        if (dt > 0 && dt < 3000 && exp !== ' ') { const v = T.tiempos[exp] || (T.tiempos[exp] = [0, 0]); v[0] += Math.round(dt); v[1]++; }
      }
      else {
        T.err++; T.errT.push(elapsed()); T.subs.push([T.pos, exp, ch]); stat(exp, 0); T.miss[exp] = (T.miss[exp] || 0) + 1; T.errPos.add(T.pos); MECA.sonido.tecla(true);
        const prev = T.text[T.pos - 1];
        if (prev && prev !== ' ' && exp !== ' ') { const par = (prev + exp).toLowerCase(); T.pares[par] = (T.pares[par] || 0) + 1; }
        if (RETO && RETO.tipo === 'sinfallos') { T.ok[T.pos] = false; T.spans[T.pos].classList.add('no'); T.pos++; terminarPor(`Primer fallo: tocaba «${exp === ' ' ? 'espacio' : exp}» y pulsaste «${ch === ' ' ? 'espacio' : ch}».`); return; }
        if (FALLO === 'parar') { fantasma(ch); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); live(); return; }
        T.ok[T.pos] = false;
      }
      /* M05 «Palabra perfecta»: al confirmar (espacio) una palabra con algún error, termina */
      if (RETO && RETO.tipo === 'perfecta' && exp === ' ') {
        let i = T.pos - 1; while (i >= 0 && T.text[i] !== ' ') { if (T.ok[i] === false || T.errPos.has(i)) { T.spans[T.pos].classList.add(T.ok[T.pos] ? 'ok' : 'no'); T.pos++; terminarPor('Confirmaste una palabra con un error.'); return; } i--; }
      }
      T.spans[T.pos].classList.add(T.ok[T.pos] ? 'ok' : 'no');
      T.pos++;
      if (T.pos >= T.text.length) { if (op.modo === 'tiempo' && op.generador) extend(); else { fin(); return; } }
      if (op.modo === 'tiempo' && op.generador && T.text.length - T.pos < 200) extend();
      setCur(); live();
    }
    function atras(palabra) {
      if (!T || T.done || T.pos === 0 || !op.retroceso) return;
      grabar('b', palabra ? 1 : 0);
      T.rOk = false;
      do { T.pos--; T.corr++; T.ok[T.pos] = undefined; T.spans[T.pos].classList.remove('ok', 'no'); }
      while (palabra && T.pos > 0 && T.text[T.pos - 1] !== ' ');
      setCur(); live();
    }
    function palabrasFalladas() {
      const out = {}; let ini = 0;
      for (let i = 0; i <= Math.min(T.pos, T.text.length); i++) {
        if (i === T.text.length || T.text[i] === ' ') {
          let mal = false; for (let j = ini; j < i; j++) if (T.errPos.has(j)) { mal = true; break; }
          if (mal) { const w = T.text.slice(ini, i).toLowerCase().replace(/^[¿¡"'(]+|[.,;:!?")']+$/g, ''); if (w.length > 1) out[w] = (out[w] || 0) + 1; }
          ini = i + 1;
        }
      }
      return out;
    }
    function fin() {
      if (T.done) return;
      const e0 = elapsed();
      clearInterval(timer); T.done = true; T.corriendo = false; concentra(false);
      /* segundos reales (reloj monotónico); solo se redondea al presentar */
      const e = op.modo === 'tiempo' ? Math.min(op.duracion, e0) : e0;
      if (op.modo === 'tiempo' && e0 >= op.duracion && !op.replay) { MECA.sonido.fin && MECA.sonido.fin(); box.classList.add('fin-tiempo'); }
      const ok = correctas(), m = MECA.validez.metricas(ok, e), mb = MECA.validez.metricas(T.pos, e);
      let pend = 0, corregidos = 0;
      for (let i = 0; i < T.pos; i++) if (T.ok[i] === false) pend++;
      T.errPos.forEach(p => { if (p < T.pos && T.ok[p] === true) corregidos++; });
      const res = {
        ppm: m.ppm === null ? 0 : Math.round(m.ppm), cpm: m.cpm, bruto: mb.ppm === null ? 0 : Math.round(mb.ppm),
        prec: Math.round(prec() * 10) / 10, err: T.err, s: Math.round(e), sReal: Math.round(e * 10) / 10, chars: T.pos, correctas: ok, ks: T.ks,
        corregidos, pendientes: pend, correcciones: T.corr, ritmo: T.ritmo,
        cfg: { modo: op.modo, duracion: op.duracion, retroceso: op.retroceso, fallo: FALLO, ciego: !!op.blind },
        miss: T.miss, secs: T.secs, pares: T.pares, palabras: palabrasFalladas(), teclas: T.teclas, tiempos: T.tiempos,
        completo: T.pos >= T.text.length, motivoFin: T.motivoFin
      };
      /* M03: velocidad por tramos completos de 5 s y regularidad; M08: desglose de la entrada */
      Object.assign(res, MECA.analisis.tramos(T.okT, T.errT, e), { desglose: MECA.analisis.desglose(T.text, T.pos, T.subs, T.ks) });
      if (GRABA && T.ev.length) res.rep = { texto: T.text, ev: T.ev, finT: Math.round(now() - T.t0), cfg: res.cfg, original: { correctas: ok, ks: T.ks, err: T.err, sReal: res.sReal, ppm: res.ppm } };
      op.teclado && op.teclado.resaltar(null);
      op.onFin && op.onFin(res);
    }

    /* B01: pegar o arrastrar no cuenta en el área evaluada. Se mira el origen de la entrada
       (inputType), no la longitud: la composición, las teclas muertas y el teclado del móvil
       pueden entregar varios caracteres a la vez y sí cuentan. */
    const PEGADO = /^insertFrom(Paste|Drop|Yank|PasteAsQuotation)$/;
    const noPegar = e => { e.preventDefault(); hid.value = ''; avisar('Pegar o arrastrar texto no cuenta: escríbelo con el teclado.', 3500); };
    hid.addEventListener('paste', noPegar);
    box.addEventListener('drop', noPegar);
    box.addEventListener('dragover', e => e.preventDefault());
    hid.addEventListener('beforeinput', e => { if (PEGADO.test(e.inputType || '')) noPegar(e); });
    hid.addEventListener('input', e => {
      if (PEGADO.test(e.inputType || '')) { noPegar(e); return; }
      if (e.isComposing) return;
      if (e.inputType === 'deleteContentBackward') { atras(); hid.value = ''; return; }
      const v = hid.value; hid.value = ''; for (const ch of v) teclear(ch);
    });
    hid.addEventListener('compositionend', () => { const v = hid.value; hid.value = ''; for (const ch of v) teclear(ch); });
    hid.addEventListener('keyup', e => { if (T && /^Shift/.test(e.code || '')) T.shift = null; });
    hid.addEventListener('keydown', e => {
      if (T && (e.code === 'ShiftLeft' || e.code === 'ShiftRight')) T.shift = e.code === 'ShiftLeft' ? 'L' : 'R';
      if (e.key === 'Backspace') { e.preventDefault(); atras(e.ctrlKey || e.altKey); }
      else if (MECA.atajo.es(e)) { e.preventDefault(); M.reiniciar(); }
      else if (e.key === 'Escape') { if (pausaEsc && T.corriendo) { e.preventDefault(); pausar(false); } }
      else if (e.key === 'Enter') { e.preventDefault(); }
      /* con el reloj en marcha, Tab no saca el foco del texto (las pulsaciones se perdían mientras el tiempo corría) */
      else if (e.key === 'Tab' && !e.shiftKey && T && T.corriendo && !op.replay) { e.preventDefault(); }
    });
    /* al salir del campo: la práctica se pausa conservando el avance; en pruebas con reloj el tiempo sigue y se avisa */
    hid.addEventListener('blur', () => {
      if (!T || !T.corriendo) return;
      if (op.modo === 'texto' && op.pausable) pausar(false);
      else avisar('El reloj sigue en marcha: vuelve al texto (clic o cualquier letra).');
    });
    hid.addEventListener('focus', () => { clearTimeout(avisar.t); const h = $l('.hint'); h.textContent = HINT; h.classList.remove('aviso'); });
    $l('.reini').addEventListener('click', () => M.reiniciar());
    if (VOZ) { $l('.voz-btn').hidden = false; $l('.voz-btn').onclick = () => { if (T.vozW) MECA.voz.hablar(T.vozW.textContent); M.foco(); }; }
    else if (!op.replay && MECA.alm.ajustes().voz && MECA.voz) setTimeout(() => avisar('No hay voz en español en este dispositivo: sigue el texto escrito.', 5000), 0);
    /* M04: palabras o caracteres por minuto (ajuste «unidad»; 40 ppm = 200 cpm, misma marca) */
    $l('.unidad').addEventListener('click', () => { const S = MECA.alm.ajustes(); S.unidad = UNI() === 'cpm' ? 'ppm' : 'cpm'; MECA.alm.guardarAjustes(S); live(); });
    /* M01: modo concentración (ajuste «concentracion»): se aplica mientras corre la prueba */
    const cb = $l('.concentra-btn'); cb.setAttribute('aria-pressed', !!MECA.alm.ajustes().concentracion);
    cb.addEventListener('click', () => { const S = MECA.alm.ajustes(); S.concentracion = !S.concentracion; MECA.alm.guardarAjustes(S); cb.setAttribute('aria-pressed', S.concentracion); if (T && T.corriendo) concentra(S.concentracion); M.foco(); });
    box.addEventListener('click', () => hid.focus());

    const M = {
      foco() { hid.focus({ preventScroll: true }); },
      /* Con onReiniciar la vista crea un motor nuevo: el viejo se para del todo (si no, su reloj seguía
         y al cumplirse el tiempo llamaba a onFin con una sesión de 1 pulsación: «0 ppm, demasiado corta») */
      reiniciar() { if (op.onReiniciar) { M.destruir(); op.onReiniciar(); } else { nuevo(); M.foco(); } },
      terminar: () => T && !T.done && (T.start || T.acum) && fin(),
      estado: () => T,
      modoFallo: FALLO,
      activo: () => T && !T.done,
      destruir() { clearInterval(timer); if (T) { T.done = true; T.corriendo = false; } concentra(false); if (MECA.motorActivo === M) MECA.motorActivo = null; },
      pausar: () => T && T.corriendo && pausar(false),
      /* para la repetición: aplica una entrada grabada */
      simular(tipo, x) { if (tipo === 'k') teclear(x); else if (tipo === 'b') atras(!!x); else if (tipo === 'p') pausar(!!x); },
      terminarYa: () => T && !T.done && fin()
    };
    nuevo();
    MECA.motorActivo = M;
    return M;
  }

  /* Panel de resultados común */
  function htmlResultado(res, extra = {}) {
    const ms = Object.entries(res.miss).sort((x, y) => y[1] - x[1]).slice(0, 10);
    const sinDato = !res.ks, cpm = UNI() === 'cpm';
    const facts = [['Precisión', sinDato ? '–' : U.num(res.prec, res.prec % 1 ? 1 : 0) + '%'], ['Bruto', cpm ? res.bruto * 5 + ' cpm' : res.bruto + ' ppm'], ['Errores', res.corregidos ? `${res.err} (${res.corregidos} corregido${res.corregidos > 1 ? 's' : ''})` : res.err], ['Tiempo', U.minutos(res.s) === '0 min' || res.s < 120 ? res.s + ' s' : U.minutos(res.s)]].concat(extra.facts || []);
    return `<div class="res on" aria-live="polite"><div class="rgrid">
      <div class="big" data-ayuda-ppm tabindex="0">${sinDato ? '–' : cpm ? Math.round(res.cpm != null ? res.cpm : res.ppm * 5) : res.ppm}<small>${U.esc(cpm && !/^¡/.test(extra.titulo || '') ? 'caracteres por minuto' : extra.titulo || 'palabras por minuto')}</small></div>
      <div><div class="facts">${facts.map(([l, v]) => `<div>${U.esc(l)}<b>${U.esc(v)}</b></div>`).join('')}</div>
      <svg class="spark" aria-label="Velocidad segundo a segundo"></svg>
      <div class="miss">${ms.length ? 'Fallaste: ' + ms.map(([c, n]) => `<span class="k1">${c === ' ' ? 'espacio' : U.esc(c)} ×${n}</span>`).join('') : 'Sin fallos. Impecable.'}</div></div></div>
      ${res.motivoFin ? `<p class="rnota"><b>Fin del reto:</b> ${U.esc(res.motivoFin)}</p>` : ''}
      ${MECA.analisis.htmlExtra(res)}
      ${extra.nota ? `<p class="rnota">${extra.nota}</p>` : ''}
      <div class="acts">${extra.botones || ''}${res.rep ? '<button class="btn alt" data-a="repeticion">▶ Ver repetición</button>' : ''}${res.desglose && res.desglose.lista.length ? '<button class="btn alt" data-a="intento">Practicar estas palabras</button>' : ''}</div></div>`;
  }
  function dibujarSpark(svg, secs) {
    const W = svg.clientWidth || 300, Hh = 80, d = secs.length ? secs : [0];
    const mx = Math.max(10, ...d), step = d.length > 1 ? W / (d.length - 1) : W;
    const pts = d.map((v, i) => `${(i * step).toFixed(1)},${(Hh - 6 - (v / mx) * (Hh - 14)).toFixed(1)}`).join(' ');
    svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
    svg.innerHTML = `<polyline points="0,${Hh} ${pts} ${W},${Hh}" fill="color-mix(in srgb,var(--acc) 18%,transparent)" stroke="none"/><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round"/>`;
  }

  const UNI = () => MECA.alm.ajustes().unidad || 'ppm';
  /* Modo concentración: clase en <body> y botón de salida fijo, accesible por teclado */
  function concentra(on) {
    document.body.classList.toggle('concentra', !!on);
    let b = document.getElementById('salirConcentra');
    if (on && !b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'salirConcentra'; b.className = 'btn alt peq'; b.textContent = '✕ Salir del modo concentración';
      b.onclick = () => { const S = MECA.alm.ajustes(); S.concentracion = false; MECA.alm.guardarAjustes(S); concentra(false); document.querySelectorAll('.concentra-btn').forEach(x => x.setAttribute('aria-pressed', 'false')); MECA.motorActivo && MECA.motorActivo.foco(); };
      document.body.append(b);
    }
    if (!on && b) b.remove();
  }
  /* Atajo de reinicio configurable (Perfil › Más ajustes de escritura): 'ctrl-enter' (de serie), 'esc' o 'no' */
  MECA.atajo = {
    actual: () => MECA.alm.ajustes().atajoReinicio || 'ctrl-enter',
    nombre: a => ({ 'ctrl-enter': 'Ctrl+Intro', esc: 'Esc' })[a] || '',
    es(e) { const a = MECA.atajo.actual(); return a === 'ctrl-enter' ? e.key === 'Enter' && (e.ctrlKey || e.metaKey) : a === 'esc' ? e.key === 'Escape' : false; }
  };
  MECA.Motor = Motor;
  /* ppm del cursor de ritmo: 'meta' (Entrenar), 'media' (últimas 10 sesiones medibles), 'anterior' o nada */
  function ritmoDe(tipo) {
    if (!tipo || tipo === 'no' || !MECA.alm.activo()) return 0;
    if (tipo === 'meta') return MECA.ritmo ? MECA.ritmo.metaPpm() : 30;
    const med = MECA.estad.medibles(null);
    if (tipo === 'anterior') return med.length ? med[med.length - 1].ppm : 0;
    return med.length ? Math.round(U.media(med.slice(-10).map(h => h.ppm))) : 0;
  }
  /* enlaza los botones comunes del resultado (repetición y práctica de las palabras del intento) */
  function enlazarResultado(cont, res) {
    const r = cont.querySelector('[data-a=repeticion]'); if (r) r.onclick = () => MECA.repeticion.abrir(res.rep);
    const p = cont.querySelector('[data-a=intento]');
    if (p) p.onclick = () => { MECA.palabrasIntento = res.desglose.lista.map(x => x.palabra); location.hash = '#/practica/intento/' + Date.now(); };
  }
  const textoReto = r => r.tipo === 'perfecta' ? 'Palabra perfecta (termina si confirmas una palabra con error)' : r.tipo === 'sinfallos' ? 'Sin fallos (termina en el primer error)' : `mínimo ${[r.ppm ? r.ppm + ' ppm' : '', r.prec ? r.prec + ' % de precisión' : ''].filter(Boolean).join(' y ')} (desde el segundo 10)`;
  MECA.motorUI = { htmlResultado, dibujarSpark, ritmoDe, enlazarResultado, textoReto };
})();
