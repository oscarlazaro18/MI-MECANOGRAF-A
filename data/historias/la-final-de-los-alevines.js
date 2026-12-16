/* Historia original e inventada. Equipos, personas y torneo ficticios. */
MECA.registrar('historia', 'la-final-de-los-alevines', {
  titulo: 'La final de los alevines',
  temas: ['futbol-europa', 'futbol-liga', 'viajes'],
  resumen: 'Un equipo de barrio llega a la final de un torneo en el extranjero y el portero titular se despierta con fiebre.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'Nadie en el barrio de San Ciprián se creía que los alevines del Atlético Riberas hubieran llegado a la final del torneo de primavera, a mil kilómetros de casa. Habían viajado en un autobús con el aire acondicionado roto, dormían en un polideportivo con colchonetas y comían macarrones cada día. Y aun así ganaban. La mañana de la final, Marga, la entrenadora, entró en el pabellón con una mala noticia: Nico, el portero, tenía fiebre y no podía jugar. El suplente, Dani, no había parado un balón en serio en toda la temporada.',
      opciones: [{ etiqueta: 'Poner a Dani en la portería', va: 'b' }, { etiqueta: 'Que juegue de portero la capitana', va: 'c' }]
    },
    b: {
      texto: 'Dani se puso los guantes, que le quedaban grandes, y salió al campo con las piernas de gelatina. El rival era un equipo con camisetas impecables, botas iguales y un entrenador que gritaba en un idioma que nadie entendía. En el minuto diez llegó el primer disparo y Dani lo paró con la cara, sin querer. El banquillo lo celebró como un gol. Al descanso iban cero a cero, pero en la segunda parte el árbitro pitó un penalti a favor del rival. Dani miró a Marga desde la portería, pálido, esperando una señal.',
      opciones: [{ etiqueta: 'Marga le pide que se tire a la izquierda', va: 'd' }, { etiqueta: 'Marga le dice que confíe en su instinto', va: 'e' }]
    },
    c: {
      texto: 'Lucía, la capitana, era la mejor defensa del equipo y nunca había jugado de portera, pero se ofreció sin dudarlo. El problema es que sin ella la defensa era un colador. A los cinco minutos ya perdían uno a cero, y el equipo se fue encogiendo como un jersey en la lavadora. Entonces Lucía hizo algo que no venía en ninguna pizarra: empezó a dar órdenes desde la portería a gritos, colocando a cada compañero como si moviera fichas de ajedrez. Poco a poco el equipo volvió a respirar, y al descanso Marga tuvo que decidir si cambiaba algo.',
      opciones: [{ etiqueta: 'Dejar todo como está', va: 'f' }, { etiqueta: 'Arriesgar con tres delanteros', va: 'g' }]
    },
    d: {
      texto: 'Dani se tiró a la izquierda con los ojos cerrados y el balón le dio en el codo, en la rodilla y al final en el palo, antes de salir fuera. Fue la parada más fea de la historia del fútbol y también la más celebrada. El equipo se vino arriba y, en la última jugada, un saque de esquina terminó en la cabeza de Carla, la más bajita de todas, que la metió por la escuadra. Uno a cero. En el autobús de vuelta, Nico, ya sin fiebre, le pidió a Dani que le enseñara aquella técnica. Dani le contestó que era secreta.',
      fin: true, final: 'La parada más fea del mundo'
    },
    e: {
      texto: 'Dani respiró hondo y se quedó quieto en el centro de la portería, sin moverse, mirando al lanzador a los ojos. El chico rival dudó, cambió el paso y tiró flojo y por el centro, justo a las manos de Dani. El campo se quedó en silencio y luego estalló. El partido terminó empatado y se fueron a los penaltis, donde Dani paró dos más y marcó el último él mismo. No ganaron la copa grande, porque el reglamento decía otra cosa, pero el torneo le dio a Dani el premio al mejor portero. Lo guardó debajo de la almohada durante un mes.',
      fin: true, final: 'Quieto como una estatua'
    },
    f: {
      texto: 'Marga no tocó nada y el equipo jugó la segunda parte con una calma rara para unos niños de once años. Defendían juntos, sacaban el balón jugado y esperaban. A falta de tres minutos, Pablo robó un balón en el centro del campo y corrió como si le persiguiera un perro. Empató el partido. No hubo tiempo para más, y en los penaltis perdieron por uno. Lloraron un rato largo, pero esa noche el equipo rival los invitó a cenar pizza en su hotel y acabaron cambiándose las camisetas. Lucía todavía se escribe con su portera.',
      fin: true, final: 'Pizza con el rival'
    },
    g: {
      texto: 'Marga quitó a un defensa, puso a tres delanteros y le dijo a Lucía que, si hacía falta, saliera de la portería a jugar con los pies. Fue una locura preciosa. El rival marcó otro gol en una contra, pero el Riberas metió dos en cinco minutos, uno de ellos de Lucía, que subió a rematar un córner en el último segundo con la portería vacía detrás. Ganaron tres a dos. Los padres que lo vieron por el móvil desde el bar del barrio dicen que se oyeron los gritos hasta en la plaza. Nico vio el partido desde la cama y aplaudió tanto que le subió la fiebre.',
      fin: true, final: 'La portera goleadora'
    }
  }
});
