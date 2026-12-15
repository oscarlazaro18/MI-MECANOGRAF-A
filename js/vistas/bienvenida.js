/* Primera visita (o nuevo perfil): nombre, gustos y punto de partida. */
(function () {
  const U = MECA.util, A = MECA.alm;

  MECA.gustosUI = {
    html(sel) {
      const D = MECA.datos, grupos = {};
      D.temas.forEach(t => (grupos[t.grupo] = grupos[t.grupo] || []).push(t));
      return `<div class="gustos">${Object.entries(grupos).map(([g, ts]) => `<fieldset><legend>${U.esc(g)}</legend><div class="chips">${ts.map(t => `<label class="gusto"><input type="checkbox" value="${t.id}"${sel.includes(t.id) ? ' checked' : ''}><span>${t.icono} ${U.esc(t.nombre)}</span></label>`).join('')}</div></fieldset>`).join('')}
        <div class="chips"><button type="button" class="btn alt peq" data-g="todos">Marcar todos</button><button type="button" class="btn alt peq" data-g="ninguno">Quitar todos</button></div></div>`;
    },
    enlazar(cont, alCambiar) {
      cont.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { cont.querySelectorAll('.gusto input').forEach(i => i.checked = b.dataset.g === 'todos'); alCambiar && alCambiar(); });
      if (alCambiar) cont.querySelectorAll('.gusto input').forEach(i => i.onchange = alCambiar);
    },
    leer(cont) { return [...cont.querySelectorAll('.gusto input:checked')].map(i => i.value); }
  };

  MECA.vistas.bienvenida = {
    titulo: 'Bienvenida',
    render(main, params) {
      const nuevo = params[0] === 'nuevo' || A.perfiles().lista.length > 0;
      main.innerHTML = `<section class="band"><div class="wrap bienvenida">
        <div class="saludo">${MECA.pulpo({ animo: 'animo' })}<div><h1>${nuevo ? 'Nuevo perfil' : '¡Hola! Soy Octavio'}</h1>
          <p class="mute">${nuevo ? 'Cada persona tiene su perfil con sus gustos y sus estadísticas, guardados solo en este navegador.' : 'Tengo ocho tentáculos y los uso todos para escribir. Antes de empezar, cuéntame un par de cosas para preparar tus textos. Todo se guarda solo en este navegador, sin cuentas.'}</p></div></div>
        <p class="acts"><a class="btn alt" id="bInvitado" href="#/invitado">⚡ Probar ya, sin crear perfil</a></p>
        <form id="fBien" novalidate>
          <div class="paso"><h2>1. ¿Cómo te llamas?</h2><div class="f"><label for="bNom">Tu nombre o apodo</label><input type="text" id="bNom" maxlength="30" autocomplete="off" required placeholder="Escribe tu nombre"></div></div>
          <div class="paso"><h2>2. ¿De qué te gusta leer?</h2><p class="mute">Elige uno o varios temas. Práctica, Examen e Historias usarán estos textos. Si no eliges ninguno, se mezclan todos. Puedes cambiarlo cuando quieras en Perfil.</p>${MECA.gustosUI.html([])}</div>
          <div class="paso"><h2>3. ¿Ya escribes con todos los dedos?</h2><div class="opciones-sabe">
            <label class="opcion"><input type="radio" name="sabe" value="si"><span><b>Sí, ya sé</b><br><span class="mute">Te llevo a Práctica y a los exámenes.</span></span></label>
            <label class="opcion"><input type="radio" name="sabe" value="algo"><span><b>Más o menos</b><br><span class="mute">Te sugiero Intermedio para afianzar.</span></span></label>
            <label class="opcion"><input type="radio" name="sabe" value="no"><span><b>No, empiezo de cero</b><br><span class="mute">Te llevo directo a Aprender: cada dedo en su tecla, paso a paso.</span></span></label>
          </div><p class="note">Es solo una sugerencia: todas las secciones quedan abiertas.</p></div>
          <p class="alerta mala" id="bErr" hidden></p>
          <div class="acts"><button class="btn" type="submit">Empezar</button>
          ${nuevo ? '<a class="btn alt" href="#/inicio">Cancelar</a>' : '<label class="btn alt" for="bImp">Ya tengo una copia: importar</label><input type="file" id="bImp" accept=".json,application/json" hidden>'}</div>
        </form></div></section>`;
      MECA.gustosUI.enlazar(main);
      const nom = U.$('#bNom', main); setTimeout(() => nom.focus(), 50);
      U.$('#fBien', main).onsubmit = e => {
        e.preventDefault();
        const nombre = nom.value.trim();
        if (!nombre) { const er = U.$('#bErr', main); er.hidden = false; er.textContent = 'Escribe un nombre para tu perfil.'; nom.focus(); return; }
        const sabe = (main.querySelector('input[name=sabe]:checked') || {}).value || null;
        A.crear(nombre, { gustos: MECA.gustosUI.leer(main), ajustes: { sabe } });
        MECA.aplicarAjustes();
        /* quien empieza de cero va directo a Aprender (sin pruebas de nivel); los demás, a las pruebas */
        if (sabe === 'no') { A.set('alta', { pruebas: 0, metas: false, saltado: true, principiante: true }); U.aviso('¡Bienvenido! Empezamos por lo básico: cada dedo en su tecla.'); location.hash = '#/iniciacion'; }
        else { A.set('alta', { pruebas: 0, metas: false }); location.hash = '#/prueba'; }
      };
      const imp = U.$('#bImp', main);
      if (imp) imp.onchange = async () => {
        try { const n = A.importar(A.leerImportacion(await imp.files[0].text()), 'nuevo'); U.aviso(`Importado${n > 1 ? 's ' + n + ' perfiles' : ''}. ¡Bienvenido de nuevo!`); MECA.aplicarAjustes(); location.hash = '#/inicio'; }
        catch (err) { const er = U.$('#bErr', main); er.hidden = false; er.textContent = err.message; }
      };
    }
  };
})();
