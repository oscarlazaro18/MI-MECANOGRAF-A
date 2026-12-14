/* Historia original e inventada. */
MECA.registrar('historia', 'la-ruta-de-la-niebla', {
  titulo: 'La ruta de la niebla',
  temas: ['naturaleza', 'viajes', 'salud-bienestar'],
  resumen: 'Tres amigos, una ruta de montaña y una niebla que lo cambia todo a mitad de camino.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'Marta, Iker y Sofía salieron del aparcamiento del valle a las ocho de la mañana, con las mochilas cargadas de bocadillos, agua y chubasqueros por si acaso. La ruta prometía un ibón de aguas verdes, una cascada y vistas de toda la sierra. Durante las dos primeras horas todo fue perfecto: el sendero estaba bien marcado, el aire olía a pino y una marmota les silbó desde una roca. Pero al llegar a un collado, una niebla espesa empezó a subir desde el valle, tan rápido que en diez minutos apenas veían a cinco metros. Delante, el camino se dividía en dos.',
      opciones: [{ etiqueta: 'Esperar a que levante la niebla', va: 'b' }, { etiqueta: 'Seguir con el mapa y la brújula', va: 'c' }]
    },
    b: {
      texto: 'Decidieron sentarse al abrigo de unas rocas, ponerse una capa más de ropa y comer algo mientras esperaban. Sofía sacó un termo de té con limón que les supo a gloria. La niebla lo envolvía todo en un silencio extraño, roto solo por el tintineo lejano de unos cencerros. Al cabo de media hora, Iker oyó voces que se acercaban por el sendero de la derecha. Al mismo tiempo, un hueco en la niebla dejó ver por un momento un hito de piedras por el camino de la izquierda, justo donde el mapa marcaba el ibón.',
      opciones: [{ etiqueta: 'Ir hacia las voces', va: 'd' }, { etiqueta: 'Seguir los hitos de piedra', va: 'e' }]
    },
    c: {
      texto: 'Marta desplegó el mapa sobre una piedra y lo orientó con la brújula, como había aprendido en un curso de montaña. Según sus cálculos, el camino de la izquierda subía hacia el ibón y el de la derecha bajaba hacia un refugio. Avanzaron despacio, en fila, sin separarse y comprobando cada pocos minutos las marcas de pintura de las rocas. Al rato encontraron un cruce que no aparecía en el mapa: una senda estrecha que se metía en un bosque de hayas. Desde dentro llegaba el sonido del agua cayendo.',
      opciones: [{ etiqueta: 'Entrar en el bosque hacia el agua', va: 'f' }, { etiqueta: 'Mantenerse en el camino marcado', va: 'g' }]
    },
    d: {
      texto: 'Las voces eran de un grupo de un club de montaña del pueblo, guiado por una mujer de pelo blanco que se llamaba Asun y que llevaba cuarenta años subiendo aquellas sierras. Les invitó a unirse y, entre bromas, les contó historias de pastores, de tormentas de verano y de un oso que, según ella, solo había visto su abuelo. Bajaron todos juntos hasta el refugio, donde comieron un guiso caliente junto a la estufa. No vieron el ibón aquel día, pero se llevaron el teléfono de Asun y una invitación para la próxima salida del club.',
      fin: true, final: 'El club de Asun'
    },
    e: {
      texto: 'Los hitos de piedra aparecían uno tras otro entre la niebla, como si alguien los hubiera dejado allí para ellos. De pronto, la niebla se abrió de golpe y el ibón apareció a sus pies, verde y quieto, rodeado de picos que ahora brillaban al sol. Se quedaron mudos un buen rato. Antes de seguir, Sofía colocó una piedra más en el último hito, para quien viniera detrás. Desde entonces, cada vez que alguno de los tres pasa un mal momento, los otros le mandan una foto de un montón de piedras. Saben lo que significa.',
      fin: true, final: 'Una piedra más'
    },
    f: {
      texto: 'Dentro del hayedo, la niebla se volvía dorada y el suelo estaba cubierto de hojas. Siguieron el sonido del agua hasta una cascada que no salía en ninguna guía, una cortina blanca que caía sobre una poza de piedra. Se quitaron las botas y metieron los pies en el agua helada, riendo y gritando. Cuando volvieron al camino marcado, la niebla había desaparecido. Nunca supieron si la cascada tenía nombre, así que le pusieron uno: la cascada del cruce. Prometieron no contarle a nadie cómo llegar.',
      fin: true, final: 'La cascada del cruce'
    },
    g: {
      texto: 'Decidieron no arriesgarse y siguieron las marcas de pintura, aunque el paisaje se volviera gris y monótono. Al cabo de una hora, el camino los llevó al refugio, donde el guarda les contó que la senda del bosque se perdía en una zona de barrancos muy peligrosa con niebla. Habían elegido bien. Esperaron allí a que mejorara el tiempo jugando a las cartas con otros montañeros. Por la tarde, el cielo se despejó y desde la puerta del refugio vieron una puesta de sol que tiñó de naranja toda la sierra. Volverían otro día a por el ibón.',
      fin: true, final: 'La tarde en el refugio'
    }
  }
});
