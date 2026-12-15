/* T06 · Editor visual de cursos propios: orden, texto, precisión mínima, velocidad mínima y si se
   puede borrar, sin tocar JavaScript. Exporta e importa en JSON (como datos) conservando reglas y orden.
   Clave por perfil «cursosPropios»: [{ id, nombre, niveles: [{ texto, prec, ppm, retroceso }] }];
   el avance va en progreso.cursosPropios[id][n]. */
(function () {
  const U = MECA.util, A = MECA.alm, FORMATO = 'mi-mecanografia-curso';
  const lista = () => A.get('cursosPropios', []);
  const guardarLista = l => A.set('cursosPropios', l);
  const num = (v, a, b, d) => { v = Math.round(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  function validar(c) {
    if (!c || typeof c !== 'object' || !Array.isArray(c.niveles)) throw new Error('No es un curso válido');
    const niveles = c.niveles.map(n => ({ texto: U.limpiarTexto(String(n.texto || '')), prec: num(n.prec, 50, 100, 90), ppm: num(n.ppm, 0, 200, 0), retroceso: n.retroceso !== false })).filter(n => n.texto.length >= 2);
    if (!niveles.length) throw new Error('El curso no tiene niveles con texto');
    return { nombre: String(c.nombre || 'Curso sin nombre').slice(0, 60), niveles };
  }
  function crear(c) { const v = Object.assign({ id: 'cp' + U.uid() }, validar(c)); guardarLista(lista().concat(v)); return v.id; }
  function actualizar(id, c) { const l = lista(), i = l.findIndex(x => x.id === id); if (i < 0) return; l[i] = Object.assign({ id }, validar(c)); guardarLista(l); }
  const exportar = id => { const c = lista().find(x => x.id === id); return JSON.stringify({ formato: FORMATO, version: 1, nombre: c.nombre, niveles: c.niveles }, null, 2); };
  function importar(txt) { const j = JSON.parse(txt); if (j.formato && j.formato !== FORMATO) throw new Error('Formato desconocido'); return crear(j); }
  const avance = id => ((MECA.progreso.get().cursosPropios || {})[id] || {});

  function listaVista(main) {
    const l = lista();
    main.innerHTML = `<section class="band"><div class="wrap"><div class="vista-hd"><div><h1>Mis cursos</h1><p>Crea tu propio curso: niveles con su texto, precisión y velocidad mínimas, y si se puede borrar.</p></div></div>
      <div class="acts"><button class="btn" id="cNuevo">Nuevo curso</button><label class="btn alt" for="cImp">Importar curso (JSON)</label><input type="file" id="cImp" accept=".json" hidden></div>
      <div id="cErr"></div>
      ${l.map(c => { const a = avance(c.id), hechos = Object.values(a).filter(x => x.ok).length; return `<div class="libro"><h3>${U.esc(c.nombre)}</h3><p class="mute">${c.niveles.length} niveles · ${hechos} superados</p>
        <div class="acts"><a class="btn" href="#/cursos/jugar/${c.id}/0">Practicar</a><a class="btn alt" href="#/cursos/editar/${c.id}">Editar</a><button class="btn alt" data-exp="${c.id}">Exportar</button><button class="btn alt" data-borrar="${c.id}">Borrar</button></div></div>`; }).join('') || '<p class="mute">Aún no tienes cursos.</p>'}
    </div></section>`;
    U.$('#cNuevo', main).onclick = () => { const id = crear({ nombre: 'Mi curso', niveles: [{ texto: 'asdf jklñ', prec: 90, ppm: 0, retroceso: true }] }); location.hash = '#/cursos/editar/' + id; };
    U.$('#cImp', main).onchange = async e => { try { importar(await e.target.files[0].text()); listaVista(main); U.aviso('Curso importado'); } catch (x) { U.$('#cErr', main).innerHTML = `<p class="alerta">No se ha podido importar: ${U.esc(x.message)}</p>`; } };
    main.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => MECA.biblio.descargar('curso.json', exportar(b.dataset.exp)));
    main.querySelectorAll('[data-borrar]').forEach(b => U.confirmarDoble(b, () => { guardarLista(lista().filter(x => x.id !== b.dataset.borrar)); listaVista(main); }, '¿Seguro? Pulsa otra vez'));
  }
  function editor(main, id) {
    const c = lista().find(x => x.id === id); if (!c) { location.replace('#/cursos'); return; }
    let niv = c.niveles.map(n => Object.assign({}, n));
    const pintar = () => {
      main.innerHTML = `<section class="band"><div class="wrap"><p><a class="mute" href="#/cursos">← Mis cursos</a></p><h1>Editar curso</h1>
        <div class="f"><label for="cNom">Nombre</label><input id="cNom" maxlength="60" value="${U.esc(c.nombre)}"></div>
        <ol class="en-plan">${niv.map((n, i) => `<li class="libro" data-i="${i}"><b>Nivel ${i + 1}</b>
          <div class="f"><label for="cT${i}">Texto</label><textarea id="cT${i}" data-k="texto" rows="2">${U.esc(n.texto)}</textarea></div>
          <div class="controles"><label>Precisión mínima <input type="number" data-k="prec" min="50" max="100" value="${n.prec}"> %</label>
          <label>Velocidad mínima <input type="number" data-k="ppm" min="0" max="200" value="${n.ppm}"> ppm</label>
          <label class="sw"><input type="checkbox" data-k="retroceso"${n.retroceso ? ' checked' : ''}> Se puede borrar</label>
          <button class="btn alt peq" data-m="arriba" aria-label="Subir nivel ${i + 1}"${i ? '' : ' disabled'}>↑</button><button class="btn alt peq" data-m="abajo" aria-label="Bajar nivel ${i + 1}"${i < niv.length - 1 ? '' : ' disabled'}>↓</button><button class="btn alt peq" data-m="quitar" aria-label="Quitar nivel ${i + 1}"${niv.length > 1 ? '' : ' disabled'}>✕</button></div></li>`).join('')}</ol>
        <div class="acts"><button class="btn alt" id="cAdd">Añadir nivel</button><button class="btn" id="cGuardar">Guardar</button></div><div id="cErr"></div></div></section>`;
      main.querySelectorAll('[data-i]').forEach(li => {
        const i = +li.dataset.i;
        li.querySelectorAll('[data-k]').forEach(inp => inp.oninput = inp.onchange = () => { const k = inp.dataset.k; niv[i][k] = k === 'retroceso' ? inp.checked : k === 'texto' ? inp.value : +inp.value; });
        li.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
          const m = b.dataset.m, j = m === 'arriba' ? i - 1 : i + 1;
          if (m === 'quitar') niv.splice(i, 1); else [niv[i], niv[j]] = [niv[j], niv[i]];
          c.nombre = U.$('#cNom', main).value; pintar();
        });
      });
      U.$('#cAdd', main).onclick = () => { c.nombre = U.$('#cNom', main).value; niv.push({ texto: '', prec: 90, ppm: 0, retroceso: true }); pintar(); };
      U.$('#cGuardar', main).onclick = () => { try { actualizar(id, { nombre: U.$('#cNom', main).value, niveles: niv }); U.aviso('Curso guardado'); location.hash = '#/cursos'; } catch (x) { U.$('#cErr', main).innerHTML = `<p class="alerta">${U.esc(x.message)}</p>`; } };
    };
    pintar();
  }
  function jugar(main, id, n) {
    const c = lista().find(x => x.id === id), nv = c && c.niveles[n]; if (!nv) { location.replace('#/cursos'); return; }
    main.innerHTML = `<section class="band stage pegado"><div class="wrap"><p><a class="mute" href="#/cursos">← Mis cursos</a></p><h3>${U.esc(c.nombre)} · nivel ${n + 1} de ${c.niveles.length}</h3>
      <p class="mute">Para superarlo: ${nv.prec} % de precisión${nv.ppm ? ` y ${nv.ppm} ppm` : ''}${nv.retroceso ? '' : ' · sin poder borrar'}.</p><div id="cEsc"></div></div></section>`;
    const empezar = () => {
      const esc = MECA.vistaUtil.escenario(U.$('#cEsc', main), { modo: 'texto', texto: nv.texto, retroceso: nv.retroceso, onReiniciar: empezar,
        onFin: res => {
          MECA.estad.registrar({ seccion: 'leccion', modo: 'curso-propio', titulo: c.nombre + ' · nivel ' + (n + 1) }, res);
          const ok = res.completo && res.prec >= nv.prec && res.ppm >= nv.ppm;
          const p = MECA.progreso.get(); p.cursosPropios = p.cursosPropios || {}; const a = p.cursosPropios[id] = p.cursosPropios[id] || {};
          a[n] = { ok: ok || !!(a[n] && a[n].ok), prec: res.prec, ppm: res.ppm }; MECA.progreso.guardar(p);
          MECA.vistaUtil.mostrarResultado(esc, res, { nota: ok ? '¡Nivel superado!' : `Aún no: hace falta ${nv.prec} %${nv.ppm ? ' y ' + nv.ppm + ' ppm' : ''}.`, botones: `<button class="btn" data-a="otra">Otra vez</button>${ok && c.niveles[n + 1] ? `<a class="btn" href="#/cursos/jugar/${id}/${n + 1}">Siguiente nivel</a>` : ''}` });
          esc.res.querySelector('[data-a=otra]').onclick = empezar;
        } });
      esc.motor.foco();
    };
    empezar();
  }
  MECA.cursosPropios = { lista, validar, crear, actualizar, exportar, importar };
  MECA.vistas.cursos = { titulo: 'Mis cursos', render(main, p) { if (p[0] === 'editar') return editor(main, p[1]); if (p[0] === 'jugar') return jugar(main, p[1], +p[2] || 0); return listaVista(main); } };
})();
