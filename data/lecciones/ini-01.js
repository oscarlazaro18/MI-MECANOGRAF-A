/* Lección 1 escrita a mano: postura, teclas guía, F y J. Mucho minijuego y poco ejercicio repetido. */
MECA.registrar('leccion', 'ini-01', {
  pantallas: [
    {
      tipo: 'intro', titulo: 'Antes de empezar: la postura',
      texto: [
        'Espalda recta, pies en el suelo y la pantalla a la altura de los ojos.',
        'Muñecas sueltas y dedos un poco curvados, como si sujetaran una pelota. ¡Y ahora, a jugar!'
      ],
      marcar: ''
    },
    {
      tipo: 'intro', titulo: 'Las teclas guía',
      texto: [
        'Tus dedos tienen una casa: la fila central. Los índices van en la F y en la J. Toca esas dos teclas: tienen una pequeña marca en relieve para encontrarlas sin mirar.',
        'Los demás dedos se colocan a su lado: A S D F con la mano izquierda y J K L Ñ con la derecha. Los pulgares descansan sobre la barra espaciadora.',
        'Después de pulsar cualquier tecla, el dedo vuelve siempre a su casa.'
      ],
      marcar: 'asdfjklñ'
    },
    { tipo: 'presenta', tecla: 'f', texto: 'La F se pulsa con el índice izquierdo. Es su casa: está justo debajo.' },
    { tipo: 'presenta', tecla: 'j', texto: 'La J se pulsa con el índice derecho. Nota la marquita en relieve.' },
    { tipo: 'presenta', tecla: ' ', texto: 'El espacio se pulsa con cualquier pulgar. Elige uno y úsalo siempre.' },
    { tipo: 'carriles', letras: 'fj', n: 12 },
    { tipo: 'burbujas', letras: 'fj', n: 14 },
    { tipo: 'practica', titulo: 'Primeros golpes', texto: 'fff jjj fj jf fjf jfj ffj jjf' },
    { tipo: 'cangrejos', letras: 'fj', n: 14 },
    { tipo: 'escalada', nuevas: 'fj', conocidas: '', plataformas: 5 },
    { tipo: 'eco', letras: 'fj', n: 5 },
    { tipo: 'practica', titulo: 'Con espacios', texto: 'f j ff jj fj jf fjf jfj jjf ffj' },
    { tipo: 'ritmo', letras: 'fj', n: 12, bpm: 46 },
    { tipo: 'sprint', letras: 'fj', segundos: 20 },
    { tipo: 'repaso', titulo: 'Repaso de la lección', texto: 'jf fj ffj jjf fjf jfj fj jf' },
    { tipo: 'cierre' }
  ]
});
