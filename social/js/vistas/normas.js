/* Mi mecanografía · apartado social · #/normas
   Normas de uso del apartado social (fase 5, moderación). Borrador para que Oscar lo revise. */
(function () {
  const S = MECA.social, C = S.cfg, U = MECA.util;
  MECA.vistas.normas = {
    titulo: 'Normas',
    render(main) {
      const contacto = C.contacto ? `<a href="mailto:${U.esc(C.contacto)}">${U.esc(C.contacto)}</a>` : 'el correo que aparece en la web';
      main.innerHTML = `<section class="band so"><div class="wrap so-texto"><h1>Normas del apartado social</h1>
        <p>Esto es un sitio para practicar y animarse. Para que siga siendo agradable:</p>
        <ul><li>Usa un alias que no sea ofensivo ni suplante a nadie, y que no contenga datos personales (nombre completo, teléfono, dirección).</li>
        <li>No hagas trampas: no pegues textos ni uses programas que escriban por ti en retos, ligas, duelos y marcadores.</li>
        <li>Trata bien a todo el mundo. No hay chat ni mensajes libres, pero los textos de retos y los nombres de grupo tampoco pueden ser ofensivos.</li>
        <li>Si algo te molesta, usa el botón <b>«Avisar de algo raro»</b>. Nadie sabrá que has sido tú. También puedes <b>bloquear</b> o quitar de amigos a cualquiera.</li></ul>
        <h2>Qué pasa si no se cumplen</h2>
        <p>Una persona revisa los avisos. Puede retirar un reto o un grupo y poner la cuenta «en pausa» unos días o hasta nuevo aviso: la web sigue funcionando en tu navegador, pero lo social deja de estar disponible. Si cinco personas distintas avisan en una semana, la cuenta se pausa sola 3 días hasta que se revise.</p>
        <h2>Contacto</h2><p>Para recurrir una pausa o cualquier duda: ${contacto}.</p>
        <p class="acts"><button class="btn alt" onclick="history.back()">Volver</button></p></div></section>`;
    }
  };
})();
