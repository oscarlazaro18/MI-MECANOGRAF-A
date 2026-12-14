/* Lección 2 escrita a mano: D y K. */
MECA.registrar('leccion', 'ini-02', {
  pantallas: [
    { tipo: 'intro', titulo: 'D y K, con los dedos corazón', texto: ['Coloca los dedos en las teclas guía: índices en F y J.', 'Los dedos corazón descansan al lado: el izquierdo en la D y el derecho en la K. Hoy aprendes a usarlos sin mover el resto de la mano.'], marcar: 'dfjk' },
    { tipo: 'presenta', tecla: 'd', texto: 'La D se pulsa con el dedo corazón izquierdo.' },
    { tipo: 'presenta', tecla: 'k', texto: 'La K se pulsa con el dedo corazón derecho.' },
    { tipo: 'carriles', letras: 'dk', n: 16 },
    { tipo: 'practica', titulo: 'D y K', texto: 'ddd kkk ddd kkk dk dk kd kd dkd kdk ddk kkd dk kd' },
    { tipo: 'escalada', nuevas: 'dk', conocidas: 'fj', plataformas: 7 },
    { tipo: 'carriles', letras: 'dkfj', n: 20 },
    { tipo: 'memoria', letras: 'dkfj', n: 8 },
    { tipo: 'sprint', letras: 'dkfj', segundos: 30 },
    { tipo: 'practica', titulo: 'Mezcla con F y J', texto: 'fd jk df kj fdk jkd dfj kjf fdfd jkjk dkfj fjdk kd df jk' },
    { tipo: 'repaso', titulo: 'Repaso de la lección', texto: 'dfk jdk fkd kjd dfjk kjfd fdk djk kdf jfd dkjf fjkd' },
    { tipo: 'cierre' }
  ]
});
