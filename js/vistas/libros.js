/* K09 · Libros por capítulos y párrafos (data/libros/), con índice, avance y punto de reanudación
   por perfil (clave «libros»: { id: { cap, par, hechos: {"c.p": 1} } }). Solo material propio,
   autorizado o de dominio público. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos;
  const leer = () => A.get('libros', {});
  const total = l => l.capitulos.reduce((a, c) => a + c.parrafos.length, 0);
  function siguiente(l, c, p) { if (p + 1 < l.capitulos[c].parrafos.length) return [c, p + 1]; if (c + 1 < l.capitulos.length) return [c + 1, 0]; return null; }
  function marcar(id, c, p) {
    const L = leer(), x = L[id] || (L[id] = { cap: 0, par: 0, hechos: {} });
    x.hechos[c + '.' + p] = 1; const s = siguiente(D.libros[id], c, p);
    if (s) { x.cap = s[0]; x.par = s[1]; } else x.fin = true;
    A.set('libros', L);
  }
  function vista(main, p, cabecera, enlazar) {
    const L = leer();
    if (p[0] && D.libros[p[0]]) return leerParrafo(main, D.libros[p[0]], +p[1] || 0, +p[2] || 0);
    main.innerHTML = `<section class="band oscuro"><div class="wrap">${cabecera('libros')}
      ${Object.values(D.libros).map(l => {
        const x = L[l.id] || { cap: 0, par: 0, hechos: {} }, n = Object.keys(x.hechos || {}).length, t = total(l);
        return `<div class="libro"><h3>${U.esc(l.titulo)}</h3><p class="mute">${U.esc(l.autor)} · ${U.esc(l.licencia)} · ${n} de ${t} párrafos (${Math.round(n / t * 100)} %)</p>
          <p><a class="btn" href="#/practica/libros/${l.id}/${x.cap}/${x.par}">${n ? `Seguir: capítulo ${x.cap + 1}, párrafo ${x.par + 1}` : 'Empezar el libro'}</a></p>
          <details><summary>Índice</summary><ol>${l.capitulos.map((c, ci) => `<li>${U.esc(c.titulo)} · ${c.parrafos.map((_, pi) => `<a href="#/practica/libros/${l.id}/${ci}/${pi}" aria-label="Párrafo ${pi + 1}${x.hechos && x.hechos[ci + '.' + pi] ? ', hecho' : ''}">${x.hechos && x.hechos[ci + '.' + pi] ? '✓' : pi + 1}</a>`).join(' ')}</li>`).join('')}</ol></details></div>`;
      }).join('') || '<p class="mute">No hay libros.</p>'}</div></section>`;
    enlazar(main);
  }
  function leerParrafo(main, l, c, p) {
    if (!l.capitulos[c] || !l.capitulos[c].parrafos[p]) { location.replace('#/practica/libros'); return; }
    main.innerHTML = `<section class="band stage pegado"><div class="wrap"><p><a href="#/practica/libros" class="mute">← Libros</a></p><div id="lSes"></div></div></section>`;
    const s = siguiente(l, c, p);
    return MECA.sesionTexto(U.$('#lSes', main), {
      texto: l.capitulos[c].parrafos[p], titulo: l.titulo, sub: `${U.esc(l.capitulos[c].titulo)} · párrafo ${p + 1} de ${l.capitulos[c].parrafos.length}`,
      meta: { seccion: 'practica', modo: 'libro', textoId: `libro:${l.id}:${c}:${p}`, titulo: l.titulo },
      alTerminar: res => { if (res.completo) marcar(l.id, c, p); },
      notaFin: s ? '' : '¡Has terminado el libro!',
      volver: '#/practica/libros', siguiente: s ? () => { location.hash = `#/practica/libros/${l.id}/${s[0]}/${s[1]}`; } : null
    });
  }
  MECA.libros = { vista, marcar, leer };
})();
