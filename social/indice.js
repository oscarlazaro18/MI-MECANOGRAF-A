/* Mi mecanografía · apartado social · cargador
   Va en index.html justo DESPUÉS de data/indice.js (ver social/LEEME.md).
   Si el interruptor está apagado no hace nada: ni carga archivos ni toca la página.
   Si está encendido, añade los archivos sociales a la lista de carga de la web, que los
   ejecuta en orden antes que el código de la aplicación (scripts clásicos: funciona
   también abriendo index.html con doble clic). */
(function () {
  const C = window.MECA_SOCIAL;
  if (!C || !C.activado || !C.url || !C.clave || !window.MECA_INDICE) return;
  const F = ['social/js/nube.js', 'social/js/cola.js', 'social/js/filtro.js', 'social/js/ui.js', 'social/js/vistas/privacidad.js', 'social/js/vistas/normas.js', 'social/js/vistas/social.js'];
  if (C.retos) F.push('social/js/retos.js', 'social/js/vistas/retos.js');
  if (C.amigos) F.push('social/js/resumen.js', 'social/js/amigos.js', 'social/js/vistas/amigos.js');
  if (C.amigos && C.competir) F.push('social/js/semilla.js', 'social/js/registro.js', 'social/js/competir.js', 'social/js/vistas/liga.js', 'social/js/vistas/duelos.js', 'social/js/vistas/semana.js');
  if (C.amigos) F.push('social/js/moderacion.js');
  if (C.amigos && C.red) F.push('social/js/red.js', 'social/js/vistas/muro.js');
  if (C.amigos && C.carreras) F.push('social/js/carreras.js', 'social/js/vistas/carrera.js');
  F.push('social/js/enganche.js');
  window.MECA_INDICE.push(...F);
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'social/social.css';
  document.head.appendChild(css);
  /* Si se abre un enlace de reto o duelo sin perfil, se recuerda para llevarle allí después de crearlo */
  const h = location.hash;
  if (/^#\/(reto|duelos)\//.test(h)) try { sessionStorage.setItem('meca2.social.destino', h); } catch (e) { }
})();
