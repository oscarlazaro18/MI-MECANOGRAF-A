/* Mi mecanografía · apartado social · FASE 5: moderación (lado de la web)
   Botón «Avisar» para retos, personas, grupos, carreras y logros, y el aviso amable cuando
   una cuenta está suspendida. Quien decide qué hacer es Oscar (ver supabase/008_moderacion.sql). */
(function () {
  const S = MECA.social, U = MECA.util;
  const MOTIVOS = [['ofensivo', 'Algo ofensivo'], ['acoso', 'Me molesta o me acosa'], ['trampas', 'Hace trampas'], ['otro', 'Otra cosa']];

  S.moderacion = {
    /* Ventana para avisar. tipo: amigo (ref = id de amistad), grupo (id), reto o carrera (código), logro (id) */
    avisar(tipo, ref) {
      const dlg = document.createElement('dialog'); dlg.className = 'so-dialogo';
      dlg.innerHTML = `<form method="dialog"><h2>Avisar de algo raro</h2>
        <p class="mute">Nadie sabrá que has avisado tú. Lo revisa una persona.</p>
        <fieldset class="so-opciones col"><legend>¿Qué pasa?</legend>${MOTIVOS.map(([k, t], i) => `<label><input type="radio" name="m" value="${k}"${i === 0 ? ' checked' : ''}> ${t}</label>`).join('')}</fieldset>
        <p class="so-error" hidden></p>
        <div class="acts"><button class="btn" value="ok">Enviar aviso</button><button class="btn alt" value="no" formnovalidate>Cancelar</button></div></form>`;
      document.body.appendChild(dlg);
      const f = dlg.querySelector('form');
      f.addEventListener('submit', async ev => {
        if (!ev.submitter || ev.submitter.value !== 'ok') return;
        ev.preventDefault();
        try { await S.rpc('reportar', { p_tipo: tipo, p_ref: String(ref), p_motivo: f.m.value, p_nota: null }); U.aviso('Gracias por avisar. Lo revisaremos.'); dlg.close(); }
        catch (e) { const er = f.querySelector('.so-error'); er.hidden = false; er.textContent = S.mensaje(e); }
      });
      dlg.addEventListener('close', () => dlg.remove());
      dlg.showModal();
    },
    suspension: () => S.rpc('mi_suspension')
  };

  /* Botones «Avisar» de cualquier pantalla social (delegación de eventos) */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-avisar]');
    if (!b) return;
    e.preventDefault(); S.moderacion.avisar(b.dataset.avisar, b.dataset.ref);
  });
})();
