/* T01 · Repetición de la última sesión. La grabación (js/motor.js) es temporal: solo el ejercicio
   activo, solo en memoria y se pierde al recargar; no se guarda nada en el perfil (tampoco de Mis textos).
   Se reconstruye con el mismo motor y un reloj virtual, así que el resultado coincide con el original
   y no se registra otra sesión. Controles: pausa, velocidad y saltar al siguiente error. Se desactiva
   en Perfil › Más ajustes de escritura (ajuste «repeticion»). */
(function () {
  const U = MECA.util;
  function abrir(rep) {
    if (!rep) return;
    const prev = MECA.motorActivo;
    const dlg = document.createElement('dialog'); dlg.className = 'repeticion';
    dlg.innerHTML = `<div class="rp-hd"><h2>Repetición</h2><div class="acts">
      <button class="btn alt peq" data-a="pausa">⏸ Pausa</button>
      <label>Velocidad <select data-a="vel"><option value="0.5">×0,5</option><option value="1" selected>×1</option><option value="2">×2</option><option value="4">×4</option></select></label>
      <button class="btn alt peq" data-a="err">Siguiente error ⏭</button><button class="btn peq" data-a="cerrar">Cerrar</button></div></div>
      <div class="rp-zona"></div><p class="rp-estado mute" aria-live="polite"></p>`;
    document.body.append(dlg); dlg.showModal();
    const $ = s => dlg.querySelector(s);
    const BASE = 1000; let vt = BASE, i = 0, vel = 1, parado = false, ultimo = performance.now(), hecho = false;
    const M = MECA.Motor($('.rp-zona'), {
      modo: rep.cfg.modo, duracion: rep.cfg.duracion, texto: rep.texto, retroceso: rep.cfg.retroceso, fallo: rep.cfg.fallo,
      pausable: true, inactividad: 0, replay: true, reloj: () => vt, etiqueta: 'Repetición (solo lectura)',
      onFin: res => {
        hecho = true; const o = rep.original;
        const igual = res.correctas === o.correctas && res.ks === o.ks && res.err === o.err && Math.abs(res.sReal - o.sReal) < 0.15;
        $('.rp-estado').textContent = `Fin: ${res.ppm} ppm, ${res.correctas} caracteres correctos, ${res.err} errores. ${igual ? 'Coincide con tu resultado.' : 'No coincide del todo con el original.'}`;
        MECA.repeticion.ultimoResultado = { res, igual };
      }
    });
    M.foco = () => { };
    dlg.querySelector('.rp-zona .hid').setAttribute('readonly', '');
    const aplicarHasta = t => { while (i < rep.ev.length && rep.ev[i][2] + BASE <= t) { const e = rep.ev[i++]; vt = e[2] + BASE; M.simular(e[0], e[1]); } vt = t; };
    const paso = () => {
      if (hecho || !dlg.open) return;
      const ahora = performance.now();
      if (!parado) {
        aplicarHasta(vt + (ahora - ultimo) * vel);
        if (i >= rep.ev.length && vt >= rep.finT + BASE) { vt = rep.finT + BASE; M.terminarYa(); }
      }
      ultimo = ahora; requestAnimationFrame(paso);
    };
    $('[data-a=pausa]').onclick = e => { parado = !parado; e.target.textContent = parado ? '▶ Seguir' : '⏸ Pausa'; };
    $('[data-a=vel]').onchange = e => { vel = +e.target.value; };
    $('[data-a=err]').onclick = () => {
      const j = rep.ev.findIndex((e, k) => k >= i && e[3]);
      if (j < 0) { $('.rp-estado').textContent = 'No hay más errores.'; return; }
      aplicarHasta(rep.ev[j][2] + BASE); parado = true; $('[data-a=pausa]').textContent = '▶ Seguir';
      $('.rp-estado').textContent = `Error: tocaba «${rep.texto[M.estado().pos - (M.estado().ok[M.estado().pos - 1] === false ? 1 : 0)] || ''}» y pulsaste «${rep.ev[j][1]}».`;
    };
    const cerrar = () => { M.destruir(); dlg.close(); dlg.remove(); MECA.motorActivo = prev; };
    $('[data-a=cerrar]').onclick = cerrar; dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
    /* para pruebas: reproducir todo al instante */
    MECA.repeticion.instantaneo = () => { aplicarHasta(rep.finT + BASE); M.terminarYa(); };
    requestAnimationFrame(paso);
  }
  MECA.repeticion = { abrir };
})();
