/* Aprender › Avanzado: frases y párrafos completos de tus temas (usa la vista de niveles de intermedio.js). */
(function () {
  MECA.vistas.avanzado = {
    titulo: 'Avanzado',
    render(main, p) { return MECA.vistaNiveles(main, 'avanzado', p, { seccion: 'avanzado', texto: MECA.textoAvanzado }); }
  };
})();
