/* Avanzado: frases y párrafos completos de tus temas, sin minijuegos, con exigencia creciente. */
MECA.registrar('curso', 'avanzado', {
  titulo: 'Avanzado',
  descripcion: 'Frases y párrafos completos de tus temas, con mayúsculas, tildes y puntuación. Cada nivel pide más precisión y más velocidad.',
  niveles: [
    { id: 'ava-1', titulo: 'Frases cortas', modo: 'frases', min: 30, max: 90, n: 5, ejercicios: 3, prec: 93, ppm: 15, ayuda: 'Cinco frases cortas seguidas.' },
    { id: 'ava-2', titulo: 'Frases largas', modo: 'frases', min: 90, max: 200, n: 4, ejercicios: 3, prec: 94, ppm: 20, ayuda: 'Frases largas con varias comas: mantén el ritmo.' },
    { id: 'ava-3', titulo: 'Párrafos cortos', modo: 'texto', longitud: 'corto', ejercicios: 3, prec: 95, ppm: 25, ayuda: 'Un párrafo completo de uno de tus temas.' },
    { id: 'ava-4', titulo: 'Párrafos medios', modo: 'texto', longitud: 'medio', ejercicios: 3, prec: 95, ppm: 30, ayuda: 'Párrafos más largos: la concentración también se entrena.' },
    { id: 'ava-5', titulo: 'Textos largos', modo: 'texto', longitud: 'largo', ejercicios: 3, prec: 96, ppm: 35, ayuda: 'Textos largos enteros. Esc pausa si lo necesitas.' },
    { id: 'ava-6', titulo: 'Símbolos y fórmulas', modo: 'tema', tema: 'simbolos-formulas', ejercicios: 3, prec: 94, ppm: 25, ayuda: 'Paréntesis, igualdades, porcentajes, potencias y signos de programación.' }
  ]
});
