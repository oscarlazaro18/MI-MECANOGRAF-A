/* T02 · Demostraciones visuales breves (sin vídeo: teclado animado y subtítulos), con botón para
   omitirlas. Las lecciones funcionan igual sin verlas. */
(function () {
  const U = MECA.util;
  const DEMOS = {
    postura: { t: 'Postura', pasos: [
      ['Siéntate con la espalda apoyada y los pies en el suelo.', null], ['Los codos, junto al cuerpo y doblados en ángulo recto.', null],
      ['Las muñecas no se apoyan: los dedos flotan sobre la fila central.', null], ['Los índices descansan en la F y en la J: tienen un relieve para encontrarlas sin mirar.', 'f'],
      ['La J es la casa del índice derecho.', 'j'], ['Mira la pantalla, no el teclado.', null]] },
    retorno: { t: 'Volver a la fila central', pasos: [
      ['El índice izquierdo sale de la F…', 'f'], ['…sube a la R…', 'r'], ['…y vuelve a la F.', 'f'], ['El índice derecho sale de la J…', 'j'], ['…baja a la M…', 'm'], ['…y vuelve a la J. Cada dedo regresa siempre a su casa.', 'j']] },
    tildes: { t: 'Tildes', pasos: [
      ['Para escribir á: primero la tecla de la tilde ´ (a la derecha de la Ñ). No aparece nada todavía.', '´'], ['Después, la vocal: aparece á.', 'á'],
      ['Igual con é, í, ó y ú.', 'é'], ['La diéresis ü: Mayús + tecla de la tilde y luego la u.', 'ü'], ['La ñ tiene su propia tecla, junto a la L.', 'ñ']] },
    mayus: { t: 'Mayúsculas', pasos: [
      ['Para una mayúscula se usa la Mayús de la mano contraria.', null], ['La A se escribe con la izquierda: pulsa la Mayús derecha con el meñique derecho.', 'A'],
      ['La P se escribe con la derecha: usa la Mayús izquierda.', 'P'], ['Suelta la Mayús en cuanto salga la letra.', 'M']] }
  };
  function abrir(id) {
    const d = DEMOS[id]; if (!d) return;
    const dlg = document.createElement('dialog'); dlg.className = 'repeticion demo';
    dlg.innerHTML = `<div class="rp-hd"><h2>Demostración: ${U.esc(d.t)}</h2><div class="acts"><button class="btn alt peq" data-a="ant">◀</button><button class="btn alt peq" data-a="pausa">⏸ Pausa</button><button class="btn alt peq" data-a="sig">▶</button><button class="btn peq" data-a="saltar">Saltar demostración</button></div></div>
      <p class="demo-sub" aria-live="polite"></p><div class="demo-kb"></div>`;
    document.body.append(dlg); dlg.showModal();
    const kb = MECA.Teclado(dlg.querySelector('.demo-kb'), { barra: false, encajar: false, manosKb: false, fing: true });
    let i = 0, parado = false, t = null;
    const ver = () => { const [txt, k] = d.pasos[i]; dlg.querySelector('.demo-sub').textContent = `${i + 1}/${d.pasos.length} · ${txt}`; kb.resaltar(k); };
    const prog = () => { clearTimeout(t); if (!parado) t = setTimeout(() => { if (i < d.pasos.length - 1) { i++; ver(); prog(); } }, 2600); };
    const cerrar = () => { clearTimeout(t); dlg.close(); dlg.remove(); };
    dlg.querySelector('[data-a=ant]').onclick = () => { i = Math.max(0, i - 1); ver(); prog(); };
    dlg.querySelector('[data-a=sig]').onclick = () => { i = Math.min(d.pasos.length - 1, i + 1); ver(); prog(); };
    dlg.querySelector('[data-a=pausa]').onclick = e => { parado = !parado; e.target.textContent = parado ? '▶ Seguir' : '⏸ Pausa'; prog(); };
    dlg.querySelector('[data-a=saltar]').onclick = cerrar; dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
    ver(); prog();
    return { dlg, kb };
  }
  const botones = () => `<div class="acts demo-botones"><span class="lbl">🎬 Demostraciones:</span>${Object.entries(DEMOS).map(([k, d]) => `<button class="btn alt peq" data-demo="${k}">${U.esc(d.t)}</button>`).join('')}</div>`;
  const enlazar = cont => cont.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => abrir(b.dataset.demo));
  MECA.demos = { DEMOS, abrir, botones, enlazar };
})();
