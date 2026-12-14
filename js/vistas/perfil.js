/* Perfil y ajustes: nombre, gustos, ajustes de escritura, tema visual, datos y perfiles. */
(function () {
  const U = MECA.util, A = MECA.alm;
  MECA.vistas.perfil = {
    titulo: 'Perfil y ajustes',
    render(main, params = []) {
      const p = A.activo(), S = A.ajustes(), P = A.perfiles();
      const ACCS = A.COLORES;
      main.innerHTML = `<section class="band"><div class="wrap">
        <div class="vista-hd"><div><h1>Perfil y ajustes</h1><p>Todo se guarda solo en este navegador. Exporta tus datos de vez en cuando para no perderlos o para llevarlos a otro ordenador.</p></div></div>
        <div class="panel seccion-perfil"><h2>Tu perfil</h2><div class="form">
          <div class="f"><label for="sName">Nombre</label><input type="text" id="sName" maxlength="30" value="${U.esc(p.nombre)}"></div>
          <div class="f"><label>Color del perfil</label><div class="dots" id="pCol">${ACCS.map(c => `<button class="dot" data-c="${c}" style="--c:${c}" aria-label="Color ${c}" aria-pressed="${p.color === c}"></button>`).join('')}</div></div>
        </div></div>
        ${MECA.avatar ? '<div class="panel seccion-perfil" id="tuPulpo"><h2>Tu pulpo</h2><div id="armario"></div></div>' : ''}
        <div class="panel seccion-perfil"><h2>Tus temas</h2><p class="mute">Práctica, Examen, Historias y Avanzado eligen textos de estos temas. Sin ninguno marcado, se mezclan todos.</p><div id="pGus">${MECA.gustosUI.html(A.get('gustos', []))}</div></div>
        <div class="panel seccion-perfil"><h2>Escritura y aspecto</h2><div class="form">
          <div class="f"><label for="sTema">Tema visual</label><select id="sTema"><option value="auto">Automático (como el sistema)</option><option value="claro">Claro</option><option value="oscuro">Oscuro</option></select></div>
          <div class="f"><label for="sSize">Tamaño del texto: <span id="sSizeV">${S.size}</span> px</label><input type="range" id="sSize" min="18" max="44" step="1" value="${S.size}"></div>
          <div class="f"><label for="sCaret">Cursor</label><select id="sCaret"><option value="l">Línea</option><option value="b">Bloque</option><option value="u">Subrayado</option></select></div>
          <div class="f"><label>Color de acento</label><div class="dots" id="pAcc">${ACCS.map(c => `<button class="dot" data-c="${c}" style="--c:${c}" aria-label="Acento ${c}" aria-pressed="${S.acc === c}"></button>`).join('')}</div></div>
          <div class="f"><label for="sMin">Minutos de práctica al día (opcional)</label><input type="number" id="sMin" min="0" max="240" value="${S.minutosDia || ''}" placeholder="Sin objetivo diario"><p class="note">Si tienes una meta en Evolución, el plan calcula los minutos por ti.</p></div>
          <div class="f">
            <label class="sw"><input type="checkbox" id="sStop"${S.stop ? ' checked' : ''}> Parar en cada error (hay que corregir)</label>
            <label class="sw"><input type="checkbox" id="sBlind"${S.blind ? ' checked' : ''}> Modo ciego (no marca los errores)</label>
          </div>
          <div class="f">
            <label class="sw"><input type="checkbox" id="sSound"${S.sound ? ' checked' : ''}> Sonido de teclas</label>
            <label class="sw"><input type="checkbox" id="sKb"${S.kb ? ' checked' : ''}> Mostrar teclado en pantalla</label>
          </div>
          <div class="f">
            <label class="sw"><input type="checkbox" id="sManosKb"${S.manosKb ? ' checked' : ''}> Manos sobre el teclado (el dedo que toca se mueve a su tecla)</label>
            <label for="sManos">Estilo de las manos</label><select id="sManos"><option value="auto">Automático según el nombre</option><option value="fem">Finas con uñas pintadas</option><option value="neutras">Neutras</option></select>
          </div>
          <div class="f">
            <label class="sw"><input type="checkbox" id="sCaps"${S.caps ? ' checked' : ''}> Mayúsculas en palabras sueltas</label>
            <label class="sw"><input type="checkbox" id="sPunct"${S.punct ? ' checked' : ''}> Signos en palabras sueltas</label>
          </div>
        </div></div>
        <div class="panel seccion-perfil"><h2>Tus datos</h2>
          <p class="mute">La copia es un archivo .json con tu perfil, ajustes, historial, fallos, objetivo y progreso. Para pasarlo a otro navegador u ordenador, impórtalo allí.</p>
          <div class="acts" style="margin-top:8px">
            <button class="btn" id="dExp">Exportar mi perfil</button>
            ${P.lista.length > 1 ? '<button class="btn alt" id="dExpT">Exportar todos los perfiles</button>' : ''}
            <label class="btn alt" for="dImp">Importar copia…</label><input type="file" id="dImp" accept=".json,application/json,text/plain" hidden>
            <button class="btn peligro" id="dBorrar">Borrar mi historial</button>
          </div>
          <div id="dMsg"></div>
          ${A.get('migrado', false) ? '<p class="note">Este perfil incluye los datos de la versión anterior de la web.</p>' : ''}
        </div>
        <div class="panel seccion-perfil"><h2>Perfiles en este navegador</h2>
          <div class="perfiles-lista">${P.lista.map(x => `<div class="perfil-fila"><span class="avatar" style="--pc:${x.color}">${U.esc(x.nombre.charAt(0).toUpperCase())}</span><b>${U.esc(x.nombre)}${x.id === P.activo ? ' <span class="mute" style="font-weight:400">(activo)</span>' : ''}</b>
            ${x.id !== P.activo ? `<button class="btn alt peq" data-cambiar="${x.id}">Usar este</button>` : ''}<button class="btn peligro peq" data-borrar="${x.id}">Borrar perfil</button></div>`).join('')}</div>
          <div class="acts"><a class="btn alt" href="#/bienvenida/nuevo">＋ Nuevo perfil</a></div>
        </div>
      </div></section>`;
      const $ = s => U.$(s, main);
      const guardar = (k, v) => { const S = A.ajustes(); S[k] = v; A.guardarAjustes(S); MECA.aplicarAjustes(); MECA.refrescarCabecera(); };
      $('#sTema').value = S.tema; $('#sCaret').value = S.caret; $('#sManos').value = S.manos || 'auto';
      if (MECA.avatar) { MECA.avatar.armario($('#armario')); if (params[0] === 'pulpo') setTimeout(() => $('#tuPulpo').scrollIntoView({ block: 'start' }), 30); }
      $('#sManos').onchange = e => guardar('manos', e.target.value);
      $('#sManosKb').onchange = e => guardar('manosKb', e.target.checked);
      $('#sName').addEventListener('change', e => { const v = e.target.value.trim(); if (v) { A.renombrar(p.id, v); MECA.refrescarCabecera(); U.aviso('Nombre guardado'); } });
      main.querySelectorAll('#pCol .dot').forEach(b => b.onclick = () => { A.renombrar(p.id, null, b.dataset.c); main.querySelectorAll('#pCol .dot').forEach(d => d.setAttribute('aria-pressed', d === b)); MECA.refrescarCabecera(); });
      main.querySelectorAll('#pAcc .dot').forEach(b => b.onclick = () => { guardar('acc', b.dataset.c); main.querySelectorAll('#pAcc .dot').forEach(d => d.setAttribute('aria-pressed', d === b)); });
      MECA.gustosUI.enlazar($('#pGus'), () => { A.set('gustos', MECA.gustosUI.leer($('#pGus'))); U.aviso('Temas guardados'); });
      $('#sTema').onchange = e => guardar('tema', e.target.value);
      $('#sCaret').onchange = e => guardar('caret', e.target.value);
      $('#sSize').oninput = e => { $('#sSizeV').textContent = e.target.value; guardar('size', +e.target.value); };
      $('#sMin').onchange = e => guardar('minutosDia', Math.max(0, Math.min(240, +e.target.value || 0)));
      ['Stop', 'Blind', 'Sound', 'Kb', 'Caps', 'Punct'].forEach(k => $('#s' + k).onchange = e => guardar(k.toLowerCase(), e.target.checked));
      $('#dExp').onclick = () => { A.exportar(false); A.set('ultimaExportacion', Date.now()); U.aviso('Copia descargada'); };
      if ($('#dExpT')) $('#dExpT').onclick = () => { A.exportar(true); U.aviso('Copia de todos los perfiles descargada'); };
      $('#dImp').onchange = async e => {
        const f = e.target.files[0]; if (!f) return;
        const msg = $('#dMsg');
        let lista;
        try { lista = A.leerImportacion(await f.text()); } catch (err) { msg.innerHTML = `<p class="alerta mala">${U.esc(err.message)}</p>`; return; }
        const nombres = lista.map(x => x.info?.nombre || 'Sin nombre').join(', ');
        msg.innerHTML = `<div class="alerta"><p>El archivo contiene ${lista.length === 1 ? 'el perfil' : lista.length + ' perfiles'}: <b>${U.esc(nombres)}</b>. ¿Qué quieres hacer?</p><div class="chips"><button class="btn peq" id="iNuevo">Añadir como perfil nuevo</button>${lista.length === 1 ? '<button class="btn peligro peq" id="iRemp">Reemplazar mi perfil actual</button>' : ''}<button class="btn alt peq" id="iNo">Cancelar</button></div></div>`;
        $('#iNuevo').onclick = () => { A.importar(lista, 'nuevo'); MECA.aplicarAjustes(); U.aviso('Importado'); MECA.ir(); };
        if ($('#iRemp')) U.confirmarDoble($('#iRemp'), () => { A.importar(lista, 'reemplazar'); MECA.aplicarAjustes(); U.aviso('Perfil reemplazado'); MECA.ir(); });
        $('#iNo').onclick = () => { msg.innerHTML = ''; e.target.value = ''; };
      };
      U.confirmarDoble($('#dBorrar'), () => { A.borrarHistorial(); U.aviso('Historial borrado'); MECA.ir(); });
      main.querySelectorAll('[data-cambiar]').forEach(b => b.onclick = () => { A.cambiar(b.dataset.cambiar); MECA.aplicarAjustes(); MECA.ir(); });
      main.querySelectorAll('[data-borrar]').forEach(b => U.confirmarDoble(b, () => { A.borrar(b.dataset.borrar); MECA.aplicarAjustes(); if (!A.activo()) location.hash = '#/bienvenida'; else MECA.ir(); }, '¿Seguro? Se borra todo'));
    }
  };
})();
