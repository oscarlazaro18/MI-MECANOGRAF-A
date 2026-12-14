/* Historia original e inventada. */
MECA.registrar('historia', 'la-tienda-de-relojes', {
  titulo: 'La tienda de relojes',
  temas: ['historia', 'tecnologia', 'ciencia', 'humor', 'cine-series', 'psicologia'],
  resumen: 'Una relojería antigua, un reloj que va hacia atrás y una tarde en la que el tiempo hace cosas raras.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'La relojería de don Anselmo estaba en una calle estrecha del casco antiguo, entre una mercería y una tienda de discos. Dentro, cientos de relojes hacían tictac a destiempo, como un coro desafinado. Alba entró un martes por la tarde para arreglar el reloj de bolsillo de su bisabuela, que llevaba años parado. Don Anselmo lo abrió con unas pinzas diminutas, frunció el ceño y le dijo algo muy extraño: aquel reloj no estaba roto, simplemente estaba esperando. Luego le dio cuerda. Las agujas empezaron a girar, pero hacia atrás.',
      opciones: [{ etiqueta: 'Preguntar qué quiere decir eso', va: 'b' }, { etiqueta: 'Coger el reloj y salir a la calle', va: 'c' }]
    },
    b: {
      texto: 'Don Anselmo se quitó las gafas, las limpió con calma y le explicó que algunos relojes antiguos guardan una costumbre de su primer dueño. Este, según él, había pertenecido a alguien que siempre llegaba tarde y que había deseado muchas veces tener unos minutos más. Alba pensó que era una broma, hasta que vio que todos los relojes de la tienda se habían puesto de acuerdo de repente y marcaban la misma hora: las cinco menos cinco. Don Anselmo le dijo que tenía cinco minutos para decidir qué hacer con ellos.',
      opciones: [{ etiqueta: 'Usar los minutos para ayudar a alguien', va: 'd' }, { etiqueta: 'Usarlos para arreglar un error propio', va: 'e' }]
    },
    c: {
      texto: 'En la calle todo parecía normal, aunque había algo raro que Alba tardó en notar: las palomas volaban hacia atrás, muy despacio, y el chico de la tienda de discos recogía del suelo un vinilo que todavía no se había caído. Miró el reloj de su bisabuela. Las agujas seguían girando al revés. En la esquina, una señora mayor estaba a punto de cruzar sin mirar, y en el escaparate de la tienda de discos sonaba una canción que su bisabuela tarareaba siempre.',
      opciones: [{ etiqueta: 'Correr a avisar a la señora', va: 'f' }, { etiqueta: 'Entrar en la tienda de discos', va: 'g' }]
    },
    d: {
      texto: 'Alba pensó en su vecino Julián, que esa misma mañana había perdido el autobús de su entrevista de trabajo por un minuto y había vuelto a casa cabizbajo. Cerró los ojos, apretó el reloj y, al abrirlos, estaba en la parada, a las nueve menos dos minutos. Julián llegaba corriendo por la calle. Alba se plantó delante del conductor y le entretuvo preguntándole por una línea que no existía. Julián subió jadeando y le dio las gracias sin entender nada. Esa tarde, de vuelta en la relojería, el reloj de la bisabuela funcionaba con normalidad, hacia delante, como cualquier otro.',
      fin: true, final: 'El autobús de las nueve'
    },
    e: {
      texto: 'Alba recordó la discusión que había tenido con su hermano el domingo, y las palabras que había dicho sin pensar. Apretó el reloj y apareció de nuevo en la cocina, con la mesa puesta y su hermano frente a ella. Esta vez se quedó callada un segundo antes de responder. Fue suficiente. En lugar de discutir, acabaron riéndose de una tontería y fregando los platos juntos. Al volver a la relojería, don Anselmo le guiñó un ojo y le dijo que esos eran los arreglos que más le gustaban: los que no necesitan herramientas.',
      fin: true, final: 'El segundo de silencio'
    },
    f: {
      texto: 'Alba corrió hacia la esquina, aunque sus pasos parecían ir a cámara lenta, y llegó justo a tiempo de coger del brazo a la señora antes de que bajara de la acera. Una bicicleta pasó a toda velocidad por donde un instante antes iba a estar la señora. Las palomas empezaron a volar hacia delante otra vez y el ruido de la calle volvió de golpe. La señora le dio las gracias y le dijo que tenía un reloj de bolsillo igual que el de su abuela. Resultó que las dos bisabuelas habían sido amigas de la infancia.',
      fin: true, final: 'Dos relojes iguales'
    },
    g: {
      texto: 'Dentro de la tienda de discos, el dependiente le enseñó la portada del disco que sonaba: era de una orquesta de baile de hacía muchas décadas. En la foto, entre los músicos, una joven con un reloj de bolsillo colgado del cuello sonreía a la cámara. Era su bisabuela, que nunca le había contado que tocaba el clarinete. Alba compró el disco con lo que llevaba en el bolsillo. Cuando salió, las agujas del reloj volvían a girar hacia delante. Esa noche puso el disco en casa y toda la familia se quedó escuchándolo, en silencio, hasta la última canción.',
      fin: true, final: 'La orquesta de la bisabuela'
    }
  }
});
