/* Cargador: inserta como <script> clásicos los archivos de datos de data/indice.js
   y después el código de la aplicación, en orden, y arranca la web. */
(function () {
  const CODIGO = [
    'js/almacen.js', 'js/conexion.js', 'js/aspecto.js', 'js/sonido.js', 'js/voz.js', 'js/teclado.js', 'js/manos.js', 'js/motor.js', 'js/validez.js', 'js/cuenta.js', 'js/analisis.js', 'js/repeticion.js', 'js/estadisticas.js', 'js/ritmo.js',
    'js/objetivos.js', 'js/uso.js', 'js/metas.js', 'js/ahorro.js', 'js/graficas.js', 'js/pulpo.js', 'js/mascota.js', 'js/avatar.js', 'js/retos.js', 'js/pase.js', 'js/generador.js',
    'js/vistas/bienvenida.js', 'js/vistas/prueba.js', 'js/vistas/hola.js', 'js/vistas/inicio.js', 'js/vistas/practica.js', 'js/vistas/libros.js', 'js/vistas/citas.js', 'js/biblioteca.js', 'js/vistas/examen.js', 'js/vistas/calentamiento.js',
    'js/vistas/fallos.js', 'js/unamano.js', 'js/demos.js', 'js/vistas/tildes.js', 'js/vistas/cursos.js', 'js/vistas/informe.js', 'js/vistas/entrenar.js', 'js/vistas/invitado.js', 'js/vistas/evolucion.js', 'js/vistas/estad-mas.js', 'js/consejo-aprender.js', 'js/guia.js', 'js/tutorial.js', 'js/ayuda-ppm.js', 'js/pulpo-arrastre.js', 'js/vistas/perfil.js',
    'js/vistas/juego-carriles.js', 'js/vistas/juego-escalada.js',
    'js/juegos/burbujas.js', 'js/juegos/memoria.js', 'js/juegos/eco.js', 'js/juegos/ritmo.js', 'js/juegos/pesca.js', 'js/juegos/sprint.js', 'js/juegos/cangrejos.js', 'js/juegos/rocas.js', 'js/vistas/juegos.js', 'js/vistas/iniciacion.js',
    'js/vistas/intermedio.js', 'js/vistas/avanzado.js', 'js/vistas/historias.js',
    'js/app.js'
  ];
  const lista = (window.MECA_INDICE || []).concat(CODIGO);
  let pendientes = lista.length;
  const fallos = [];
  lista.forEach(src => {
    const s = document.createElement('script');
    s.src = src; s.async = false; /* ejecuta en orden de inserción */
    s.onload = s.onerror = (e) => {
      if (e.type === 'error') { fallos.push(src); console.error('No se pudo cargar', src); }
      if (--pendientes === 0) {
        if (fallos.length) MECA.fallosCarga = fallos;
        if (MECA.arrancar) MECA.arrancar();
        else document.getElementById('app').innerHTML = '<div class="band"><div class="wrap"><p>No se ha podido cargar la web. Recarga la página.</p></div></div>';
      }
    };
    document.body.appendChild(s);
  });
})();
