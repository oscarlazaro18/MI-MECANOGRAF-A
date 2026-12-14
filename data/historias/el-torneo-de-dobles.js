/* Historia original e inventada. */
MECA.registrar('historia', 'el-torneo-de-dobles', {
  titulo: 'El torneo de dobles',
  temas: ['otros-deportes-padel', 'tenis', 'humor'],
  resumen: 'Una pareja de pádel improvisada, un torneo de barrio y un rival que no juega limpio.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'Faltaban dos días para el torneo de pádel del barrio cuando a Dani le llamó su compañero para decirle que se había torcido un tobillo bajando del autobús. Sin pareja no podía jugar, y llevaba todo el año esperando aquel torneo. Repasó la lista de contactos del móvil con desesperación. Tenía dos opciones: su vecina Begoña, que había jugado al tenis en serio de joven pero nunca había pisado una pista de pádel, o su primo Álex, que jugaba al pádel cada semana pero tenía fama de enfadarse con todo el mundo, incluido su compañero.',
      opciones: [{ etiqueta: 'Llamar a Begoña, la extenista', va: 'b' }, { etiqueta: 'Llamar a Álex, el primo gruñón', va: 'c' }]
    },
    b: {
      texto: 'Begoña aceptó encantada, aunque avisó de que las paredes la ponían nerviosa. Entrenaron una hora la tarde anterior. Su derecha era una maravilla, pero cada vez que la bola rebotaba en el cristal, ella se giraba demasiado tarde y la miraba pasar con cara de traición. Aun así, ganaron el primer partido por pura fuerza de voluntad. En cuartos de final les tocó una pareja que hacía trampas descaradas: cantaban fuera bolas que entraban y se quejaban de todo. En el punto decisivo del segundo set, una bola de Dani tocó claramente la línea y el rival gritó que había salido.',
      opciones: [{ etiqueta: 'Protestar y pedir que venga el juez', va: 'd' }, { etiqueta: 'Dejarlo pasar y ganar jugando', va: 'e' }]
    },
    c: {
      texto: 'Álex dijo que sí, pero con condiciones: él jugaría en el lado del revés, decidiría la táctica y no quería oír ni una queja. Dani aceptó por desesperación. El primer partido fue un desastre: Álex resoplaba con cada fallo de Dani y en el tercer juego ya habían discutido dos veces. Perdían cinco a dos cuando Dani pidió un descanso, se sentó en el banco y miró a su primo. Podía decirle por fin todo lo que pensaba de su actitud, o intentar algo distinto y proponerle que, por una vez, jugaran a divertirse.',
      opciones: [{ etiqueta: 'Decirle lo que piensa', va: 'f' }, { etiqueta: 'Proponerle jugar a divertirse', va: 'g' }]
    },
    d: {
      texto: 'Dani levantó la mano y pidió que se acercara el juez del torneo, un señor jubilado que estaba comiéndose un bocadillo junto a la pista. El hombre dejó el bocadillo con resignación, examinó la marca en la arena de la pista y declaró que la bola había sido buena. La pareja rival protestó tanto que el juez les dio un aviso. Se pusieron tan nerviosos que no volvieron a ganar un punto. Dani y Begoña llegaron a la final, que perdieron contra dos chavales de quince años que volaban por la pista. Begoña, eso sí, aprendió a girarse a tiempo hacia el cristal en el último juego. Se apuntaron juntos al torneo del año siguiente.',
      fin: true, final: 'El juez del bocadillo'
    },
    e: {
      texto: 'Dani respiró hondo y dijo que vale, que repetían el punto. Begoña le miró sorprendida, pero asintió. El punto se repitió y lo ganaron con un globo perfecto que la pareja rival ni siquiera intentó perseguir. Desde ese momento, Dani y Begoña jugaron con una calma total, como si nada pudiera molestarles. Ganaron el partido, y el siguiente, y llegaron a la final, donde se impusieron en un tercer set agónico. En la entrega de premios, el organizador les dio además el trofeo al juego limpio, que según él era el que de verdad importaba. Begoña lo tiene en la entrada de casa, por delante de sus copas de tenis.',
      fin: true, final: 'El trofeo al juego limpio'
    },
    f: {
      texto: 'Dani le dijo a Álex, con toda la calma de la que fue capaz, que si seguía resoplando con cada bola, él se iba a casa. Álex se quedó mudo unos segundos. Luego, para sorpresa de todos, se rio y dijo que tenía razón, que su anterior pareja le había dejado por lo mismo. Volvieron a la pista más relajados. No remontaron el partido, pero lo perdieron riéndose. Al salir, Álex le invitó a un refresco y le propuso entrenar juntos durante el año. Ahora son pareja fija, y cuando Álex empieza a resoplar, Dani solo tiene que levantar una ceja.',
      fin: true, final: 'La ceja levantada'
    },
    g: {
      texto: 'Dani le propuso a Álex un juego dentro del juego: el que fallara una bola tenía que decir algo bonito de su compañero. A Álex le pareció ridículo, pero aceptó. Al principio decía cosas como tienes buenas zapatillas, pero poco a poco empezó a reírse. Los rivales no entendían nada. Dani y Álex jugaban cada vez más sueltos, más rápidos y más compenetrados. Remontaron el set y ganaron el partido. Perdieron en semifinales, pero la grada estaba de su parte. Desde ese día, en el club, cuando alguien falla una bola fácil, su pareja le pide un cumplido. Lo llaman la regla de los primos.',
      fin: true, final: 'La regla de los primos'
    }
  }
});
