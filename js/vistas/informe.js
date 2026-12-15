/* R01 · Informe de aprovechamiento imprimible o en PDF (con la función de imprimir del navegador).
   Solo para pruebas válidas para la marca principal (1 minuto real y ≥90 %). Práctica privada, sin acreditación. */
(function () {
  const U = MECA.util, A = MECA.alm, V = () => MECA.validez;
  const FALLO = { segundo: 'frena al segundo fallo', parar: 'para en cada error', seguir: 'sigue siempre' };
  function html(s, nombre) {
    const filas = [['Nombre', U.esc(nombre)], ['Fecha', `${U.fechaLarga(s.dia)} ${s.t ? U.hora(s.t) : ''}`], ['Duración', `${U.num(s.sReal != null ? s.sReal : s.s, 1)} s`],
      ['Idioma del texto', s.idioma === 'en' ? 'Inglés' : 'Español'], ['Velocidad', `${s.ppm} palabras/min (${s.cpm != null ? s.cpm : s.ppm * 5} caracteres/min)`],
      ['Precisión', `${U.num(s.prec, 1)} %`], ['Errores', String(s.err)], ['Modalidad', U.esc(s.titulo || s.seccion)],
      ['Reglas', `${s.borrado === 'no' ? 'sin retroceso' : 'con retroceso'}, ${FALLO[s.fallo] || s.fallo || '–'}, teclado español (ISO)`]];
    return `<div class="informe libro"><h2>Informe de práctica de mecanografía</h2><table><tbody>${filas.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>
      <p class="mute">Palabras/min = caracteres correctos ÷ 5 ÷ minutos. Práctica privada hecha en Mi Mecanografía; no es una acreditación oficial.</p></div>`;
  }
  MECA.informe = { html, vale: s => V().vale(s, 'marca') };
  MECA.vistas.informe = {
    titulo: 'Informe',
    render(main, p) {
      const ses = A.sesiones(), s = p[0] ? ses.find(x => x.id === p[0]) : null;
      if (!p[0]) {
        const val = ses.filter(x => V().vale(x, 'marca')).slice(-15).reverse();
        main.innerHTML = `<section class="band"><div class="wrap"><h1>Informes</h1><p class="mute">Elige una prueba de 1 minuto o más con al menos un 90 % de precisión.</p>
          ${val.map(x => `<p><a class="btn alt" href="#/informe/${x.id}">${U.fechaCorta(x.t)} · ${U.esc(x.titulo || x.seccion)} · ${x.ppm} ppm · ${U.num(x.prec, 1)} %</a></p>`).join('') || '<p>Aún no tienes pruebas válidas.</p>'}</div></section>`;
        return;
      }
      if (!s || !V().vale(s, 'marca')) {
        main.innerHTML = `<section class="band"><div class="wrap"><h1>Informe no disponible</h1><p id="iNo">${U.esc(s ? V().motivo(s, 'marca') : 'No se encuentra la prueba.')} Solo se hacen informes de pruebas válidas.</p><a class="btn" href="#/informe">Ver pruebas válidas</a></div></section>`;
        return;
      }
      main.innerHTML = `<section class="band"><div class="wrap"><div class="no-imprimir controles"><label for="iNom">Nombre en el informe</label><input id="iNom" maxlength="40" value="${U.esc(A.activo().nombre)}"><button class="btn" id="iPrint">Imprimir o guardar en PDF</button></div><div id="iDoc">${html(s, A.activo().nombre)}</div></div></section>`;
      U.$('#iNom', main).oninput = e => { U.$('#iDoc', main).innerHTML = html(s, e.target.value); };
      U.$('#iPrint', main).onclick = () => window.print();
    }
  };
})();
