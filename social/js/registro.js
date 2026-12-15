/* Mi mecanografía · apartado social · FASE 3: registro de pulsaciones
   Solo se usa en lo que compite (texto de la semana, duelos y partidas con semilla).
   Graba cada carácter con su tiempo (ms desde la primera pulsación) para que el servidor
   pueda recalcular la velocidad y detectar trampas. No toca el motor: escucha los mismos
   eventos que él, en fase de captura. Se envía, se comprueba y no se guarda en la nube.
   Formato: [[t, c], …]  c = carácter, '\b' = borrar uno, '\u0017' = borrar palabra. */
(function () {
  const S = MECA.social;
  let activo = null;

  function poner(c) {
    if (!activo) return;
    const ahora = performance.now();
    if (activo.t0 === null) activo.t0 = ahora;
    activo.ev.push([Math.round(ahora - activo.t0), c]);
  }
  /* Textos: el motor lee el <input class="hid"> en «input» y borra con keydown Backspace */
  function alInput(e) {
    if (!activo || activo.tipo !== 'texto' || !e.target.classList || !e.target.classList.contains('hid')) return;
    if (e.isComposing || e.inputType === 'deleteContentBackward') { if (e.inputType === 'deleteContentBackward') poner('\b'); return; }
    for (const ch of e.target.value) poner(ch);
  }
  function alComponer(e) {
    if (!activo || activo.tipo !== 'texto' || !e.target.classList || !e.target.classList.contains('hid')) return;
    for (const ch of e.target.value) poner(ch);
  }
  function alTecla(e) {
    if (!activo) return;
    if (activo.tipo === 'texto') {
      if (e.key === 'Backspace' && e.target.classList && e.target.classList.contains('hid')) poner(e.ctrlKey || e.altKey ? '\u0017' : '\b');
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) poner(e.key);
  }
  document.addEventListener('input', alInput, true);
  document.addEventListener('compositionend', alComponer, true);
  document.addEventListener('keydown', alTecla, true);

  S.registro = {
    /* tipo: 'texto' (motor) o 'juego' (minijuegos) */
    empezar(tipo) { activo = { tipo: tipo || 'texto', t0: null, ev: [] }; },
    terminar() { const r = activo ? activo.ev : []; activo = null; return r; },
    activo: () => !!activo
  };
})();
