/* Historia original e inventada. El juego y los personajes son ficticios. */
MECA.registrar('historia', 'la-partida-sin-guardar', {
  titulo: 'La partida sin guardar',
  temas: ['videojuegos', 'tecnologia', 'humor'],
  resumen: 'Tres amigos están a punto de pasarse el último nivel de un juego cuando se va la luz en todo el edificio.',
  inicio: 'a',
  nodos: {
    a: {
      texto: 'Llevaban tres semanas con el mismo juego: una aventura de piratas espaciales en la que había que recorrer cuarenta planetas, cada uno más difícil que el anterior. Hugo manejaba la nave, Sara resolvía los acertijos y Leo, que era malísimo jugando, se encargaba de leer las pistas y de traer patatas. Aquel sábado por la noche llegaron por fin al jefe final, un pulpo gigante hecho de chatarra que lanzaba tornillos ardientes. Le quedaba una barra de vida diminuta. Y justo cuando Hugo iba a darle el golpe definitivo, se fue la luz en todo el edificio.',
      opciones: [{ etiqueta: 'Bajar a mirar el cuadro eléctrico', va: 'b' }, { etiqueta: 'Esperar a oscuras a que vuelva', va: 'c' }]
    },
    b: {
      texto: 'Bajaron los tres con la linterna del móvil hasta el cuarto de contadores del sótano, que olía a humedad y a polvo. Allí se encontraron a la señora Remedios, la vecina del quinto, con una bata de flores y un destornillador en la mano. Les contó que el problema no era del edificio, sino de toda la calle, y que había oído que tardarían horas en arreglarlo. Leo se sentó en un escalón, desanimado. Entonces Sara se fijó en que la señora Remedios llevaba colgado del cuello un cargador portátil enorme, de los que sirven para acampar.',
      opciones: [{ etiqueta: 'Pedirle el cargador a Remedios', va: 'd' }, { etiqueta: 'Olvidar el juego y subir a la azotea', va: 'e' }]
    },
    c: {
      texto: 'Se quedaron en el salón, a oscuras, con la consola apagada y la pantalla negra reflejando sus caras. Al principio nadie habló. Luego Leo, que no soportaba el silencio, empezó a contar cómo sería el final del juego si lo hubieran visto. Sara le corrigió un detalle. Hugo añadió que el pulpo seguramente tenía una segunda fase. En diez minutos estaban inventándose entre los tres una historia enorme, con traiciones, un planeta secreto y un capitán que resultaba ser el hermano del pulpo. Era tan buena que Sara empezó a apuntarla en una libreta con la linterna.',
      opciones: [{ etiqueta: 'Convertirla en un juego de mesa', va: 'f' }, { etiqueta: 'Esperar a la luz y comparar finales', va: 'g' }]
    },
    d: {
      texto: 'La señora Remedios les prestó el cargador con una condición: tenían que dejarla mirar. Subieron todos al piso, conectaron la consola y la tele pequeña de la cocina, y la partida volvió a arrancar justo en el último punto de control, con el pulpo de chatarra intacto otra vez. Hugo se puso a temblar. Remedios, que no había jugado nunca a nada, le dijo que esquivara hacia la izquierda cuando el pulpo levantara el tercer brazo. Funcionó. Ganaron a las dos y media de la madrugada. Remedios ahora juega los sábados con ellos y es, con diferencia, la que mejor apunta.',
      fin: true, final: 'La vecina del quinto'
    },
    e: {
      texto: 'Subieron a la azotea, donde nunca habían estado de noche. Con toda la calle sin luz, el cielo se veía como en un pueblo: lleno de estrellas, con una franja blanquecina atravesándolo de lado a lado. Se tumbaron en el suelo, todavía caliente del sol, y estuvieron un buen rato callados. Leo dijo que aquello parecía el mapa del juego. Sara buscó con el móvil los nombres de algunas estrellas. Hugo propuso ponerle a cada una el nombre de un planeta de la partida. Cuando volvió la luz, ninguno de los tres se acordó de bajar a terminar el juego hasta el día siguiente.',
      fin: true, final: 'Cuarenta planetas de verdad'
    },
    f: {
      texto: 'Al día siguiente, en vez de jugar a la consola, recortaron cartulinas, dibujaron cuarenta planetas y se inventaron unas reglas con dados. El pulpo de chatarra pasó a ser una ficha hecha con un tapón y alambres. Lo probaron con sus hermanos, luego con sus primos, y después con media clase durante el recreo. La profesora de tecnología lo vio y les propuso presentarlo en la feria de ciencias del instituto. No ganaron, pero el juego tuvo tanto éxito en la mesa que tuvieron que hacer tres copias más. Ninguno se acordaba ya del final de la consola.',
      fin: true, final: 'Piratas de cartulina'
    },
    g: {
      texto: 'La luz volvió a las once y cuarto. Encendieron la consola y, con el corazón en la garganta, volvieron a enfrentarse al pulpo. Tardaron cinco intentos, pero lo derrotaron. Y entonces llegó la sorpresa: el final del juego era casi igual que el que se habían inventado a oscuras, con planeta secreto incluido. Solo fallaron en una cosa: el capitán no era el hermano del pulpo, sino su primo. Leo dijo que eso era prácticamente lo mismo. Sara guardó la libreta en un cajón, por si algún día les hacía falta escribir su propio juego.',
      fin: true, final: 'Casi lo adivinamos'
    }
  }
});
