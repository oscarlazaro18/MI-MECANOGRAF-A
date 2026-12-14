/* Lección 3 escrita a mano: S y L. */
MECA.registrar('leccion', 'ini-03', {
  pantallas: [
    { tipo: 'intro', titulo: 'S y L, con los anulares', texto: ['Los anulares son los dedos más perezosos: cuesta moverlos solos. Por eso hoy vamos despacio.', 'El anular izquierdo vive en la S y el derecho en la L. ¡Ya puedes escribir tus primeras palabras!'], marcar: 'sdfjkl' },
    { tipo: 'presenta', tecla: 's', texto: 'La S se pulsa con el anular izquierdo.' },
    { tipo: 'presenta', tecla: 'l', texto: 'La L se pulsa con el anular derecho.' },
    { tipo: 'carriles', letras: 'sl', n: 16 },
    { tipo: 'practica', titulo: 'S y L', texto: 'sss lll sss lll sl sl ls ls sls lsl ssl lls sl ls' },
    { tipo: 'escalada', nuevas: 'sl', conocidas: 'fjdk', plataformas: 7 },
    { tipo: 'carriles', letras: 'slfjdk', n: 20 },
    { tipo: 'eco', letras: 'slfjdk', n: 6 },
    { tipo: 'burbujas', letras: 'slfjdk', n: 16, velocidad: 0.8 },
    { tipo: 'practica', titulo: 'Primeras sílabas', texto: 'sd lk fs jl ds kl sf lj dsl kls fls jsl sdk lkd fsd jld' },
    { tipo: 'repaso', titulo: 'Repaso de la lección', texto: 'lfs dlk sjk fls kds jdl slkd fjsl dsfl kljs sfd ljk' },
    { tipo: 'cierre' }
  ]
});
