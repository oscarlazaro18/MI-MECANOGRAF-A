/* Mi mecanografía · apartado social · #/privacidad
   Aviso de datos en lenguaje claro (borrador de la fase 0 de PLAN.md §9).
   Antes de activar lo social, Oscar debe revisarlo y poner su correo de contacto
   en social/config.js (contacto). */
(function () {
  const S = MECA.social, U = MECA.util, C = S.cfg;
  MECA.vistas.privacidad = {
    titulo: 'Privacidad',
    render(main) {
      const contacto = C.contacto ? `<a href="mailto:${U.esc(C.contacto)}">${U.esc(C.contacto)}</a>` : 'el correo que aparece en la web';
      main.innerHTML = `<section class="band so"><div class="wrap so-texto">
        <h1>Privacidad del apartado social</h1>
        <p><b>Resumen:</b> la web funciona sin cuenta y guarda todo en tu navegador. Solo si activas retos o amigos se guarda en la nube lo mínimo, y lo puedes borrar cuando quieras.</p>
        <h2>Qué se guarda en la nube</h2>
        <ul>
          <li><b>Retos:</b> tu alias, los retos que creas (el texto) y tus resultados en ellos (velocidad, precisión, tiempo y fallos).</li>
          <li><b>Amigos:</b> tu alias, cómo es tu pulpo, tu correo (para el código de acceso; no lo ve nadie), tu código de amigo, tus amistades y un <b>resumen</b> con las cifras que elijas compartir (nivel, racha, velocidad, precisión, objetivos o si has practicado).</li>
          <li><b>Competir</b> (solo si lo activas): tus puntos de la semana, tus intentos del texto de la semana, duelos y partidas de minijuegos que compiten. Para comprobar que un intento es real se envía el registro de tus pulsaciones; se comprueba y <b>no se guarda</b>.</li>
        </ul>
        <h2>Qué NO sale nunca de tu navegador</h2>
        <p>Tu historial completo, tus textos de «Mis textos», tus teclas falladas, tus horarios exactos, tu nombre de perfil y tus ajustes.</p>
        <h2>Para qué</h2><p>Solo para que funcionen los retos, los amigos y las ligas. Nada de publicidad ni de venderlos a nadie.</p>
        <h2>Dónde</h2><p>En Supabase, con servidores en la Unión Europea.</p>
        <h2>Cuánto tiempo</h2><p>Hasta que borres tu cuenta. Los retos caducan solos (como mucho a los 30 días).</p>
        <h2>Quién lo ve</h2><p>Los retos, quien tenga el código. Tus cifras, solo tus amigos y solo las que marques. En las ligas, solo tus amigos que también compiten.</p>
        <h2>Edad</h2><p>Lo social es solo para mayores de ${C.edadMinima} años.</p>
        <h2>Cómo borrarlo todo</h2><p>En <a href="#/social">Perfil › Social</a>: «Borrar mi cuenta y mis datos de la nube». También puedes descargar antes lo que hay.</p>
        <h2>Contacto</h2><p>Para cualquier duda sobre tus datos: ${contacto}.</p>
        <p class="acts"><button class="btn alt" onclick="history.back()">Volver</button></p>
      </div></section>`;
    }
  };
})();
