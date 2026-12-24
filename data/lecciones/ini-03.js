/* Lección 3 escrita a mano: S y L. */
MECA.registrar('leccion', 'ini-03', {
  pantallas: [
    { tipo: 'intro', titulo: 'S y L, con los anulares', texto: ['Los anulares son los dedos más perezosos: cuesta moverlos solos. Por eso hoy vamos despacio.', 'El anular izquierdo vive en la S y el derecho en la L. ¡Ya puedes escribir tus primeras palabras!'], marcar: 'sdfjkl' },
    { tipo: 'presenta', tecla: 's', texto: 'La S se pulsa con el anular izquierdo.' },
    { tipo: 'presenta', tecla: 'l', texto: 'La L se pulsa con el anular derecho.' },
    { tipo: 'carriles', letras: 'sl', n: 12 },
    { tipo: 'practica', titulo: 'S y L', texto: 'sss lll sl ls sls lsl ssl lls' },
    { tipo: 'escalada', nuevas: 'sl', conocidas: 'fjdk', plataformas: 6 },
    { tipo: 'memoria', letras: 'slfjdk', n: 8 },
    { tipo: 'burbujas', letras: 'slfjdk', n: 12 },
    { tipo: 'repaso', titulo: 'Repaso de la lección', texto: 'lfs dlk sjk fls kds jdl slkd fjsl' },
    { tipo: 'cierre' }
  ]
});
