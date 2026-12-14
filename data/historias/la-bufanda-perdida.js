/* Historia original e inventada. Ningún hecho ni persona real. */
MECA.registrar('historia', 'la-bufanda-perdida', {
  titulo: 'La bufanda perdida',
  temas: ['futbol-zaragoza', 'futbol-liga'],
  resumen: 'Día de partido, una bufanda heredada que desaparece y una hora para encontrarla antes del pitido inicial.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'Nico tenía once años y una misión: llevar al estadio la bufanda de su abuelo, la blanquilla con los bordes deshilachados que había visto más partidos que nadie en la familia. Su abuelo ya no podía subir las escaleras de la grada, así que le había hecho prometer que la levantaría bien alto cuando saliera el equipo. Nico salió del metro con su tía Carmen, entre una marea de camisetas, tambores y olor a bocadillo. Al llegar a la puerta del estadio, se llevó la mano al cuello y se quedó helado. La bufanda no estaba. Faltaba una hora para el partido.',
      opciones: [{ etiqueta: 'Volver sobre sus pasos hasta el metro', va: 'b' }, { etiqueta: 'Pedir ayuda en la tienda de la peña', va: 'c' }]
    },
    b: {
      texto: 'Nico tiró de la manga de su tía y deshicieron el camino a contracorriente, esquivando a cientos de aficionados que iban en sentido contrario. Miraron debajo de los bancos, junto a las papeleras y en el puesto de pipas, donde el vendedor juró que no había visto ninguna bufanda, aunque había visto miles. En la boca del metro, un empleado con chaleco naranja les dijo que, si alguien la había encontrado en el vagón, estaría en la oficina de objetos perdidos, dos paradas más allá. También les contó que una señora acababa de pasar con una bufanda vieja en la mano, buscando a su dueño.',
      opciones: [{ etiqueta: 'Coger el metro hasta objetos perdidos', va: 'd' }, { etiqueta: 'Buscar a la señora entre la gente', va: 'e' }]
    },
    c: {
      texto: 'La tienda de la peña era un local diminuto con fotos antiguas en las paredes y una cafetera que no paraba nunca. Detrás del mostrador estaba Remedios, que conocía a todo el barrio y a la mitad de la ciudad. Escuchó la historia de Nico muy seria, asintiendo con la cabeza. Luego cogió el micrófono del pequeño altavoz que usaban para animar antes de los partidos y miró a Nico. Le dijo que podía anunciarlo por megafonía en la calle o, si prefería, mandar un mensaje al grupo de la peña, que tenía socios repartidos por todas las puertas del estadio.',
      opciones: [{ etiqueta: 'Anunciarlo por el altavoz en la calle', va: 'f' }, { etiqueta: 'Mandar el mensaje al grupo de la peña', va: 'g' }]
    },
    d: {
      texto: 'En la oficina de objetos perdidos había paraguas de todos los colores, un patinete, tres mochilas y, en una caja, una montaña de bufandas. Nico las revisó una a una con el corazón en la garganta. Ninguna era la suya. Cuando volvieron al estadio, el partido ya había empezado. Se sentaron en silencio. En el descanso, el móvil de su tía vibró: era el abuelo, que había visto la bufanda en la tele, en manos de una señora de la fila de abajo. Nico bajó corriendo, se presentó y la señora se la devolvió con una sonrisa. Dijo que la había guardado porque sabía que alguien la estaría echando de menos.',
      fin: true, final: 'La bufanda en la televisión'
    },
    e: {
      texto: 'Nico se subió a un murete para ver por encima de la gente y la descubrió enseguida: una señora mayor, con abrigo verde, que levantaba la bufanda como quien muestra un trofeo. Corrió hacia ella. La señora se llamaba Pilar y llevaba cincuenta años de socia. Le contó que la bufanda se había caído en las escaleras del metro y que la reconoció porque era del mismo modelo que una que tuvo de joven. Nico le dio las gracias tantas veces que Pilar se echó a reír. Entraron juntos al estadio y, cuando salió el equipo, Nico levantó la bufanda tan alto como pudo. En casa, el abuelo dijo que ya conocía a Pilar: habían sido vecinos de grada hacía muchos años.',
      fin: true, final: 'Vecinos de grada'
    },
    f: {
      texto: 'Remedios sacó el altavoz a la puerta y anunció, con una voz que se oyó hasta el río, que se buscaba una bufanda blanquilla con los bordes gastados y mucha historia. Al principio nadie hizo caso, pero a los pocos minutos un grupo de chavales empezó a corear el anuncio como si fuera un cántico. La gente se reía y lo repetía. Al cabo de un rato, un chico con gorra apareció con la bufanda: la había encontrado en un banco y no sabía de quién era. Desde ese día, en la peña, cuando alguien pierde algo, todos cantan la canción de la bufanda.',
      fin: true, final: 'La canción de la bufanda'
    },
    g: {
      texto: 'El mensaje corrió de móvil en móvil por todas las puertas del estadio. En cinco minutos llegaron fotos de bufandas de todo tipo: nuevas, viejas, de otros equipos y hasta una de lana a medio tejer. Ninguna era la de Nico. Cuando ya empezaba a rendirse, llegó una foto borrosa desde la puerta norte: la bufanda colgaba de una valla, atada con cuidado por alguien que la había encontrado. Nico y su tía rodearon el estadio corriendo y llegaron justo cuando sonaba el himno. Remedios le regaló después un pequeño cordón para atarla a la mochila. Así no volvería a escaparse.',
      fin: true, final: 'La foto de la puerta norte'
    }
  }
});
