/* Perfil y ajustes: nombre, gustos, ajustes de escritura, tema visual, datos y perfiles. */
(function () {
  const U = MECA.util, A = MECA.alm;
  MECA.vistas.perfil = {
    titulo: 'Perfil y ajustes',
    render(main, params = []) {
      const p = A.activo(), S = A.ajustes(), P = A.perfiles();
      const ACCS = A.COLORES;
      main.innerHTML = `<section class="band"><div class="wrap">
        <div class="vista-hd"><div><h1>Perfil y ajustes</h1><p>Todo se guarda solo en este navegador. Exporta tus datos de vez en cuando para no perderlos o para llevarlos a otro ordenador.</p></div>${MECA.tutorial ? '<button type="button" class="btn alt peq" id="verTut">🐙 Ver el mini tutorial</button>' : ''}</div>
        <div class="panel seccion-perfil"><h2>Tu perfil</h2><div class="form">
          <div class="f"><label for="sName">Nombre</label><input type="text" id="sName" maxlength="30" value="${U.esc(p.nombre)}"></div>
          <div class="f"><label>Color del perfil</label><div class="dots" id="pCol">${ACCS.map(c => `<button class="dot" data-c="${c}" style="--c:${c}" aria-label="Color ${c}" aria-pressed="${p.color === c}"></button>`).join('')}</div></div>
        </div></div>
        ${MECA.avatar ? '<div class="panel seccion-perfil" id="tuPulpo"><h2>Tu pulpo</h2><div id="armario"></div></div>' : ''}
        <div class="panel seccion-perfil"><h2>Tus temas</h2><p class="mute">Práctica, Examen, Historias y Avanzado eligen textos de estos temas. Sin ninguno marcado, se mezclan todos.</p><div id="pGus">${MECA.gustosUI.html(A.get('gustos', []))}</div></div>
        ${MECA.aspecto ? '<div class="panel seccion-perfil" id="aspecto"><h2>Aspecto del texto al escribir</h2><p class="mute">Elige cómo se ven las letras que aciertas, las que fallas, la letra actual y las que faltan. La vista previa cambia al momento.</p><div id="pAsp"></div></div>' : ''}
        <div class="panel seccion-perfil"><h2>Objetivo diario</h2><p class="mute">Lo verás en Inicio y arriba, junto a tu racha: lo que llevas hoy frente a tu objetivo.</p><div id="sDia"></div></div>
        <div class="panel seccion-perfil" id="sonido"><h2>Sonido</h2><p class="mute">Apagado de serie. Los sonidos se crean en el propio navegador, son cortos y suaves, y nunca sustituyen a lo que ves en pantalla.</p>
          <label class="sw snd-main"><input type="checkbox" id="sSound"${S.sound ? ' checked' : ''}> Activar sonidos</label>
          <fieldset class="snd-det" id="sndDet"${S.sound ? '' : ' disabled'}><legend class="sr">Opciones de sonido</legend><div class="form">
            <div class="f"><label for="sVol">Volumen: <output id="sVolN" for="sVol">${S.sVol}</output> %</label><input type="range" id="sVol" min="0" max="100" step="5" value="${S.sVol}" aria-valuetext="${S.sVol} por ciento">
              <label for="sTipo">Sonido de las teclas</label><select id="sTipo"><option value="suave">Clic suave</option><option value="maquina">Máquina de escribir</option><option value="gota">Gota de agua</option></select></div>
            <div class="f snd-grupos">
              <div class="snd-g"><label class="sw"><input type="checkbox" id="sTeclas"${S.sTeclas !== false ? ' checked' : ''}> Al teclear (clic al acertar)</label><button class="btn alt peq" data-probar="teclas" aria-label="Probar sonido al teclear">▶ Probar</button></div>
              <div class="snd-g"><label class="sw"><input type="checkbox" id="sError"${S.sError !== false ? ' checked' : ''}> Aviso al fallar (además se ve en rojo)</label></div>
              <div class="snd-g"><label class="sw"><input type="checkbox" id="sFin"${S.sFin !== false ? ' checked' : ''}> Aviso de fin de tiempo (además el recuadro parpadea)</label></div>
              <div class="snd-g"><label class="sw"><input type="checkbox" id="sJuegos"${S.sJuegos !== false ? ' checked' : ''}> Minijuegos y logros</label><button class="btn alt peq" data-probar="juegos" aria-label="Probar sonidos de minijuegos">▶ Probar</button></div>
              <div class="snd-g"><label class="sw"><input type="checkbox" id="sPulpo"${S.sPulpo !== false ? ' checked' : ''}> Voz de Octavio (mimos, reacciones, subir de nivel)</label><button class="btn alt peq" data-probar="pulpo" aria-label="Probar la voz de Octavio">▶ Probar</button></div>
            </div>
          </div></fieldset>
        </div>
        <div class="panel seccion-perfil"><h2>Más ajustes de escritura</h2><div class="form">
          <div class="f"><label for="sTema">Tema visual</label><select id="sTema"><option value="auto">Automático (como el sistema)</option><option value="claro">Claro</option><option value="oscuro">Oscuro</option></select></div>
          <div class="f"><label>Color de acento</label><div class="dots" id="pAcc">${ACCS.map(c => `<button class="dot" data-c="${c}" style="--c:${c}" aria-label="Acento ${c}" aria-pressed="${S.acc === c}"></button>`).join('')}</div></div>
          <div class="f">
            <label for="sFallo">Al equivocarte</label><select id="sFallo"><option value="segundo">Frenar al segundo fallo (recomendado)</option><option value="parar">Parar en cada error hasta acertar</option><option value="seguir">Seguir siempre, sin frenar</option></select>
            <p class="mute" style="font-size:13px;margin:4px 0 8px">Recomendado: el primer error se marca en rojo y sigues; si vuelves a fallar justo después, no avanza hasta que pulses la letra correcta. Así, si te comes un espacio, no se estropea toda la palabra.</p>
            <label for="sAtajo">Atajo para reiniciar un ejercicio</label><select id="sAtajo"><option value="ctrl-enter">Ctrl + Intro (recomendado)</option><option value="esc">Esc</option><option value="no">Ninguno (solo el botón ↻ Reiniciar)</option></select>
            <p class="mute" style="font-size:13px;margin:4px 0 8px">Tab y Mayús + Tab sirven para moverte por la página sin perder lo escrito. En los ejercicios con texto, Esc pausa salvo que lo elijas para reiniciar.</p>
            <label for="sRitmo">Cursor de ritmo (una marca azul que avanza a tu ritmo objetivo)</label><select id="sRitmo"><option value="no">Sin cursor de ritmo</option><option value="meta">A mi velocidad objetivo</option><option value="media">A mi media (últimas 10 sesiones)</option><option value="anterior">A mi sesión anterior</option></select>
            <label for="sDesp">Cómo avanza el texto</label><select id="sDesp"><option value="lineas">Por líneas (estático)</option><option value="continuo">Una sola línea que se desliza</option></select>
            <label class="sw"><input type="checkbox" id="sProx"${S.proximas ? ' checked' : ''}> Resaltar las dos palabras siguientes</label>
            <label class="sw"><input type="checkbox" id="sVoz"${S.voz ? ' checked' : ''}> Leer en voz alta cada palabra (solo con una voz española instalada en el dispositivo)</label>
            <label class="sw"><input type="checkbox" id="sMayus"${S.mayusOpuesta ? ' checked' : ''}> Exigir la Mayús de la mano contraria (A con la Mayús derecha; solo con teclado físico que las distinga)</label>
            <label class="sw"><input type="checkbox" id="sRep"${S.repeticion !== false ? ' checked' : ''}> Guardar la repetición de la última sesión (solo mientras la página está abierta)</label>
            <label class="sw"><input type="checkbox" id="sBlind"${S.blind ? ' checked' : ''}> Modo ciego (no marca los errores)</label>
          </div>
          <div class="f">
            <label class="sw"><input type="checkbox" id="sKb"${S.kb ? ' checked' : ''}> Mostrar teclado en pantalla</label>
          </div>
          <div class="f">
            <label class="sw"><input type="checkbox" id="sManosKb"${S.manosKb ? ' checked' : ''}> Manos sobre el teclado (el dedo que toca se mueve a su tecla)</label>
            <label for="sManos">Estilo de las manos</label><select id="sManos"><option value="auto">Automático según el nombre</option><option value="fem">Finas con uñas pintadas</option><option value="neutras">Neutras</option></select>
          </div>
          <div class="f">
            <label class="sw"><input type="checkbox" id="sVida"${S.mascotaVida !== false ? ' checked' : ''}> Pulpo con vida (se alegra, se entristece, se ensucia si no vienes…)</label>
            <label class="sw"><input type="checkbox" id="sBarras"${S.pulpoBarras ? ' checked' : ''}> Barritas de energía, limpieza y alegría bajo el pulpo</label>
            <label class="sw"><input type="checkbox" id="sGuia"${S.guia !== false ? ' checked' : ''}> Consejos de Octavio en Inicio (qué hacer para mejorar)</label>
          </div>
          <div class="f">
            <label class="sw"><input type="checkbox" id="sCaps"${S.caps ? ' checked' : ''}> Mayúsculas en palabras sueltas</label>
            <label class="sw"><input type="checkbox" id="sPunct"${S.punct ? ' checked' : ''}> Signos en palabras sueltas</label>
          </div>
        </div></div>
        ${MECA.conexion ? MECA.conexion.panelHtml() : ''}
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
      $('#sTema').value = S.tema; $('#sFallo').value = S.modoFallo;
      $('#sAtajo').value = S.atajoReinicio || 'ctrl-enter';
      $('#sRitmo').value = S.ritmoCursor || 'no';
      $('#sRitmo').onchange = e => { const S = A.ajustes(); S.ritmoCursor = e.target.value; A.guardarAjustes(S); U.aviso('Guardado'); };
      $('#sDesp').value = S.desplaza || 'lineas';
      $('#sDesp').onchange = e => { const S = A.ajustes(); S.desplaza = e.target.value; A.guardarAjustes(S); U.aviso('Guardado'); };
      $('#sProx').onchange = e => { const S = A.ajustes(); S.proximas = e.target.checked; A.guardarAjustes(S); U.aviso('Guardado'); };
      $('#sVoz').onchange = e => { const S = A.ajustes(); S.voz = e.target.checked; A.guardarAjustes(S); U.aviso(S.voz && MECA.voz && !MECA.voz.disponible() ? 'Guardado, pero no hay voz española en este dispositivo' : 'Guardado'); };
      $('#sMayus').onchange = e => { const S = A.ajustes(); S.mayusOpuesta = e.target.checked; A.guardarAjustes(S); U.aviso('Guardado'); };
      $('#sRep').onchange = e => { const S = A.ajustes(); S.repeticion = e.target.checked; A.guardarAjustes(S); U.aviso('Guardado'); };
      $('#sAtajo').onchange = e => { const S = A.ajustes(); S.atajoReinicio = e.target.value; A.guardarAjustes(S); U.aviso('Guardado'); };
      $('#sFallo').onchange = e => { const S = A.ajustes(); S.modoFallo = e.target.value; S.stop = e.target.value === 'parar'; A.guardarAjustes(S); U.aviso('Guardado'); }; $('#sManos').value = S.manos || 'auto';
      /* mini tutorial (js/tutorial.js): botón para volver a verlo; #/perfil/tutorial lo abre directamente */
      if (MECA.tutorial) { $('#verTut').onclick = () => MECA.tutorial.abrir(); if (params[0] === 'tutorial') setTimeout(MECA.tutorial.abrir, 60); }
      if (MECA.conexion) MECA.conexion.enlazarPanel(main);
      if (MECA.avatar) { MECA.avatar.armario($('#armario')); if (params[0] === 'pulpo') setTimeout(() => $('#tuPulpo').scrollIntoView({ block: 'start' }), 30); }
      $('#sVida').onchange = e => guardar('mascotaVida', e.target.checked);
      $('#sBarras').onchange = e => guardar('pulpoBarras', e.target.checked);
      $('#sGuia').onchange = e => guardar('guia', e.target.checked);
      $('#sManos').onchange = e => guardar('manos', e.target.value);
      $('#sManosKb').onchange = e => guardar('manosKb', e.target.checked);
      $('#sName').addEventListener('change', e => { const v = e.target.value.trim(); if (v) { A.renombrar(p.id, v); MECA.refrescarCabecera(); U.aviso('Nombre guardado'); } });
      main.querySelectorAll('#pCol .dot').forEach(b => b.onclick = () => { A.renombrar(p.id, null, b.dataset.c); main.querySelectorAll('#pCol .dot').forEach(d => d.setAttribute('aria-pressed', d === b)); MECA.refrescarCabecera(); });
      main.querySelectorAll('#pAcc .dot').forEach(b => b.onclick = () => { guardar('acc', b.dataset.c); main.querySelectorAll('#pAcc .dot').forEach(d => d.setAttribute('aria-pressed', d === b)); });
      MECA.gustosUI.enlazar($('#pGus'), () => { A.set('gustos', MECA.gustosUI.leer($('#pGus'))); U.aviso('Temas guardados'); });
      $('#sTema').onchange = e => guardar('tema', e.target.value);
      if (MECA.aspecto) MECA.aspecto.panel($('#pAsp'));
      if (MECA.metas) MECA.metas.selectorDiario($('#sDia'));
      /* Sonido (js/sonido.js) */
      $('#sTipo').value = S.sTipo || 'suave';
      $('#sSound').onchange = e => { guardar('sound', e.target.checked); $('#sndDet').disabled = !e.target.checked; if (e.target.checked) MECA.sonido.probar('pulpo'); };
      $('#sVol').oninput = e => { $('#sVolN').textContent = e.target.value; e.target.setAttribute('aria-valuetext', e.target.value + ' por ciento'); };
      $('#sVol').onchange = e => { guardar('sVol', +e.target.value); MECA.sonido.probar('teclas'); };
      $('#sTipo').onchange = e => { guardar('sTipo', e.target.value); MECA.sonido.probar('teclas'); };
      ['Teclas', 'Error', 'Fin', 'Juegos', 'Pulpo'].forEach(k => $('#s' + k).onchange = e => guardar('s' + k, e.target.checked));
      main.querySelectorAll('[data-probar]').forEach(b => b.onclick = () => MECA.sonido.probar(b.dataset.probar));
      if (params[0] === 'sonido') setTimeout(() => $('#sonido').scrollIntoView({ block: 'start' }), 30);
      if (params[0] === 'aspecto') setTimeout(() => $('#aspecto').scrollIntoView({ block: 'start' }), 30);
      ['Blind', 'Kb', 'Caps', 'Punct'].forEach(k => $('#s' + k).onchange = e => guardar(k.toLowerCase(), e.target.checked));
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
