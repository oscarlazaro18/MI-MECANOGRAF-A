/* Historia original e inventada. */
MECA.registrar('historia', 'el-zorro-del-huerto', {
  titulo: 'El zorro del huerto',
  temas: ['animales', 'naturaleza'],
  resumen: 'Alguien está saqueando el huerto del abuelo cada noche y las sospechas apuntan a un zorro muy listo.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'El abuelo Andrés tenía un huerto al lado del río, con tomates, lechugas, calabacines y un manzano viejo que daba las manzanas más dulces del valle. Ese verano, Irene fue a pasar unas semanas con él y lo encontró de mal humor: cada mañana faltaban cosas. Unos tomates mordisqueados, una fila de fresas vacía, la tapa del cubo del compost en el suelo. El abuelo decía que era un zorro, porque había visto huellas pequeñas en el barro. Irene, que tenía doce años y muchas ganas de aventura, decidió descubrir la verdad.',
      opciones: [{ etiqueta: 'Esconderse por la noche a vigilar', va: 'b' }, { etiqueta: 'Poner una cámara entre las plantas', va: 'c' }]
    },
    b: {
      texto: 'Esa noche, Irene se escondió detrás del cobertizo con una manta, unos prismáticos y un bocadillo. Durante dos horas no pasó nada, salvo los grillos y un búho que ululaba desde el manzano. Cuando ya se le cerraban los ojos, oyó un ruido entre las tomateras. A la luz de la luna vio una silueta de cola espesa y orejas puntiagudas. Era un zorro, sí, pero no venía solo: detrás de él asomaban dos cachorros torpes que tropezaban entre las hojas. El zorro adulto cogió un tomate y se lo dejó delante a uno de ellos.',
      opciones: [{ etiqueta: 'Contárselo al abuelo por la mañana', va: 'd' }, { etiqueta: 'Seguirlos en silencio hasta su guarida', va: 'e' }]
    },
    c: {
      texto: 'Irene escondió el móvil viejo de su abuelo entre las matas de calabacín, con una aplicación que grababa al detectar movimiento. A la mañana siguiente había doce vídeos. En los tres primeros salía un zorro comiendo tomates con mucha educación. Pero en el resto aparecía otro sospechoso que nadie esperaba: un tejón enorme y gordo, que arrancaba las fresas a puñados, volcaba el cubo del compost y se rascaba la espalda contra el manzano. El zorro, en uno de los vídeos, lo miraba desde lejos con cara de no querer saber nada.',
      opciones: [{ etiqueta: 'Enseñarle los vídeos al abuelo', va: 'f' }, { etiqueta: 'Pedir consejo a la guarda forestal', va: 'g' }]
    },
    d: {
      texto: 'Al abuelo se le pasó el enfado en cuanto oyó lo de los cachorros. Estuvo un rato callado mirando el río y luego dijo que, en realidad, aquel verano había tomates de sobra para todos. Así que hicieron un trato sin palabras: el abuelo plantó una fila extra de tomateras al fondo, junto al seto, y protegió el resto con una malla. El zorro pareció entenderlo, porque desde entonces solo comía de la última fila. Irene pasó el resto de las vacaciones dibujando a los cachorros en un cuaderno, y se lo regaló al abuelo el día que se fue.',
      fin: true, final: 'La fila de los zorros'
    },
    e: {
      texto: 'Irene siguió a los zorros a una distancia prudente, por la orilla del río, hasta un talud lleno de raíces donde se metieron por un agujero. Al lado de la entrada había algo que brillaba con la luna: un montón de cosas pequeñas que los zorros habían ido recogiendo. Una pinza de tender, un guante de jardinero, una pelota de tenis y unas llaves. Las llaves del cobertizo, que el abuelo llevaba un mes buscando. Irene las cogió con cuidado y se fue sin hacer ruido. El abuelo, al verlas, se rio tanto que se le saltaron las lágrimas.',
      fin: true, final: 'El tesoro de la guarida'
    },
    f: {
      texto: 'El abuelo vio los vídeos tres veces seguidas y luego se quitó la gorra, muy serio. Había pasado todo el verano enfadado con un zorro inocente. Para compensarlo, decidió que el zorro merecía un nombre, y lo llamó Don Rafael. El tejón, en cambio, se ganó el nombre de El Tragón. Con ayuda de Irene construyeron una valla baja enterrada en el suelo, porque los tejones excavan, y dejaron un hueco solo del tamaño de un zorro. Durante el resto del verano, Don Rafael siguió pasando por el huerto. El Tragón tuvo que conformarse con las moras del río.',
      fin: true, final: 'Don Rafael es inocente'
    },
    g: {
      texto: 'La guarda forestal, una mujer alta llamada Pilar, vino al huerto con un cuaderno y miró los vídeos con mucho interés. Les explicó que los tejones eran una especie protegida y que en la zona hacía años que no se veía uno tan grande. Les pidió permiso para dejar una cámara profesional durante un mes para estudiarlo. Al final del verano, el tejón del huerto del abuelo salió en un informe sobre la fauna del valle, con foto incluida. El abuelo lo enmarcó y lo colgó en el cobertizo, al lado de una lista de fresas perdidas en nombre de la ciencia.',
      fin: true, final: 'En nombre de la ciencia'
    }
  }
});
