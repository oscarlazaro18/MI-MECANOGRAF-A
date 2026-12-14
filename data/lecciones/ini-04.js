/* Lección 4 escrita a mano: A y Ñ, con repaso de lo aprendido. */
MECA.registrar('leccion', 'ini-04', {
  pantallas: [
    { tipo: 'intro', titulo: 'A y Ñ, con los meñiques', texto: ['Los meñiques cierran la fila central: el izquierdo en la A y el derecho en la Ñ, la letra más nuestra del teclado.', 'Con estas dos teclas ya tienes toda la fila central menos G y H. ¡Ya salen palabras de verdad!'], marcar: 'asdfjklñ' },
    { tipo: 'presenta', tecla: 'a', texto: 'La A se pulsa con el meñique izquierdo.' },
    { tipo: 'presenta', tecla: 'ñ', texto: 'La Ñ se pulsa con el meñique derecho, justo a la derecha de la L.' },
    { tipo: 'carriles', letras: 'añ', n: 14 },
    { tipo: 'practica', titulo: 'A y Ñ', texto: 'aaa ñññ aaa ñññ añ añ ña ña aña ñañ aañ ñña' },
    { tipo: 'escalada', nuevas: 'añ', conocidas: 'fjdksl', plataformas: 8 },
    { tipo: 'carriles', letras: 'asdfjklñ', n: 24 },
    { tipo: 'memoria', letras: 'asdfjklñ', n: 10 },
    { tipo: 'pesca', letras: 'asdfjklñ', n: 8, palabras: ['sala', 'falda', 'ala', 'la', 'las', 'salsa', 'sal', 'faja', 'da', 'dad', 'lada', 'fallas'] },
    { tipo: 'practica', titulo: 'Palabras con la fila central', texto: 'sala falda ala da las salsa sal lada ñaña asa alas jaja dada' },
    { tipo: 'repaso', titulo: 'Repaso de la fila central', texto: 'asdf jklñ fdsa ñlkj sala falda las alas da sal ñaña dada lada salsa' },
    { tipo: 'cierre' }
  ]
});
