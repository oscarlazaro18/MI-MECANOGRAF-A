/* Biblioteca personal por lotes (decisión propia del proyecto). Importa TXT, CSV y JSON como datos
   (nunca como código), con vista previa, título, tema, recuento y detección de duplicados.
   Clave por perfil «biblioteca»: [{ id, titulo, tema, texto, lote }]. Los textos son privados y no pasan
   al catálogo común. TXT: textos separados por una línea en blanco. CSV: columnas titulo;tema;texto
   (coma o punto y coma, con comillas). JSON: lista de textos o de objetos {titulo, tema, texto}. */
(function () {
  const U = MECA.util, A = MECA.alm;
  const norm = t => U.limpiarTexto(String(t || '')).toLowerCase();
  const lista = () => A.get('biblioteca', []);
  function csv(txt) {
    const sep = (txt.split('\n')[0].match(/;/g) || []).length > (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    const filas = []; let f = [], c = '', q = false;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i];
      if (q) { if (ch === '"' && txt[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
      else if (ch === '"') q = true; else if (ch === sep) { f.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; f.push(c); filas.push(f); f = []; c = ''; } else c += ch;
    }
    if (c || f.length) { f.push(c); filas.push(f); }
    const cab = filas[0].map(x => x.trim().toLowerCase()), it = cab.indexOf('texto');
    if (it < 0) return filas.filter(r => r.join('').trim()).map(r => ({ texto: r[r.length - 1] }));
    return filas.slice(1).filter(r => (r[it] || '').trim()).map(r => ({ titulo: r[cab.indexOf('titulo')] || r[cab.indexOf('título')], tema: r[cab.indexOf('tema')], texto: r[it] }));
  }
  /* Convierte el contenido de un archivo en textos {titulo, tema, texto} */
  function parsear(nombre, contenido) {
    const ext = (nombre.split('.').pop() || '').toLowerCase();
    let l;
    if (ext === 'json') { const j = JSON.parse(contenido); l = (Array.isArray(j) ? j : j.textos || []).map(x => typeof x === 'string' ? { texto: x } : x); }
    else if (ext === 'csv') l = csv(contenido);
    else l = contenido.split(/\r?\n\s*\r?\n/).map(t => ({ texto: t }));
    const temas = new Set(MECA.datos.temas.map(t => t.id));
    return l.map(x => ({ titulo: String(x.titulo || '').trim(), tema: temas.has(x.tema) ? x.tema : 'propio', texto: U.limpiarTexto(String(x.texto || '')) }))
      .filter(x => x.texto.length >= 3).map(x => Object.assign(x, { titulo: x.titulo || x.texto.slice(0, 40) + (x.texto.length > 40 ? '…' : '') }));
  }
  /* Marca duplicados frente a lo guardado (biblioteca y Mis textos) y dentro del propio lote */
  function previsualizar(items) {
    const vistos = new Set(lista().map(x => norm(x.texto)).concat(A.get('mistextos', '').split(/\n\s*\n/).map(norm)));
    return items.map(x => { const k = norm(x.texto), dup = vistos.has(k); vistos.add(k); return Object.assign({}, x, { chars: x.texto.length, duplicado: dup }); });
  }
  function anadir(items) {
    const lote = 'l' + U.uid(), nuevos = previsualizar(items).filter(x => !x.duplicado).map(x => ({ id: 'b' + U.uid() + Math.random().toString(36).slice(2, 5), titulo: x.titulo, tema: x.tema, texto: x.texto, lote }));
    A.set('biblioteca', lista().concat(nuevos));
    MECA.biblio.ultimoLote = lote; return nuevos.length;
  }
  function deshacer() { const lote = MECA.biblio.ultimoLote; if (!lote) return 0; const antes = lista(); A.set('biblioteca', antes.filter(x => x.lote !== lote)); MECA.biblio.ultimoLote = null; return antes.length - lista().length; }
  const exportar = ids => JSON.stringify(lista().filter(x => !ids || ids.includes(x.id)).map(({ titulo, tema, texto }) => ({ titulo, tema, texto })), null, 2);
  function descargar(nombre, contenido, tipo = 'application/json') {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([contenido], { type: tipo })); a.download = nombre; document.body.append(a); a.click(); a.remove();
  }
  /* Panel en Mis textos */
  function panel(cont, abrir) {
    let previa = [];
    const pintar = () => {
      const l = lista();
      cont.innerHTML = `<h3>Biblioteca personal (${l.length})</h3>
        <div class="controles"><label class="btn alt peq" for="bFile">Importar TXT, CSV o JSON</label><input type="file" id="bFile" accept=".txt,.csv,.json" multiple hidden>
          <button class="btn alt peq" id="bExp"${l.length ? '' : ' disabled'}>Exportar selección</button><button class="btn alt peq" id="bUndo"${MECA.biblio.ultimoLote ? '' : ' hidden'}>Deshacer la última importación</button></div>
        <div id="bPrev"></div>
        <div class="lista-textos" style="grid-template-columns:1fr">${l.map(x => `<div class="ltexto"><label><input type="checkbox" data-sel="${x.id}" checked> <b>${U.esc(x.titulo)}</b></label><small>${U.esc(MECA.gen.nombreTema(x.tema))} · ${x.texto.length} caracteres</small> <button class="btn peq" data-abrir="${x.id}">Practicar</button></div>`).join('') || '<p class="mute">Aún no has importado textos.</p>'}</div>`;
      U.$('#bFile', cont).onchange = async e => {
        previa = []; let err = '';
        for (const f of e.target.files) { try { previa.push(...parsear(f.name, await f.text())); } catch (x) { err += `«${f.name}» no se ha podido leer (${x.message}). `; } }
        const p = previsualizar(previa);
        U.$('#bPrev', cont).innerHTML = `${err ? `<p class="alerta">${U.esc(err)}</p>` : ''}${p.length ? `<div class="tabla"><table><thead><tr><th>Título</th><th>Tema</th><th>Caracteres</th><th></th></tr></thead><tbody>${p.map(x => `<tr><td>${U.esc(x.titulo)}</td><td>${U.esc(MECA.gen.nombreTema(x.tema))}</td><td class="n">${x.chars}</td><td>${x.duplicado ? 'Ya lo tienes: no se añade' : 'Nuevo'}</td></tr>`).join('')}</tbody></table></div>
          <p><button class="btn" id="bAdd">Añadir ${p.filter(x => !x.duplicado).length} textos</button></p>` : err ? '' : '<p class="mute">No se ha encontrado ningún texto.</p>'}`;
        const b = U.$('#bAdd', cont); if (b) b.onclick = () => { const n = anadir(previa); U.aviso(`${n} textos añadidos`); pintar(); };
      };
      U.$('#bExp', cont).onclick = () => descargar('mis-textos.json', exportar([...cont.querySelectorAll('[data-sel]:checked')].map(i => i.dataset.sel)));
      U.$('#bUndo', cont).onclick = () => { U.aviso(`${deshacer()} textos quitados`); pintar(); };
      cont.querySelectorAll('[data-abrir]').forEach(b => b.onclick = () => { const x = lista().find(y => y.id === b.dataset.abrir); if (x) abrir(x); });
    };
    pintar();
  }
  MECA.biblio = { parsear, previsualizar, anadir, deshacer, exportar, descargar, panel, lista, ultimoLote: null };
})();
