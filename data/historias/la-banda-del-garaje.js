/* Historia original e inventada. Grupo, canciones y personajes ficticios. */
MECA.registrar('historia', 'la-banda-del-garaje', {
  titulo: 'La banda del garaje',
  temas: ['musica', 'humor', 'cine-series'],
  resumen: 'Un grupo que ensaya en un garaje consigue su primer concierto, pero el cantante se queda sin voz el mismo día.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'Los Calcetines Desparejados ensayaban todos los jueves en el garaje del padre de Marcos, entre una bicicleta estática, un congelador y cajas de adornos de Navidad. Eran cuatro: Marcos a la batería, Alba al bajo, Rubén a la guitarra y Quique, que cantaba y escribía todas las letras. Después de dos años tocando para nadie, les llegó por fin una oportunidad: abrir el concierto de las fiestas del barrio, en la plaza, delante de cientos de personas. El día del concierto, Quique apareció en el garaje con una bufanda y una libreta en la que había escrito: me he quedado sin voz.',
      opciones: [{ etiqueta: 'Buscar a alguien que cante', va: 'b' }, { etiqueta: 'Tocar las canciones sin voz', va: 'c' }]
    },
    b: {
      texto: 'Repasaron la lista de conocidos que supieran cantar. La prima de Alba estaba de viaje. El profesor de música del instituto no cogía el teléfono. Entonces Rubén, sin levantar la vista de la guitarra, confesó que su abuela había cantado en un coro durante cuarenta años. Todos lo miraron. La abuela Amparo llegó al garaje media hora después, con un abanico y una carpeta llena de partituras. Escuchó las canciones del grupo una vez, frunció el ceño y dijo que se las sabía, pero que tenía dos condiciones.',
      opciones: [{ etiqueta: 'Aceptar sus condiciones sin preguntar', va: 'd' }, { etiqueta: 'Proponer que canten todos juntos', va: 'e' }]
    },
    c: {
      texto: 'Decidieron tocar las canciones en versión instrumental. El problema era que, sin la voz de Quique, las canciones se quedaban un poco cojas. Para que el público no se aburriera, a Alba se le ocurrió una idea: proyectar las letras en una sábana blanca detrás del escenario para que la gente cantara. Marcos tenía un proyector viejo de las películas de verano. Quique, que no podía hablar pero sí escribir, se pasó la tarde preparando las letras con dibujos. Por la noche, en la plaza, el técnico de sonido les dijo que solo tenían enchufe para un aparato más.',
      opciones: [{ etiqueta: 'Enchufar el proyector', va: 'f' }, { etiqueta: 'Pedir al público que encienda los móviles', va: 'g' }]
    },
    d: {
      texto: 'Las condiciones de la abuela Amparo eran dos: que la dejaran cantar sentada y que tocaran una canción suya al final. Aceptaron sin saber cuál. Esa noche, la abuela cantó las canciones de los Calcetines Desparejados con una voz potente y temblorosa que hizo callar a toda la plaza. Al final, anunció su canción: un bolero antiguo que el grupo tuvo que tocar de oído. Salió regular, pero la gente se puso a bailar en parejas. Al día siguiente, el vídeo del concierto ya circulaba por los grupos del barrio con el título de la abuela del rock.',
      fin: true, final: 'La abuela del rock'
    },
    e: {
      texto: 'Alba propuso que cantaran todos, los tres que quedaban y la abuela, para que nadie llevara todo el peso. Ensayaron a toda prisa en el garaje, desafinando bastante y riéndose todavía más. Esa noche en la plaza, nada más empezar, se les olvidó la mitad de la primera canción. Pero el público, que era el barrio entero, empezó a dar palmas para ayudarlos. Quique, en primera fila con su bufanda, les marcaba la letra con carteles escritos a mano. Fue el concierto más desastroso y más feliz de sus vidas. Desde entonces, en cada ensayo, todos cantan un poco.',
      fin: true, final: 'Todos cantan un poco'
    },
    f: {
      texto: 'Enchufaron el proyector y las letras de Quique aparecieron sobre la sábana, enormes, con sus dibujos de calcetines bailando. Al principio la gente solo miraba, pero en el estribillo de la segunda canción un grupo de niños empezó a cantar, luego sus padres, luego toda la plaza. Quique, en una esquina del escenario, movía los brazos como un director de orquesta. A mitad del concierto el proyector se calentó demasiado y se apagó con un chasquido. Pero ya no hacía falta: el público se sabía las letras. Aquella noche nació una costumbre, y ahora en cada concierto canta el público.',
      fin: true, final: 'Canta el público'
    },
    g: {
      texto: 'Alba cogió el micrófono y pidió a todo el mundo que encendiera la linterna del móvil. Cientos de lucecitas se encendieron en la plaza, moviéndose de un lado a otro al ritmo de la batería. Tocaron sus canciones sin voz, pero con una intensidad que no habían tenido nunca, y entre canción y canción Quique levantaba carteles con frases graciosas que hacían reír a la gente. Al acabar, el organizador de las fiestas les ofreció repetir el año siguiente, pero esta vez como grupo principal. Quique escribió en su libreta: para entonces, espero tener voz.',
      fin: true, final: 'Cientos de lucecitas'
    }
  }
});
