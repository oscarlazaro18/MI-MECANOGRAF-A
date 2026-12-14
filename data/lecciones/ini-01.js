/* Lección 1 escrita a mano: postura, teclas guía, F y J. */
MECA.registrar('leccion', 'ini-01', {
  pantallas: [
    {
      tipo: 'intro', titulo: 'Antes de empezar: la postura',
      texto: [
        'Siéntate con la espalda recta y los pies apoyados en el suelo.',
        'Pon la pantalla a la altura de los ojos y deja los codos cerca del cuerpo, doblados en ángulo recto.',
        'Las muñecas van sueltas, sin aplastarlas contra la mesa. Los dedos, un poco curvados, como si sujetaran una pelota.'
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
    { tipo: 'carriles', letras: 'fj', n: 16 },
    { tipo: 'burbujas', letras: 'fj', n: 12, velocidad: 0.7 },
    { tipo: 'practica', titulo: 'Primeros golpes', texto: 'fff jjj fff jjj ff jj fj fj jf jf fjf jfj ffj jjf fj jf' },
    { tipo: 'escalada', nuevas: 'fj', conocidas: '', plataformas: 6 },
    { tipo: 'practica', titulo: 'Con espacios', texto: 'f j f j ff jj fj jf fjj jff fjf jfj jjf ffj fj fj jf jf fff jjj' },
    { tipo: 'ritmo', letras: 'fj', n: 12, bpm: 44 },
    { tipo: 'repaso', titulo: 'Repaso de la lección', texto: 'jf fj ffj jjf fjf jfj fj jf fff jjj fjjf jffj fj jf' },
    { tipo: 'cierre' }
  ]
});
