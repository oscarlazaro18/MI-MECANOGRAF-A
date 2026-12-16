/* Historia original e inventada. Sin consejos veterinarios. */
MECA.registrar('historia', 'el-perro-de-la-mudanza', {
  titulo: 'El perro de la mudanza',
  temas: ['perros', 'humor'],
  resumen: 'Una familia se muda de piso y Tofu, su perro, decide que él no se va a ninguna parte.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'Tofu era un perro mestizo de orejas grandes y opiniones firmes. Llevaba seis años viviendo en el mismo piso con la familia Ortega, conocía cada baldosa del pasillo y tenía un rincón del sofá con su forma exacta. Por eso, el día de la mudanza, cuando vio las cajas apiladas y a dos señores desconocidos llevándose su sofá, hizo lo único que le pareció razonable: se metió debajo de la cama de matrimonio y se negó a salir. Clara, la hija pequeña, se tumbó en el suelo para mirarlo. Tofu le devolvió una mirada de dignidad absoluta.',
      opciones: [{ etiqueta: 'Intentar convencerlo con comida', va: 'b' }, { etiqueta: 'Dejar que lo resuelva Clara', va: 'c' }]
    },
    b: {
      texto: 'El padre de Clara abrió una bolsa de salchichas y la agitó delante de la cama. Tofu olió, se relamió y no se movió ni un centímetro. Probaron con queso, con jamón y con una galleta que ni siquiera era para perros. Nada. Tofu había decidido que aquello era una prueba de carácter. Mientras tanto, los de la mudanza esperaban para llevarse la cama, que era lo último que quedaba en el piso. Uno de ellos, un hombre enorme llamado Fermín, se rascó la cabeza y dijo que tenía una idea, aunque no estaba seguro de que fuera buena.',
      opciones: [{ etiqueta: 'Escuchar la idea de Fermín', va: 'd' }, { etiqueta: 'Desmontar la cama con Tofu debajo', va: 'e' }]
    },
    c: {
      texto: 'Clara se metió debajo de la cama con su linterna y su libro favorito, y se quedó allí tumbada junto a Tofu, sin decir nada. Pasaron diez minutos. Luego veinte. Sus padres se asomaban de vez en cuando con cara de prisa. Entonces Clara empezó a contarle a Tofu, en voz bajita, cómo era el piso nuevo: que tenía un balcón con sol por la tarde, que había un parque con un estanque enfrente y que en el portal vivía una perra salchicha que se llamaba Duquesa. Tofu levantó una oreja al oír la palabra parque y la otra al oír Duquesa.',
      opciones: [{ etiqueta: 'Salir a ver el parque nuevo', va: 'f' }, { etiqueta: 'Llevarse su cojín del sofá', va: 'g' }]
    },
    d: {
      texto: 'La idea de Fermín consistía en meter en una caja todo lo que oliera a Tofu: su manta, su pelota mordida, un calcetín robado y la alfombra del pasillo. Luego cargaron la caja en el camión con la puerta abierta. Tofu aguantó tres minutos. Después salió de debajo de la cama, cruzó el piso vacío con la cabeza alta, bajó las escaleras y se subió de un salto al camión, donde se tumbó encima de la caja como un rey en su trono. Hizo todo el viaje así, y al llegar no dejó que nadie tocara la caja hasta que estuvo en el salón.',
      fin: true, final: 'El rey de la caja'
    },
    e: {
      texto: 'Desmontaron la cama pieza a pieza, con mucho cuidado, hasta que solo quedó Tofu, sentado en mitad de la habitación vacía, sin techo de madera sobre su cabeza. Se miraron todos. Tofu miró alrededor, se dio cuenta de que ya no había nada que defender y, con una calma total, se fue andando a la puerta y esperó a que alguien le pusiera la correa. En el piso nuevo eligió dormir debajo de la cama desde el primer día. La familia le compró una cama más alta para que cupiera mejor. Fermín les mandó un mensaje una semana después para preguntar por él.',
      fin: true, final: 'Sin techo que defender'
    },
    f: {
      texto: 'Clara salió primero, Tofu salió detrás y, antes de que cambiara de opinión, se lo llevaron en coche al barrio nuevo. El parque era todavía mejor de lo que Clara había dicho: tenía patos, árboles con ardillas y un banco donde se sentaba un señor que daba trocitos de pan a escondidas. Tofu corrió hasta quedarse sin aire. Cuando volvieron al portal, allí estaba Duquesa, que le ladró dos veces muy seria. Tofu se sentó, la miró y movió la cola. Desde aquel día bajan juntos al parque cada tarde, ella delante, como si el barrio fuera suyo.',
      fin: true, final: 'Duquesa del portal'
    },
    g: {
      texto: 'Clara descosió con cuidado la funda del cojín del sofá viejo, la del rincón con la forma de Tofu, y se la dio. Tofu la olió despacio, la cogió con la boca y salió de debajo de la cama con ella, arrastrándola por el pasillo como un tesoro. No la soltó en todo el viaje. En el piso nuevo, la familia compró un sofá distinto, gris y moderno, y Tofu lo inspeccionó con desconfianza. Luego colocó la funda vieja en una esquina, dio tres vueltas y se tumbó. A la mañana siguiente, el sofá nuevo ya tenía un rincón con su forma exacta.',
      fin: true, final: 'El rincón del sofá'
    }
  }
});
