/* Intermedio: palabras por filas, de la fila central hacia fuera.
   Cada nivel se supera con «ejercicios» aprobados con al menos «prec» % de precisión (y «ppm» si se indica). */
MECA.registrar('curso', 'intermedio', {
  titulo: 'Intermedio',
  descripcion: 'Palabras de verdad, empezando solo con la fila central y abriendo hacia fuera. Para superar cada nivel hay que aprobar sus ejercicios con la precisión indicada.',
  niveles: [
    { id: 'int-1', titulo: 'Fila central', letras: 'asdfghjklñ', lista: 'ala alas sala salas falda faldas hada hadas da das la las gala galas saga sagas salsa salsas gafa gafas asa asas llaga llagas sal ha has daña dañas haga hagas faja fajas alfalfa falla fallas halla hallas salda saldas gas jaja hala alhaja alhajas dad sala dalas', ejercicios: 3, palabras: 25, prec: 92, ayuda: 'Solo palabras con A S D F G H J K L Ñ. Las manos no salen de casa.' },
    { id: 'int-2', titulo: 'Fila central y superior', letras: 'asdfghjklñqwertyuiop', ejercicios: 3, palabras: 30, prec: 92, ayuda: 'Ahora los dedos suben a la fila de arriba y vuelven a casa.' },
    { id: 'int-3', titulo: 'Todas las letras', letras: 'asdfghjklñqwertyuiopzxcvbnm', ejercicios: 3, palabras: 35, prec: 93, ayuda: 'Se suma la fila inferior: todo el alfabeto, sin tildes ni mayúsculas.' },
    { id: 'int-4', titulo: 'Mayúsculas y tildes', modo: 'tildes', ejercicios: 3, palabras: 30, prec: 93, ayuda: 'Palabras con tilde y alguna mayúscula. Mayús con el meñique de la otra mano.' },
    { id: 'int-5', titulo: 'Puntuación', modo: 'puntuacion', ejercicios: 3, palabras: 30, prec: 93, ayuda: 'Comas, puntos, punto y coma, dos puntos y signos de pregunta y exclamación.' },
    { id: 'int-6', titulo: 'Números y palabras', modo: 'numeros', ejercicios: 3, palabras: 30, prec: 92, ppm: 15, ayuda: 'Cifras, fechas, porcentajes y precios mezclados con palabras.' }
  ]
});
