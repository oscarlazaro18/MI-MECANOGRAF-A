/* Sonidos opcionales, todos sintetizados con Web Audio API (sin archivos ni derechos).
   Ajustes (Perfil › Sonido): sound = interruptor general (apagado por defecto),
   sVol = volumen 0-100, y tres grupos que se pueden callar por separado:
     sTeclas  clic al teclear (bien) y golpecito grave al fallar
     sJuegos  aciertos, fallos, saltos, burbujas y fanfarrias de minijuegos y finales
     sPulpo   voz de Octavio (blub, mimos, limpieza, reacciones y subir de nivel)
   sTipo = estilo del clic: suave | maquina | gota.
   Para baja latencia: un solo AudioContext «interactive», ajustes en caché (no se lee
   localStorage en cada tecla), ruido precalculado y nada de setTimeout al teclear.
   Respeta el autoplay: el contexto se crea y se reanuda solo tras un gesto del usuario.
   Para quitarlo: deja este archivo con funciones vacías o borra el bloque «Sonido» de perfil.js. */
(function () {
  const AJ = { sound: false, sVol: 40, sTeclas: true, sError: true, sFin: true, sJuegos: true, sPulpo: true, sTipo: 'suave' };
  let AC = null, salida = null, ruido = null, cache = null, gesto = false, forzado = false;

  function ajustes() {
    if (cache) return cache;
    let S = {}; try { S = MECA.alm.ajustes(); } catch (e) { }
    cache = Object.assign({}, AJ, S); return cache;
  }
  const olvidar = () => { cache = null; if (salida && AC) salida.gain.setTargetAtTime(vol(), AC.currentTime, 0.02); };
  const vol = () => { const v = Math.max(0, Math.min(100, +ajustes().sVol || 0)) / 100; return v * v * 0.9; }; /* curva suave: el 40 % suena bajito */
  /* ¿Suena este grupo ahora mismo? */
  function puede(grupo) {
    if (forzado) return true;
    const S = ajustes();
    if (!S.sound || !(+S.sVol > 0) || !gesto) return false;
    if (grupo && S[grupo] === false) return false;
    if (document.hidden) return false;
    MECA.sonido.sonados = (MECA.sonido.sonados || 0) + 1;
    return true;
  }

  function ctx() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return AC; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    try { AC = new C({ latencyHint: 'interactive' }); } catch (e) { try { AC = new C(); } catch (e2) { return null; } }
    const comp = AC.createDynamicsCompressor(); /* evita picos si suenan varias cosas a la vez */
    comp.threshold.value = -18; comp.ratio.value = 6;
    salida = AC.createGain(); salida.gain.value = vol();
    salida.connect(comp).connect(AC.destination);
    const n = Math.floor(AC.sampleRate * 0.25); ruido = AC.createBuffer(1, n, AC.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return AC;
  }
  /* El navegador solo deja sonar tras un gesto: preparamos el audio en el primer clic o tecla */
  function primerGesto() {
    gesto = true;
    if (ajustes().sound) ctx();
    else if (AC && AC.state === 'suspended') AC.resume();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, primerGesto, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : (ajustes().sound && AC.resume()); });
  window.addEventListener('storage', olvidar);

  /* --- Instrumentos --- */
  function tono(f, dur, op = {}) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + (op.en || 0), g = a.createGain(), o = a.createOscillator();
    o.type = op.tipo || 'sine'; o.frequency.setValueAtTime(f, t);
    if (op.a) o.frequency.exponentialRampToValueAtTime(op.a, t + (op.desliza || dur));
    const v = (op.v || 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (op.ataque || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(salida); o.start(t); o.stop(t + dur + 0.03);
  }
  function soplo(dur, op = {}) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + (op.en || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = ruido; s.playbackRate.value = 0.8 + Math.random() * 0.4;
    f.type = op.filtro || 'highpass'; f.frequency.value = op.f || 2500; f.Q.value = op.q || 0.7;
    g.gain.setValueAtTime(op.v || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(salida); s.start(t, Math.random() * 0.15); s.stop(t + dur + 0.02);
  }
  /* Nota tipo marimba: base + armónico que se apaga rápido */
  function nota(f, en = 0, dur = 0.35, v = 0.28) { tono(f, dur, { en, v }); tono(f * 4, dur * 0.25, { en, v: v * 0.25 }); }
  const melodia = (notas, paso = 0.11, v) => notas.forEach((f, i) => f && nota(f, i * paso, 0.4, v));
  const blub = (f = 420, en = 0, v = 0.3) => tono(f, 0.12, { en, a: f * 1.9, desliza: 0.09, v, ataque: 0.01 });
  const R = (x, r) => x * (1 - r + Math.random() * 2 * r);

  /* Notas (Hz) */
  const DO = 523.25, RE = 587.33, MI = 659.25, FA = 698.46, SOL = 783.99, LA = 880, SI = 987.77, DO2 = 1046.5, MI2 = 1318.5, SOL2 = 1568;

  const S = MECA.sonido = {
    activo: () => !!ajustes().sound,
    olvidar,
    /* Al teclear: clic si acierta, golpecito grave y suave si falla */
    /* M11: pulsación (sTeclas), error (sError) y fin de tiempo (sFin) se pueden callar por separado */
    tecla(mal) {
      if (!puede(mal ? 'sError' : 'sTeclas')) return;
      try {
        if (mal) { tono(190, 0.11, { tipo: 'triangle', a: 140, v: 0.32 }); soplo(0.03, { filtro: 'lowpass', f: 700, v: 0.15 }); return; }
        const tipo = ajustes().sTipo;
        if (tipo === 'maquina') { soplo(0.035, { filtro: 'bandpass', f: R(1700, 0.15), q: 1.4, v: 0.5 }); tono(R(140, 0.1), 0.05, { tipo: 'triangle', v: 0.25 }); }
        else if (tipo === 'gota') tono(R(900, 0.08), 0.07, { a: 520, desliza: 0.05, v: 0.22 });
        else { soplo(0.022, { f: R(3200, 0.15), v: 0.28 }); tono(R(1900, 0.05), 0.02, { v: 0.05 }); }
      } catch (e) { }
    },
    fin() { if (!puede('sFin')) return; try { tono(1000, 0.09, { tipo: 'square', v: 0.12 }); tono(1000, 0.09, { tipo: 'square', en: 0.16, v: 0.12 }); } catch (e) { } },
    /* Minijuegos y finales */
    acierto() { if (!puede('sJuegos')) return; try { nota(MI, 0, 0.2); nota(LA, 0.07, 0.3); } catch (e) { } },
    fallo() { if (!puede('sJuegos')) return; try { tono(330, 0.18, { tipo: 'triangle', a: 220, v: 0.25 }); tono(247, 0.22, { tipo: 'triangle', a: 165, en: 0.1, v: 0.22 }); } catch (e) { } },
    salto() { if (!puede('sJuegos')) return; try { tono(300, 0.22, { a: 900, desliza: 0.18, v: 0.25 }); } catch (e) { } },
    pop() { if (!puede('sJuegos')) return; try { tono(R(1100, 0.1), 0.06, { a: 380, desliza: 0.05, v: 0.3 }); soplo(0.02, { f: 3000, v: 0.12 }); } catch (e) { } },
    golpe(fuerte) { if (!puede('sJuegos')) return; try { tono(fuerte ? 180 : 150, 0.12, { a: 60, desliza: 0.1, v: 0.5 }); soplo(0.04, { filtro: 'bandpass', f: fuerte ? 4000 : 2500, v: 0.2 }); } catch (e) { } },
    fin() { if (!puede('sJuegos')) return; try { melodia([DO, MI, SOL, DO2, 0, SOL, DO2], 0.1); } catch (e) { } },
    /* Octavio: mimo | limpio | despierto | orgullo | bien | animo | nivel | regalo */
    pulpo(tipo) {
      if (!puede('sPulpo')) return;
      try {
        if (tipo === 'limpio') { for (let i = 0; i < 6; i++) blub(R(500 + i * 90, 0.2), i * 0.07, 0.2); }
        else if (tipo === 'despierto') { tono(260, 0.5, { a: 520, desliza: 0.35, v: 0.2, ataque: 0.08 }); blub(600, 0.45); }
        else if (tipo === 'orgullo') melodia([SOL, DO2, MI2, SOL2, MI2, SOL2], 0.09);
        else if (tipo === 'bien') melodia([MI, SOL, DO2], 0.1);
        else if (tipo === 'animo') melodia([SOL, MI, RE, MI, SOL], 0.13, 0.22);
        else if (tipo === 'nivel') melodia([DO, MI, SOL, DO2, 0, LA, SI, DO2, MI2], 0.1);
        else if (tipo === 'regalo') { melodia([SOL, LA, SI, RE * 2], 0.08); blub(700, 0.4); blub(900, 0.5); }
        else { blub(380); blub(520, 0.13); }
      } catch (e) { }
    },
    /* Botón «Probar» de Ajustes: suena aunque el grupo esté callado, con el volumen elegido */
    probar(que) {
      gesto = true; if (!ctx()) return; salida.gain.value = vol();
      const ya = fn => setTimeout(() => { forzado = true; try { fn(); } finally { forzado = false; } }, 0);
      const luego = (ms, fn) => setTimeout(() => ya(fn), ms);
      if (que === 'teclas') [0, 120, 240, 380].forEach((ms, i) => luego(ms, () => S.tecla(i === 3)));
      else if (que === 'juegos') { ya(S.acierto); luego(380, S.fallo); luego(800, S.pop); }
      else { ya(() => S.pulpo('mimo')); luego(450, () => S.pulpo('bien')); }
    }
  };

  /* La caché de ajustes se renueva al guardar o al cambiar de perfil */
  const A = MECA.alm;
  if (A) ['guardarAjustes', 'guardarPerfiles', 'importar'].forEach(k => {
    if (typeof A[k] !== 'function') return;
    const orig = A[k]; A[k] = function () { const r = orig.apply(this, arguments); olvidar(); return r; };
  });
})();
