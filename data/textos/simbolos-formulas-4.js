/* Símbolos y fórmulas: más cálculos, listas y código sencillo con muchos signos. */
MECA.registrar('textos', 'simbolos-formulas', [
  {
    id: 'sim-25', titulo: 'Media de las notas', longitud: 'corto',
    texto: 'Mis notas: 7,5 + 8 + 6,5 + 9 = 31. Lo divido entre 4 y sale 7,75 de media. Si el último examen vale el doble: (7,5 + 8 + 6,5 + 9 + 9) / 5 = 8 (casi). ¡Subir un punto en una sola nota cambia mucho el resultado final! ¡Bien!'
  },
  {
    id: 'sim-26', titulo: 'Lista del súper', longitud: 'corto',
    texto: 'Lista: 2 kg de patatas (1,10 €/kg), 6 huevos (2,40 €), 1 l de leche (0,95 €) y pan (1,05 €). Total: 2 x 1,10 + 2,40 + 0,95 + 1,05 = 6,60 €. Pago con un billete de 10 € y me devuelven 3,40 €. ¿Cuadra? ¡Perfecto! ¡Genial! ¡Bien!'
  },
  {
    id: 'sim-27', titulo: 'Un temporizador sencillo', longitud: 'medio',
    texto: 'Para hacer un temporizador en código basta con una variable: segundos = 60; mientras (segundos > 0) { mostrar(segundos); segundos = segundos - 1; }. Cuando llega a cero, el bucle termina y aparece el mensaje "¡Tiempo!". Es una idea simple, pero se parece mucho a los relojes de cocina: cuenta hacia atrás, resta de uno en uno y avisa al final. Si quieres minutos, divide entre 60 con el operador "/" y usa el resto con "%". Programar es, en el fondo, dar instrucciones muy claras, una detrás de otra, sin dejar nada a la imaginación.'
  },
  {
    id: 'sim-28', titulo: 'Porcentaje de batería', longitud: 'corto',
    texto: 'Mi móvil marca el 45 % de batería y gasta un 5 % cada hora. Entonces: 45 / 5 = 9 horas de duración. Si lo pongo en ahorro de energía y gasta un 3 %, aguantaría 45 / 3 = 15 horas. ¡Mucho mejor para un viaje largo! ¡Genial!'
  },
  {
    id: 'sim-29', titulo: 'Contraseña segura', longitud: 'medio',
    texto: 'Una buena contraseña mezcla letras mayúsculas y minúsculas, números y símbolos: por ejemplo, "Tr3n-Azul#47!" cumple casi todo. Evita datos personales, como tu fecha de nacimiento o el nombre de tu mascota, porque son fáciles de adivinar. Y no repitas la misma clave en dos sitios: si alguien la descubre, podría entrar en todas tus cuentas. Un truco útil es crear una frase larga, como "Mi gato duerme 14 horas @ día", y quedarte con las iniciales y los números. Así tendrás una clave larga y fácil de recordar.'
  },
  {
    id: 'sim-30', titulo: 'Velocidad media del viaje', longitud: 'corto',
    texto: 'Recorrimos 240 km en 3 h. La velocidad media es v = d / t = 240 / 3 = 80 km/h. Con una parada de 30 min, el viaje total fue de 3,5 h, y la media baja a 240 / 3,5 = 68,6 km/h aproximadamente. ¡Las paradas también cuentan!'
  },
  {
    id: 'sim-31', titulo: 'Una receta en cantidades', longitud: 'medio',
    texto: 'Receta para 4 personas: 300 g de arroz, 600 ml de caldo, 1/2 cebolla y 2 cucharadas (30 ml) de aceite. Si vienen 6 invitados, multiplico todo por 1,5: 450 g de arroz, 900 ml de caldo, 3/4 de cebolla y 45 ml de aceite. Es un cálculo sencillo, pero conviene repasarlo antes de empezar, porque si falta caldo, el arroz queda seco; y si sobra, parece una sopa. ¡Anota siempre las cantidades en un papel! Con las especias ocurre lo mismo: 1 cucharadita (5 ml) para 4 personas, y 1,5 para seis. Los números mandan en la cocina más de lo que parece.'
  },
  {
    id: 'sim-32', titulo: 'Coordenadas en el mapa', longitud: 'corto',
    texto: 'En el plano de la ciudad, el museo está en (3, 5) y la estación en (8, 5). Como tienen la misma coordenada y, solo cambia x: la distancia es |8 - 3| = 5 manzanas. Si quiero ir de (3, 5) a (6, 9), cuento 3 + 4 = 7 pasos. ¡Un mapa es un cuadro de números!'
  },
  {
    id: 'sim-33', titulo: 'Un formulario de registro', longitud: 'medio',
    texto: 'Para registrarte en la web debes rellenar: nombre (obligatorio), correo con "@" y un punto, y una clave de 8 caracteres como mínimo. El sistema comprueba que el correo contiene "@" con una condición: si (correo.incluye("@") && clave.longitud >= 8) { aceptar(); } si no { error("Revisa los datos"); }. Así evita registros incompletos. Después de aceptar, llega un mensaje de bienvenida y puedes entrar con tu usuario y tu contraseña. Es un mecanismo muy habitual en cualquier página, y se escribe en pocos segundos si conoces bien los símbolos.'
  },
  {
    id: 'sim-34', titulo: 'Interés de una hucha', longitud: 'corto',
    texto: 'Si meto 200 € en una hucha con un 2 % de interés anual, al cabo de un año tendré 200 x 1,02 = 204 €. Al segundo año, 204 x 1,02 = 208,08 €. Poco a poco crece, y cuanto antes empiezas, más se nota. ¡La paciencia también suma!'
  },
  {
    id: 'sim-35', titulo: 'Horarios y minutos', longitud: 'medio',
    texto: 'El tren sale a las 08:45 y llega a las 11:20. Para saber cuánto dura, resto: 11:20 - 08:45 = 2 h 35 min, o sea, 155 minutos. Si hay un retraso de 12 min, llegaría a las 11:32. Y si quiero estar en la estación 20 min antes de la salida, debo llegar a las 08:25. Con estas cuentas pequeñas se organiza un día entero, sin sustos ni carreras de última hora por los andenes. Y si el tren llega con 12 min de adelanto, tengo 12 min más para tomar un café (1,80 €) en la estación mientras espero a mi hermana, que viene con maletas pesadas y siempre con prisas.'
  },
  {
    id: 'sim-36', titulo: 'Rebajas dobles', longitud: 'corto',
    texto: 'Una chaqueta cuesta 80 €. Primero la rebajan un 25 %: 80 x 0,75 = 60 €. Luego aplican un 10 % extra: 60 x 0,90 = 54 €. Total: 54 €, es decir, un 32,5 % menos que el precio inicial, no un 35 %. ¡Ojo con sumar porcentajes!'
  },
  {
    id: 'sim-37', titulo: 'Un programa de bienvenida', longitud: 'medio',
    texto: 'Imagina un programa que saluda según la hora: si (hora < 12) { decir("Buenos días"); } si no si (hora < 20) { decir("Buenas tardes"); } si no { decir("Buenas noches"); }. Con tres líneas y algunas llaves, el ordenador sabe cómo saludar. Los signos "<" y "{" son pequeños, pero sin ellos nada funciona; basta olvidar un paréntesis para que el programa se queje con un mensaje de error muy serio. Cada línea del programa se ejecuta en orden, de arriba abajo, y por eso conviene revisar con calma el significado de todos los símbolos antes de probar el resultado.'
  },
  {
    id: 'sim-38', titulo: 'La obra del salón', longitud: 'largo',
    texto: 'Queremos pintar el salón. Mide 5 m de largo, 4 m de ancho y 2,5 m de alto. Las paredes suman: 2 x (5 x 2,5) + 2 x (4 x 2,5) = 25 + 20 = 45 m². Restamos la puerta (2 m²) y la ventana (1,5 m²): 45 - 3,5 = 41,5 m². Un bote de pintura cubre unos 12 m² por mano, y queremos dar 2 manos: 41,5 x 2 = 83 m², que son 83 / 12 = 6,9 botes. Compraremos 7. Si cada bote cuesta 18,50 €, el gasto será 7 x 18,50 = 129,50 €. Añadimos 15 € de rodillos y cinta: 144,50 € en total. Si dividimos entre 3 hermanos, tocamos a 48,17 € cada uno (aproximadamente). Anotamos todo en una hoja con columnas: concepto, cantidad, precio y subtotal. Así, cuando la obra termine, podremos comprobar que el presupuesto se cumplió, y que no se nos olvidó ningún detalle, como el papel de periódico para el suelo. Cada cifra de la hoja nos recuerda que organizar los números antes de empezar ahorra dinero, tiempo y discusiones entre hermanos. Cuando terminamos, la suma coincidió casi al céntimo con lo gastado, y celebramos el resultado con una tarta de 12 € (6 raciones de 2 €).'
  },
  {
    id: 'sim-39', titulo: 'Un día de tormenta', longitud: 'corto',
    texto: 'Vimos un rayo y contamos 6 segundos hasta el trueno. El sonido viaja a unos 340 m/s, así que la tormenta estaba a 6 x 340 = 2.040 m, algo más de 2 km. Si el intervalo baja a 3 s, el peligro estará a 1 km. ¡Mejor entrar en casa!'
  },
  {
    id: 'sim-40', titulo: 'Fracciones de pizza', longitud: 'largo',
    texto: 'Pedimos dos pizzas: una cortada en 8 trozos y otra en 6. Ana come 3/8 de la primera, Luis come 2/8 y yo me quedo con el resto: 8/8 - 3/8 - 2/8 = 3/8. De la segunda, mi hermana toma 1/6, y mis padres 2/6 cada uno: 1/6 + 2/6 + 2/6 = 5/6, así que sobra 1/6. Entre las dos pizzas queda 3/8 + 1/6, y para sumarlas busco un denominador común: 24. Entonces 3/8 = 9/24 y 1/6 = 4/24, y la suma es 13/24. Dicho de otra forma, queda algo más de media pizza. Al principio parecía un lío, pero con denominadores iguales todo encaja como las piezas de un puzle. Para celebrarlo, partimos lo que quedaba en 13 trozos pequeños de 1/24 y cada uno de la familia se comió el suyo, comprobando con una sonrisa que las matemáticas también saben a queso y a tomate. Después apuntamos en una libreta: total = 14 trozos, comidos = 1, sobrantes = 13. ¡Cuentas claras! Mi madre dijo que, si alguna vez dudo con las fracciones, solo tengo que dibujar un círculo y colorear las partes, porque ver un trozo de pizza ayuda mucho más que repetir una regla de memoria. Tiene toda la razón del mundo.'
  },
  {
    id: 'sim-41', titulo: 'Una agenda en la nube', longitud: 'largo',
    texto: 'Mi agenda en línea guarda cada cita como un registro: {fecha: "12/05", hora: "17:30", lugar: "Sala 3", aviso: true}. Si activo el aviso, recibo una alerta 15 min antes. También puedo buscar con filtros: lugar = "Sala 3" AND fecha >= "10/05". Los signos "{", ":" y "=" parecen difíciles al principio, pero se vuelven naturales cuando los tecleas cada día en tu trabajo o en tus estudios. El mismo sistema permite ordenar las citas por fecha con una instrucción como ordenar(citas, "fecha"), y filtrar las que tienen aviso con citas.filtrar(c => c.aviso === true). Cada vez que añado una cita nueva, el programa suma 1 al contador total: total = total + 1. Si quiero saber cuántas citas hay en una semana, uso un bucle que recorre la lista y cuenta solo las que cumplen la condición. Lo más curioso es que, aunque parece complicado, todo se reduce a pocos símbolos que se repiten una y otra vez. Con práctica, los dedos los encuentran solos, y el teclado deja de ser un obstáculo para convertirse en una herramienta cómoda y rápida.'
  },
  {
    id: 'sim-42', titulo: 'Un juego de dados', longitud: 'largo',
    texto: 'Lanzo dos dados y quiero saber qué suma es más probable. Hay 6 x 6 = 36 combinaciones posibles. Para sacar 2 solo vale (1,1): 1/36. Para sacar 7 valen (1,6), (2,5), (3,4), (4,3), (5,2) y (6,1): 6/36 = 1/6, o sea, un 16,7 %. Por eso el 7 aparece tanto en los juegos de mesa. Para sacar 12, solo (6,6): 1/36 otra vez. Si repito el lanzamiento 60 veces, espero ver el 7 unas 60 / 6 = 10 veces, aunque en la práctica puede salir 8 o 13. Las probabilidades no prometen nada exacto, solo tendencias. Mi hermano apuesta siempre al 7, y yo al 6 o al 8, que tienen 5/36 cada uno. Después de una hora de partidas, anotamos los resultados en una tabla y comprobamos que, en conjunto, el 7 ganó con diferencia. ¡Un cálculo, un poco de paciencia y mucha risa! Al final, la lección fue clara: los números no adivinan el futuro, pero ayudan a elegir mejor cuando juegas. Y si pierdes, siempre puedes echar la culpa a los dados, que nunca se enfadan. Por cierto, mi abuela jura que su dado de madera da más seises, pero nunca lo hemos podido demostrar con números.'
  }
]);
