/* Lección 2 escrita a mano: D y K. */
MECA.registrar('leccion', 'ini-02', {
  pantallas: [
    { tipo: 'intro', titulo: 'D y K, con los dedos corazón', texto: ['Coloca los dedos en las teclas guía: índices en F y J.', 'Los dedos corazón descansan al lado: el izquierdo en la D y el derecho en la K. Hoy aprendes a usarlos sin mover el resto de la mano.'], marcar: 'dfjk' },
    { tipo: 'presenta', tecla: 'd', texto: 'La D se pulsa con el dedo corazón izquierdo.' },
    { tipo: 'presenta', tecla: 'k', texto: 'La K se pulsa con el dedo corazón derecho.' },
    { tipo: 'carriles', letras: 'dk', n: 12 },
    { tipo: 'burbujas', letras: 'dkfj', n: 16 },
    { tipo: 'practica', titulo: 'D y K', texto: 'ddd kkk dk kd dkd kdk ddk kkd' },
    { tipo: 'cangrejos', letras: 'dkfj', n: 16 },
    { tipo: 'escalada', nuevas: 'dk', conocidas: 'fj', plataformas: 6 },
    { tipo: 'memoria', letras: 'dkfj', n: 8 },
    { tipo: 'practica', titulo: 'Mezcla con F y J', texto: 'fd jk df kj fdk jkd dfj kjf dkfj' },
    { tipo: 'sprint', letras: 'dkfj', segundos: 30 },
    { tipo: 'repaso', titulo: 'Repaso de la lección', texto: 'dfk jdk fkd kjd dfjk kjfd fdk djk' },
    { tipo: 'cierre' }
  ]
});
