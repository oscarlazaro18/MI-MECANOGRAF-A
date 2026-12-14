/* Historia original e inventada. Sin consejos veterinarios. */
MECA.registrar('historia', 'el-perro-del-faro', {
  titulo: 'El perro del faro',
  temas: ['perros', 'animales', 'viajes'],
  resumen: 'Un pueblo de costa, una tormenta que se acerca y una perra que parece saber algo que los demás no saben.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'En el pueblo de Aguasclaras todo el mundo conocía a Bruma, una perra de pelo gris y patas largas que vivía con Teo, el guarda del viejo faro. Cada mañana bajaba sola al puerto, saludaba a los pescadores con un ladrido corto y volvía a casa con algún regalo: una cuerda, una concha o una sardina que alguien le había dado a escondidas. Aquella tarde de otoño, sin embargo, Bruma no volvió. El cielo se estaba poniendo morado sobre el mar y el viento traía olor a lluvia. Lucía, la nieta de Teo, que pasaba allí las vacaciones, cogió una linterna y salió a buscarla.',
      opciones: [{ etiqueta: 'Bajar al puerto a preguntar', va: 'b' }, { etiqueta: 'Seguir el sendero de los acantilados', va: 'c' }]
    },
    b: {
      texto: 'En el puerto, los pescadores aseguraban las barcas con prisa. El viejo Ramiro le dijo que había visto a Bruma un rato antes, nerviosa, ladrando hacia una barca pequeña que se balanceaba al final del muelle. Nadie le había hecho caso porque la barca estaba vacía. O eso pensaban. Lucía se acercó y escuchó un gemido muy flojito que salía de debajo de una lona. Al mismo tiempo, oyó ladrar a Bruma a lo lejos, hacia la playa de las rocas, con un ladrido insistente que no le había oído nunca.',
      opciones: [{ etiqueta: 'Levantar la lona de la barca', va: 'd' }, { etiqueta: 'Correr hacia los ladridos de Bruma', va: 'e' }]
    },
    c: {
      texto: 'El sendero de los acantilados estaba lleno de charcos y el viento empujaba con fuerza. Lucía avanzaba despacio, pegada al lado de la montaña, llamando a Bruma a gritos. Al llegar a la curva del mirador, la luz de la linterna iluminó unos ojos brillantes entre los matorrales. Era Bruma, empapada, que en cuanto la vio echó a correr camino abajo y se paró a mirarla, como diciéndole que la siguiera. En ese momento, la gran lámpara del faro, que debía encenderse sola al anochecer, seguía apagada.',
      opciones: [{ etiqueta: 'Seguir a Bruma camino abajo', va: 'f' }, { etiqueta: 'Volver corriendo al faro', va: 'g' }]
    },
    d: {
      texto: 'Debajo de la lona, acurrucados en una caja de madera, había tres cachorros diminutos que temblaban de frío. Alguien los había dejado allí, quizá pensando que alguien los encontraría. Bruma los había encontrado. Lucía los envolvió en su jersey y los llevó al faro, donde su abuelo encendió la estufa y llamó a la protectora del pueblo vecino para que vinieran a por ellos al día siguiente. Bruma no se separó de la caja en toda la noche. Al final, uno de los cachorros, el más pequeño, se quedó a vivir en el faro. Lo llamaron Faro, claro.',
      fin: true, final: 'Tres cachorros en una barca'
    },
    e: {
      texto: 'Lucía corrió por la arena siguiendo los ladridos hasta la playa de las rocas. Allí estaba Bruma, junto a un chico que se había quedado atrapado por la marea al buscar cangrejos entre las piedras. El agua le llegaba a las rodillas y subía deprisa. Lucía avisó a gritos a los pescadores, que llegaron con una cuerda y lo ayudaron a salir. El chico, que se llamaba Jon, estaba asustado pero bien. Esa noche, en el bar del puerto, todo el pueblo brindó por Bruma, que se comió dos sardinas sin que nadie se lo reprochara.',
      fin: true, final: 'La marea de la playa de las rocas'
    },
    f: {
      texto: 'Bruma la guio hasta una pequeña cala escondida, a la que solo se llegaba por un camino de cabras. Allí, junto a una barca de remos varada, había una mujer sentada en la arena con un tobillo torcido. Se llamaba Elvira, era bióloga y estaba contando aves marinas cuando resbaló entre las rocas. Llevaba horas esperando ayuda sin cobertura en el móvil. Lucía le dio su chaqueta, le dejó la linterna y subió corriendo a avisar. Cuando volvieron con ayuda, Bruma seguía allí, tumbada al lado de Elvira, dándole calor. Elvira le dedicó a Bruma el informe de aves de aquel año.',
      fin: true, final: 'La cala escondida'
    },
    g: {
      texto: 'Lucía subió al faro con el corazón a mil. Su abuelo estaba en el suelo de la sala de máquinas, con un fusible quemado en la mano y la frente fruncida. No era nada grave, pero sin la luz los barcos que volvían con la tormenta no verían las rocas de la entrada. Teo le explicó qué cable tenía que sujetar mientras él cambiaba la pieza, y Lucía lo hizo sin que le temblara el pulso. La lámpara se encendió y su haz barrió el mar. Desde abajo, en el sendero, Bruma ladró una sola vez, satisfecha, y volvió a casa por su propio pie, como si ese hubiera sido su plan desde el principio.',
      fin: true, final: 'La luz del faro'
    }
  }
});
