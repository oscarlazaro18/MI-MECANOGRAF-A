/* Mi mecanografía · apartado social · Perfil › Social (#/social)
   Activar amigos (correo con código de 6 cifras, sin contraseña), alias, qué compartes
   con vista previa «así te ven tus amigos», código de amigo, participar en competiciones,
   descargar tus datos de la nube, salir y borrar la cuenta. */
(function () {
  const S = MECA.social, U = MECA.util, C = S.cfg;

  MECA.vistas.social = {
    titulo: 'Social',
    render(main) {
      let vivo = true;
      S.ui.marco(main, 'social', '⚙️ Social', 'Todo lo social es opcional. Si no lo usas, la web funciona igual y tus datos siguen solo en este navegador.', '<div class="so-ajustes"><p class="mute">Cargando…</p></div>');
      const zona = main.querySelector('.so-ajustes');

      async function pintar() {
        if (!vivo) return;
        const d = S.datos();
        /* Cuenta con correo: refrescar perfil de la nube (puede venir de otro navegador) */
        if (S.conCorreo() && C.amigos) {
          try { await S.amigos.perfil(); } catch (e) { if (!e.sinNube && e.codigo !== 'sin_sesion') console.warn(e); }
        }
        if (!vivo) return;
        const d2 = S.datos();
        const partes = [];
        partes.push(bloqueCuenta(d2));
        if (C.amigos) partes.push(S.conCorreo() ? (d2.amigosActivos ? bloqueAmigos(d2) : bloqueActivar(d2)) : bloqueCorreo());
        if (C.amigos && C.competir && d2.amigosActivos) partes.push(bloqueCompetir(d2));
        partes.push(bloqueDatos(d2));
        zona.innerHTML = partes.join('');
        conectar();
      }

      const bloqueCuenta = d => `<div class="panel"><h3>Tu cuenta en la nube</h3>
        ${S.sesion() ? `<p>${S.conCorreo() ? `Vinculada al correo <b>${U.esc(S.usuario().email)}</b>.` : 'Cuenta sin correo (solo para retos).'} Alias: <b>${U.esc(d.alias || '—')}</b>.</p>`
          : '<p class="mute">Este perfil no usa la nube todavía.</p>'}
        ${S.cola.pendientes() ? `<p>⏳ ${S.cola.pendientes()} envío(s) esperando a subir. <button class="btn alt peq" data-subir>Subir ahora</button></p>` : ''}
        ${S.sesion() ? '<p class="peq-txt"><button class="enlace" data-salir>Cerrar sesión en este navegador</button> (no borra nada)</p>' : ''}</div>`;

      const bloqueCorreo = () => `<div class="panel"><h3>Activar amigos</h3>
        <p>Para tener amigos y no perder tu perfil social al cambiar de navegador, vincula un correo. Te llegará un <b>código de 6 cifras</b> (sin contraseña).</p>
        <form id="sCorreo" class="so-fila"><input type="email" name="correo" required placeholder="tu@correo.com" autocomplete="email" aria-label="Correo"><button class="btn">Enviarme el código</button></form>
        <form id="sCodigo" class="so-fila" hidden><input name="codigo" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required placeholder="123456" aria-label="Código de 6 cifras" autocomplete="one-time-code"><button class="btn">Comprobar</button></form>
        <p class="so-error" hidden></p>
        <p class="mute peq-txt">Solo para mayores de ${C.edadMinima} años. El correo no lo ve nadie más. <a href="#/privacidad">Privacidad</a>.</p></div>`;

      const casillas = c => S.amigos.CASILLAS.map(([k, t]) => `<label class="so-check"><input type="checkbox" name="${k}"${c[k] ? ' checked' : ''}> ${t}</label>`).join('');

      const bloqueActivar = d => `<div class="panel"><h3>Elige tu alias y qué compartes</h3>
        <form id="sActivar">
          <label class="so-campo">Alias (lo verán tus amigos)<span class="so-fila"><input name="alias" maxlength="20" required value="${U.esc(d.alias || S.filtro.aliasAzar())}"><button type="button" class="btn alt peq" data-azar>🎲</button></span></label>
          <fieldset class="so-opciones col"><legend>Qué ven tus amigos (además de tu alias y tu pulpo)</legend>${casillas(d.comparte || {})}</fieldset>
          <label class="so-check"><input type="checkbox" name="edad" required> Tengo ${C.edadMinima} años o más</label>
          <p class="so-error" hidden></p>
          <div class="acts"><button class="btn">Activar amigos</button></div></form></div>`;

      const bloqueAmigos = d => `<div class="panel"><h3>Amigos</h3>
        <form id="sAlias" class="so-fila"><label class="so-campo">Alias<input name="alias" maxlength="20" required value="${U.esc(d.alias || '')}"></label><button class="btn alt">Guardar alias y pulpo</button></form>
        <p>Tu código de amigo: <b class="so-codigo">${U.esc(d.codigoAmigo || '')}</b> <button class="btn alt peq" data-copiar-codigo>Copiar</button> <button class="enlace" data-nuevo-codigo>Generar otro</button></p>
        <div class="so-rejilla"><form id="sComparte"><fieldset class="so-opciones col"><legend>Qué ven tus amigos</legend>${casillas(d.comparte || {})}</fieldset></form>
        <div><h4>Así te ven tus amigos</h4><div class="so-previa"></div></div></div></div>`;

      const bloqueCompetir = d => `<div class="panel"><h3>Competir</h3>
        <label class="so-check"><input type="checkbox" id="sCompite"${d.compite ? ' checked' : ''}> Participar en competiciones (liga semanal, duelos y marcadores de minijuegos con tus amigos)</label>
        ${C.marcadorGeneral ? `<label class="so-check"><input type="checkbox" id="sGeneral"${d.marcadorGeneral ? ' checked' : ''}${d.compite ? '' : ' disabled'}> Aparecer también en el marcador general de minijuegos (con tu alias)</label>` : ''}
        <p class="mute peq-txt">Si lo desactivas, desapareces de las ligas y marcadores de los demás. La liga premia sobre todo practicar y mejorar, no solo ir rápido.</p></div>`;

      const bloqueDatos = () => S.sesion() ? `<div class="panel"><h3>Tus datos en la nube</h3>
        <div class="acts">${S.conCorreo() ? '<button class="btn alt" data-descargar>Descargar mis datos de la nube</button>' : ''}<button class="btn alt peligro" data-borrar>Borrar mi cuenta y mis datos de la nube</button></div>
        <p class="mute peq-txt">Borrar elimina todo lo que hay en la nube (alias, resumen, amigos, retos y resultados). Lo guardado en este navegador no se toca.</p></div>` : '';

      function error(el, e) { const p = el.querySelector('.so-error') || el.parentElement.querySelector('.so-error'); if (p) { p.hidden = false; p.textContent = S.mensaje(e); } else U.aviso(S.mensaje(e)); }

      function conectar() {
        const $ = s => zona.querySelector(s);
        const subir = $('[data-subir]'); if (subir) subir.onclick = async () => { S.reintentarYa(); const n = await S.cola.procesar(); U.aviso(n ? `Subidos ${n} envíos.` : 'No se ha podido subir todavía.'); pintar(); };
        const salir = $('[data-salir]'); if (salir) U.confirmarDoble(salir, async () => { await S.salir(); pintar(); });

        /* correo → código */
        let correo = '', tipo = 'email';
        const fc = $('#sCorreo'), fk = $('#sCodigo');
        if (fc) fc.onsubmit = async e => {
          e.preventDefault(); const b = fc.querySelector('button'); b.disabled = true;
          try {
            if (!S.consentido()) { const a = await S.ui.consentir({ titulo: 'Activar amigos', texto: 'Para tener amigos se guarda en la nube tu <b>alias</b>, tu <b>pulpo</b>, tu <b>correo</b> (que no ve nadie) y solo las cifras que elijas compartir.' }); if (!a) { b.disabled = false; return; } }
            await S.asegurarSesion();
            correo = fc.correo.value; tipo = await S.pedirCodigo(correo);
            fc.hidden = true; fk.hidden = false; fk.codigo.focus(); U.aviso('Te hemos enviado un código. Mira tu correo (y la carpeta de spam).');
          } catch (er) { error(fc, er); b.disabled = false; }
        };
        if (fk) fk.onsubmit = async e => {
          e.preventDefault();
          try { await S.verificarCodigo(correo, fk.codigo.value, tipo); U.aviso('¡Correo vinculado!'); pintar(); }
          catch (er) { error(fk, er); }
        };
        /* activar */
        const fa = $('#sActivar');
        if (fa) {
          fa.querySelector('[data-azar]').onclick = () => { fa.alias.value = S.filtro.aliasAzar(); };
          fa.onsubmit = async e => {
            e.preventDefault();
            if (!S.filtro.aliasValido(fa.alias.value)) { error(fa, { codigo: 'alias_no_valido' }); return; }
            const c = {}; S.amigos.CASILLAS.forEach(([k]) => { c[k] = fa[k].checked; });
            try { await S.amigos.activar(fa.alias.value.trim(), c); U.aviso('¡Amigos activado! Ya tienes tu código.'); pintar(); }
            catch (er) { error(fa, er); }
          };
        }
        /* alias, código y casillas */
        const fal = $('#sAlias');
        if (fal) fal.onsubmit = async e => {
          e.preventDefault();
          if (!S.filtro.aliasValido(fal.alias.value)) { U.aviso(S.mensaje({ codigo: 'alias_no_valido' })); return; }
          S.cambiar(d => { d.alias = fal.alias.value.trim(); });
          try { await S.amigos.actualizarPulpo(); U.aviso('Guardado.'); } catch (er) { U.aviso(S.mensaje(er)); }
        };
        const cc = $('[data-copiar-codigo]'); if (cc) cc.onclick = () => S.ui.copiar(S.datos().codigoAmigo || '');
        const nc = $('[data-nuevo-codigo]'); if (nc) U.confirmarDoble(nc, async () => { try { await S.amigos.nuevoCodigo(); pintar(); } catch (er) { U.aviso(S.mensaje(er)); } }, '¿Seguro? El código anterior dejará de valer');
        const fco = $('#sComparte');
        if (fco) {
          const previa = () => { const c = {}; S.amigos.CASILLAS.forEach(([k]) => { c[k] = fco[k].checked; }); zona.querySelector('.so-previa').innerHTML = S.amigos.tarjeta(S.resumen.vistaPrevia(c)); return c; };
          previa();
          fco.onchange = async () => { const c = previa(); try { await S.amigos.guardarComparte(c); U.aviso('Guardado: tus amigos ya lo ven así.'); } catch (er) { U.aviso(S.mensaje(er)); } };
        }
        const sc = $('#sCompite'), sg = $('#sGeneral');
        const guardarCompetir = async () => {
          try { await S.rpc('ajustes_competir', { p_compite: sc.checked, p_general: sg ? sg.checked : false }); S.cambiar(d => { d.compite = sc.checked; d.marcadorGeneral = sg ? sg.checked && sc.checked : false; }); if (sg) sg.disabled = !sc.checked; U.aviso(sc.checked ? '¡Ya compites! Mira la Liga.' : 'Ya no apareces en ligas ni marcadores.'); S.resumen.subir(true); }
          catch (er) { U.aviso(S.mensaje(er)); sc.checked = !!S.datos().compite; }
        };
        if (sc) sc.onchange = guardarCompetir;
        if (sg) sg.onchange = guardarCompetir;
        const de = $('[data-descargar]'); if (de) de.onclick = () => S.amigos.descargar().catch(er => U.aviso(S.mensaje(er)));
        const bo = $('[data-borrar]');
        if (bo) U.confirmarDoble(bo, async () => {
          try {
            if (S.amigos) await S.amigos.borrarCuenta();
            else { try { await S.funcion('borrar-cuenta'); } catch (er) { if (er.sinNube) throw er; await S.rpc('borrar_mis_datos'); } S.cambiar(d => { d.sesion = null; d.retos = []; d.consentimiento = null; }); }
            U.aviso('Borrado. Tus datos de este navegador siguen aquí.'); pintar();
          } catch (er) { U.aviso(S.mensaje(er)); }
        }, '¿Seguro? Pulsa otra vez');
      }

      pintar();
      return () => { vivo = false; };
    }
  };
})();
