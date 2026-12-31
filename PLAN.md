# Mi mecanografía · Plan por fases

Plan de trabajo para convertir la v1 (un test de velocidad en un solo `index.html`) en una web personal de mecanografía en español, con perfiles, temas, examen, fallos, evolución con objetivos, aprendizaje desde cero e historias ramificadas.

Estado actual: **proyecto completo y publicado** (14/12/2026): fases 1, 2 y 3 y banco de textos ampliado. Ampliación nocturna del 14-15/12 (ver tabla más abajo).

### Resumen de lo hecho
- 10 minijuegos (Salta rocas, Burbujas, Cangrejos, Pesca, ¿Qué tecla es?, Eco, Al compás, Contrarreloj, Carriles, Escalada).
- 20 temas con 126 textos originales (6 por tema y 9 en Real Zaragoza y Perros), añadidos por tandas en orden de prioridad (archivos `data/textos/<tema>.js`, `<tema>-2.js` y `<tema>-3.js`).
- 5 historias ramificadas (fútbol, perros, montaña, relojería, pádel), cada una con 2 decisiones por camino y 4 finales.
- Iniciación: 26 lecciones de 6 ejercicios (4 escritas a mano y 22 generadas), con el avance guardado tras cada ejercicio; Intermedio: 6 niveles, Avanzado: 6 niveles.

### Pendiente o posibles mejoras
- Más historias ramificadas para temas que aún no tienen la suya (música, moda, videojuegos, cine).
- Escribir a mano las lecciones 5-26 de Iniciación si las generadas se quedan cortas.
- Ajustar los umbrales de objetivos (data/config.js) cuando haya datos reales de uso.
- Recordatorio periódico para exportar los datos.
- **HECHO el 18/12/2026 (§34).** ~~Idea de Oscar (18/12/2026, solo anotada): explicar en la web por qué merece la pena aprender técnica correcta aunque ya escribas rápido sin ella.** Argumentos: sin técnica el techo suele estar en 40-55 ppm y con técnica en 60-80 o más; menos errores, ritmo más constante y menos cansancio. Y el ahorro de tiempo: subir 20 ppm ahorra unos 8 min por cada 1.000 palabras (~25 min al día escribiendo 3.000 palabras, unas 90-150 h al año). Sitios posibles: la bienvenida o la prueba de nivel inicial, la pantalla de resultados, o la intro de las lecciones. Va junto a la idea ya anotada de «mostrar cuánto tiempo ahorras al mejorar tu velocidad».~~
- **Idea de Oscar (18/12/2026, solo anotada): reducir el número de pestañas** (con el Pase eran 12; quitar 2 metiendo unas dentro de otras). Propuestas: A) Fallos dentro de Entrenador personal y Examen dentro de Práctica; B) Minijuegos dentro de Aprender y Crea historias dentro de Práctica. Ya hecha una: Crea historias dentro de Práctica (§33); falta otra.
- **Pase de retos (18/12/2026): PUBLICADO como pase semanal (§35)** con el sí de Oscar (ese día por la noche).

### Ampliación nocturna (14-15/12/2026): qué se añadió y cómo quitar cada cosa
Cada función va en su propio commit y en archivos separados. Para quitar una, basta con revertir su commit (`git revert <commit>`) o seguir los pasos de su línea.

| Función | Archivos | Commit | Cómo quitarla a mano |
|---|---|---|---|
| Bienvenida de vuelta «Buenas noches, Nombre» y la ruta de bienvenida ya no pide otra vez el nombre | `js/vistas/hola.js`, `js/app.js` | 1d686fc | Borrar `hola.js`, su línea en `js/datos.js` y el bloque «hola» de `MECA.arrancar` |
| Tu pulpo: experiencia, niveles, títulos y armario (colores, gorros, gafas, complementos) | `js/avatar.js`, `data/avatar.js`, `css/app.css` (bloque «Tu pulpo») | 1d686fc | Borrar los dos archivos y sus líneas en `js/datos.js` y `data/indice.js` (el resto comprueba si existe `MECA.avatar`) |
| Manos sobre el teclado (desactivada por defecto) y manos finas con uñas | `js/manos.js`, `css/teclado.css` (bloque final) | e6852df | Borrar `manos.js` y su línea en `js/datos.js` |
| 6 minijuegos nuevos: Burbujas, ¿Qué tecla es?, Eco, Al compás, Pesca de palabras, Contrarreloj; sala Aprender › Minijuegos; juegos dentro de las lecciones | `js/juegos/*.js`, `js/vistas/juegos.js`, `css/juegos.css` (bloque final), `data/lecciones/ini-01..04.js` | 7dac61d | Borrar el archivo del juego y su línea en `js/datos.js`; las lecciones lo saltan si no existe (las 4 a mano lo nombran: quitar esa línea) |
| Reto del día con +50 XP | `js/retos.js` | aaf8205 | Borrar el archivo y su línea en `js/datos.js` |

Decisiones tomadas (lo más simple):
- Se abre la bienvenida de vuelta cada vez que se carga la web en Inicio (o en un marcador antiguo a `#/bienvenida`). Intro entra a Inicio. Si el navegador es otro (o la web añadida a la pantalla de inicio del móvil, que guarda aparte), no hay datos y sí se pide el nombre: es inevitable sin cuentas; para pasar los datos, exportar e importar.
- Saludo según la hora: buenos días de 6 a 14 h, buenas tardes de 14 a 21 h, buenas noches el resto.
- La experiencia se calcula con lo ya guardado (cuenta lo practicado antes). Nivel N+1 cuesta 150 × N XP. Lo desbloqueado no se pierde aunque baje la racha.
- Manos: el vídeo de referencia no se pudo reproducir con sonido; solo se vieron fotogramas sueltos (manos translúcidas sobre el teclado que estiran el dedo hacia la tecla). Se hizo con dibujo propio. Estilo automático por el nombre (lista de nombres + terminación en -a); se puede fijar a mano en Perfil.
- Los minijuegos de la sala registran sesión (cuentan para la racha y la evolución) si hay al menos 10 pulsaciones.

### Modo de fallo «frenar al segundo fallo», de serie (15/12/2026, 15:45)
Pedido por Oscar a partir de un vídeo de otra web: si te comes un espacio y sigues escribiendo, antes salía mal toda la palabra.
- **Cómo funciona** (`js/motor.js`, `FALLO`): el primer error se marca en rojo y el cursor avanza. Si la tecla siguiente también es incorrecta, no avanza hasta pulsar la correcta; la letra pulsada aparece un instante en rojo bajo el cursor (`.c.mal::after` en `css/app.css`). Esas pulsaciones bloqueadas no suman errores: la precisión cuenta solo el primero. El retroceso sigue funcionando para corregir.
- **Ajuste**: Perfil y ajustes › Más ajustes de escritura › «Al equivocarte» (clave `modoFallo` en ajustes: `segundo` de serie, `parar` = el antiguo «Parar en cada error», `seguir` = avanzar siempre). Sustituye a la casilla «Parar en cada error».
- **Datos guardados**: perfiles sin `modoFallo` pasan a `segundo`, salvo los que tenían marcada «Parar en cada error», que quedan en `parar` (`MECA.alm.ajustes()`).
- **Dónde aplica**: Práctica, Historias, Fallos, Intermedio, Avanzado, Examen y pruebas de nivel (en Examen y pruebas, `parar` se convierte en `segundo` para no frenar el examen). Las lecciones de Iniciación siguen parando en cada error, como antes. Los minijuegos tienen su propia lógica y no cambian.
- **Cómo quitarlo**: en `js/almacen.js` poner `modoFallo: 'seguir'` por defecto y quitar la línea de migración.

### Lecciones más cortas, sin «Al compás» y avance guardado (15/12/2026, 15:00)
Pedido por Oscar: la lección de F y J se le hacía larga (10 ejercicios), «Al compás» le marea y al cerrar a mitad de lección perdía lo hecho. Los datos guardados se conservan: el progreso de lecciones (`progreso`) no cambia de formato y solo se añade la clave por perfil `enCurso` (se exporta, se importa y se borra con el resto).

| Cambio | Archivos | Commit | Cómo quitarlo a mano |
|---|---|---|---|
| **«Al compás» fuera de lo obligatorio**: no sale en ninguna lección de Iniciación ni en el reto del día. Sigue en la sala de Minijuegos | `js/vistas/iniciacion.js` (`ROT`), `data/lecciones/ini-01.js`, `ini-03.js`, `js/retos.js` (`JUEGOS`) | 0bee8ef | Volver a poner `'ritmo'` en `ROT` y en `JUEGOS` |
| **6 ejercicios por lección** en las 26 de Iniciación (antes 8 a 11): Carriles con las teclas de la lección, 3 minijuegos en rotación, una práctica de palabras y el repaso. Las 4 escritas a mano recortadas igual. La de tildes tiene 4 (no admite minijuegos de letras). Las explicaciones y «pulsa la tecla 3 veces» no cuentan como ejercicio | `js/vistas/iniciacion.js` (`generar`), `data/lecciones/ini-01…04.js` | 0bee8ef | Revertir el commit |
| **Auditoría de minijuegos rehecha**: la rotación avanza 3 puestos por lección sobre 8 juegos (incluida Escalada), así se reparten parejos. En toda Iniciación: Carriles 25, Escalada 12, ¿Qué tecla es? 10, Pesca 10, Burbujas 9, Contrarreloj 9, Eco 9, Salta rocas 9, Cangrejos 8, Al compás 0 (antes: carriles 25, escalada 25, cangrejos 13, burbujas 12, pesca 11, contrarreloj 11, rocas 11, memoria 9, eco 8, al compás 8). Total de ejercicios: 154 (antes 211) | `js/vistas/iniciacion.js` | 0bee8ef | — |
| **El avance se guarda tras cada ejercicio** (y tras cada explicación): justo al terminar un minijuego o una práctica, sin esperar a pulsar «Continuar». Al volver a la lección aparece «Seguimos donde lo dejaste: llevas X de 6 ejercicios» con botón «Empezar de cero»; en el mapa la lección lleva la marca «A medias» y el botón principal pasa a «Seguir: … · X de 6». Si se cierra justo después del último ejercicio, al volver sale directamente la pantalla final con las estrellas. Si la lección cambia de forma en una actualización, se empieza de cero | `js/vistas/iniciacion.js` (`MECA.enCurso`, `guardarAvance`), `js/almacen.js` (`CLAVES`), `css/juegos.css` (`.lec-retoma`, `.lec-medias`) | 0bee8ef | Revertir el commit (la clave `enCurso` sobrante no molesta) |

Probado en Chromium (ordenador 1366×768 y móvil Pixel 7): hacer las explicaciones, las 3 teclas y Carriles en la lección 1, cerrar la pestaña sin pulsar «Continuar» y reabrir → sigue en Burbujas con 1 de 6; «Empezar de cero» vuelve a la intro; lección generada (7) retomada tras recargar; cierre pendiente completa la lección con sus estrellas; el progreso antiguo de otras lecciones se conserva; la sala sigue ofreciendo «Al compás».

### Salta rocas pulido, Minijuegos como pestaña y objetivo de hoy junto al bocadillo (15/12/2026, tarde)
Pedido por Oscar. Los datos guardados se conservan (no hay claves nuevas; la clave `meca2.estadMasAbierto` deja de usarse y no molesta).

| Cambio | Archivos | Commit | Cómo quitarlo a mano |
|---|---|---|---|
| **Salta rocas, salto creíble**: arco real (despega estirado, sube, flota un instante bajo el agua y baja al otro lado con aplastamiento al aterrizar), con sombra en la arena; la duración se ajusta para que la roca pase justo por debajo. Todo el movimiento del pulpo va por JS (antes una animación CSS de choque se quedaba puesta y **tras el primer fallo el pulpo ya no saltaba**: arreglado). Al chocar, la roca se rompe en trozos, el pulpo se tambalea y el juego sigue con las vidas que queden | `js/juegos/rocas.js`, `css/juegos.css` (bloque «Salta rocas») | f0bd4d8 | Revertir el commit |
| **Más variedad de palabras** fuera de las lecciones: desde la sala usa todo el diccionario de la web (palabras comunes + las de los 126 textos) con las letras elegidas; si salen menos de 120 palabras se abre a todas las letras; con «Todas las letras» entran palabras con tilde. Bolsa sin repetir hasta agotarla. En las lecciones sigue usando solo sus letras | `js/juegos/rocas.js` (`bolsaPalabras`), `js/vistas/juegos.js` | f0bd4d8 | Quitar `rocas: { variado… }` en `opciones()` de `juegos.js` |
| **Fondo marino por capas**: agua en degradado, rayos de luz que se mecen, montes lejanos y algas con parallax suave, 3 peces al fondo, burbujas y arena que avanza a la velocidad de las rocas; rocas con 3 formas, brillo y adornos. Colores propios para claro y oscuro (`--sr-*` en `css/base.css`); con «reducir movimiento» el fondo queda quieto | `css/base.css`, `css/juegos.css`, `js/juegos/rocas.js` | f0bd4d8 | Revertir el commit |
| **Salta rocas en las lecciones**: antes no salía en ninguna; ahora entra en la rotación de Iniciación (10 rocas con las letras aprendidas), en la lección 4 y en la de tildes (palabras con tilde). En toda Iniciación: carriles 25, escalada 25, cangrejos 13, burbujas 12, pesca 11, contrarreloj 11, Salta rocas 11, ¿Qué tecla es? 9, eco 8, al compás 8 | `js/vistas/iniciacion.js`, `data/lecciones/ini-04.js` | 185bde4 | Quitar `'rocas'` de `ROT` y las dos líneas de `rocas` |
| **Minijuegos como pestaña propia** en la barra superior (sale del desplegable de Aprender; en móvil, botón «Juegos» junto a «Aprender»). Las lecciones siguen teniendo sus minijuegos | `index.html`, `js/app.js` (`marcarMenu`), `css/app.css` | 0f44efb | Volver a poner el enlace dentro de `#aprMenu` |
| **Objetivo de hoy junto al bocadillo de Octavio** en Inicio (y no arriba con el nombre); en las demás pestañas sigue en la cabecera | `js/vistas/inicio.js`, `js/app.js` (`refrescarCabecera`), `css/app.css` (`.ini-bur`) | 0f44efb | Revertir el commit |
| **«Más estadísticas» al final** de Evolución › Gráficas y datos, como un «Leer más» cerrado al entrar | `js/vistas/evolucion.js`, `js/vistas/estad-mas.js`, `css/app.css` | 0f44efb | Volver a pasar `.tiles` a `montar()` |

### Estadísticas, aciertos en verde, aprendizaje guiado, Octavio con vida y Salta rocas (15/12/2026, mediodía)
Pedido por Oscar. Cada bloque va en su commit; para quitar uno basta con `git revert <commit>` o seguir su línea. Los datos guardados se conservan: solo se añaden claves nuevas (`lentitud`, `mascota`) y ajustes nuevos con valor por defecto; nada se borra ni se renombra.

| Cambio | Archivos | Commit | Cómo quitarlo a mano |
|---|---|---|---|
| **Más estadísticas** en Evolución › Gráficas y datos, en una carpeta desplegable (recuerda si la dejaste abierta): mejor racha y calendario de 20 semanas, esta semana frente a la anterior, récords de velocidad y precisión por tema, teclas más lentas y dedos que más fallan con su evolución semanal, récords y partidas de cada minijuego, tiempo medio por sesión, sesiones por día, mejor hora y hora más usada | `js/vistas/estad-mas.js`, `js/motor.js` y `js/estadisticas.js` (tiempo por tecla, clave `lentitud`), `css/app.css` (bloque «Más estadísticas») | 804ffdd | Borrar `estad-mas.js`, su línea en `js/datos.js` y las dos líneas de `MECA.estadMas` en `js/vistas/evolucion.js` |
| **Letras acertadas en verde con fondo verde claro** y erróneas en rojo con fondo rojo (como la captura), con marca extra en los errores (subrayado) para no depender solo del color; en modo ciego no se marca nada | `css/base.css` (variables `--t-*`), `css/app.css` (zona de escritura) | 5da08aa | En Perfil › Aspecto: estilo «Clásico» o revertir |
| **Aspecto del texto totalmente personalizable** en Perfil y ajustes, con vista previa y «Restablecer»: color y fondo (con intensidad) de acertadas y erróneas, marca extra (subrayado, ondulado, tachado o ninguna), cursor y su color, color de la letra actual y de las pendientes, tipografía (5, entre ellas una muy legible), tamaño, espacio entre letras y fondos separados; 3 estilos rápidos (con fondos, clásico, alto contraste). Colores en «auto» siguen el modo claro/oscuro | `js/aspecto.js`, `js/vistas/perfil.js`, `css/app.css` (bloque «Aspecto del texto») | 5da08aa | Borrar `aspecto.js`, su línea en `js/datos.js`, la llamada en `aplicarAjustes` y el panel en `perfil.js` |
| **Quien empieza de cero va directo a Aprender** (sin pruebas de nivel) y, si va a Historias o Práctica antes de terminar Iniciación, como mucho cada 3 días sale un aviso amable con «Ahora no» y «No volver a mostrar». **Aprender destacado** en el menú (color de acento, enlace directo, etiqueta «Empieza aquí» para perfiles nuevos y botón visible en móvil) | `js/consejo-aprender.js`, `js/vistas/bienvenida.js`, `index.html` (menú), `css/app.css` (bloque «Aprender destacado») | 5da08aa | Borrar `consejo-aprender.js`, su línea en `js/datos.js` y la llamada en `js/app.js`; el menú vuelve a ser el desplegable de antes con el `index.html` anterior |
| **Objetivo diario de tiempo**: por defecto es el objetivo semanal ÷ 7 (redondeado hacia arriba); se puede poner a mano o quitar en Evolución › Objetivos y en Perfil. En Inicio, tarjeta «Hoy» con anillo y barra; el anillo de la cabecera muestra lo de hoy; aviso al cumplirlo | `js/metas.js` (`diario`, `tarjetaHoy`, `selectorDiario`), `js/app.js`, `js/vistas/inicio.js` | 5da08aa | Revertir su commit |
| Minijuego **Salta rocas**: el pulpo nada por el mar; cada roca lleva una palabra y al escribirla entera la salta. 3 vidas, empieza lento y acelera con cada roca, puntos y récord. Usa las letras elegidas en la sala (pulido por la tarde, ver arriba) | `js/juegos/rocas.js`, `css/juegos.css` (bloque final), `js/vistas/juegos.js` | f3e7034 | Borrar el archivo, su línea en `js/datos.js` y `'rocas'` de la lista `ORDEN` |
| **Guía de Octavio en Inicio**: bocadillo con la ruta por etapas (técnica → 95 % precisión → 25 → 35 → 45 → 60 → 75 ppm) y el consejo que toca según tus datos (minutos que faltan hoy, teclas débiles o lentas, examen pendiente, meseta, historia a medias, Avanzado…), con «Otro consejo». Principiantes: la siguiente lección | `js/guia.js`, `js/vistas/inicio.js`, `css/app.css` (bloque «Bocadillo») | 9b3aa6b | Desactivar en Perfil, o borrar `guia.js` y su línea en `js/datos.js` |
| **Octavio con vida** (estilo mascota virtual): contento con el objetivo diario cumplido, un poco triste desde las 19:00 si no, fiesta con confeti 3 días tras lograr el objetivo semanal o mensual, polvo a los 3 días sin entrar y telarañas a los 7 (se limpia al pulsarlo o al practicar), dormido con gorro de 23:00 a 7:00 (se despierta al pulsarlo) | `js/mascota.js`, `js/pulpo.js` (caras triste y dormido), `js/avatar.js`, `css/app.css` (bloque «Octavio con vida») | 9b3aa6b | Desactivar en Perfil («Pulpo con vida»), o borrar `mascota.js` y su línea en `js/datos.js` |

Ideas tipo mascota virtual añadidas por mi cuenta (todas en `js/mascota.js`, se apagan con «Pulpo con vida»):
- Mimos: al pulsar el pulpo salen corazones y dice una frase.
- Necesidades a la vista bajo el pulpo: energía (minutos de hoy), limpieza y alegría (racha y objetivos).
- Regalos por racha a los 3, 7, 14, 30, 60 y 100 días: +30 a +400 XP para el pulpo.
- Gorro de fiesta el día que el perfil cumple años.
- Reacción del pulpo al terminar un texto o examen (orgulloso con mucha precisión, consejo amable si hubo muchos fallos).
- La bienvenida de vuelta usa la frase del pulpo (telarañas, sueño, fiesta…).

Decisiones tomadas (lo más simple):
- El minuto de hoy cuenta el tiempo escribiendo (sesiones), igual que el objetivo semanal.
- «Teclas más lentas» se mide desde hoy (antes no se guardaba el tiempo por tecla); hasta tener datos sale un aviso.
- El tono nunca castiga: no se pierde nada por no entrar, la tristeza solo aparece a última hora y siempre con una propuesta.
- La etiqueta «Empieza aquí» aparece en perfiles que empiezan de cero o tienen menos de 14 días y aún no escriben a 25 ppm, hasta terminar Iniciación.

### Más juego, objetivos de semana y mes, y uso (15/12/2026)
Cambios pedidos por Oscar tras probar la primera lección. Cada bloque va en su commit.

| Cambio | Archivos | Cómo quitarlo |
|---|---|---|
| Burbujas más rápidas (antes tardaban 8-11 s en subir; ahora unos 5 s y se aceleran) y en Escalada la última letra se pone en verde antes del salto | `js/juegos/burbujas.js`, `js/vistas/juego-escalada.js` | Revertir su commit |
| Nuevo minijuego **Cangrejos** (asoman con una letra y hay que atraparlos antes de que se escondan) | `js/juegos/cangrejos.js`, `css/juegos.css` (bloque final) | Borrar el archivo y su línea en `js/datos.js` |
| Lecciones de Iniciación con más minijuegos y menos ejercicio repetido: la 1 pasa de 4 a 7 juegos y los textos de práctica son la mitad; las generadas llevan 2 juegos más; burbujas y cangrejos van más rápido en cada lección | `data/lecciones/ini-01..04.js`, `js/vistas/iniciacion.js` | Revertir su commit |
| Perfil nuevo: tras nombre y temas, **2 pruebas de 1 minuto** y después elegir objetivos (se puede saltar con «Ahora no») | `js/vistas/prueba.js`, `js/vistas/bienvenida.js`, `js/app.js` | Borrar `prueba.js` y su línea en `js/datos.js` |
| **Objetivo de la semana y del mes**: fácil, medio, difícil o personalizado; piden llegar a unas palabras por minuto y practicar unos minutos. «Fácil» por defecto. Al conseguirlos el pulpo gana 80 / 250 XP. Se ven en Inicio y en Evolución › Objetivos; el anillo de la cabecera muestra los minutos de la semana | `js/metas.js`, `js/avatar.js`, `js/app.js` | Borrar `metas.js` y su línea en `js/datos.js` |
| **Evolución por pestañas**: Resumen (sin gráficas, con logros), Objetivos, **Uso** (tiempo en la web total, hoy, semana, 30 días, gráfica de 14 días y desglose día a día por semanas) y Gráficas y datos (lo de antes). El plan con fecha de antes sigue en Objetivos, plegado | `js/vistas/evolucion.js`, `js/uso.js`, `js/graficas.js` | Borrar `uso.js` y su línea en `js/datos.js` |
| Inicio y menús más compactos y con menos números: Inicio cabe en una pantalla de portátil (pulpo, botón de lo siguiente, objetivos, reto y 8 accesos pequeños); bandas, títulos y tarjetas más pequeños en Iniciación, Minijuegos, Historias y Práctica; el pie ya no explica fórmulas (ahora están en Gráficas y datos) | `js/vistas/inicio.js`, `css/app.css` (bloque «Más compacto»), `css/juegos.css`, `index.html` | Revertir su commit |

Decisiones tomadas (lo más simple):
- La velocidad del objetivo cuenta la mejor sesión del periodo de 20 s o más con un 85 % de precisión o más (examen, práctica, historia, fallos, niveles); no cuentan lecciones ni minijuegos. Los minutos cuentan todo lo practicado.
- Propuestas según tu nivel (media de las 2 pruebas o de las últimas sesiones): semana +4 %/+10 %/+16 % (mínimo +1/+2/+4 palabras) y 30/60/100 min; mes +12 %/+25 %/+40 % (mínimo +3/+6/+10) y 120/240/400 min.
- Los perfiles que ya existían no hacen las pruebas: en Inicio les sale «Ponte un objetivo». Sus datos (sesiones, plan con fecha, pulpo…) se conservan tal cual.
- Uso: cuenta de 15 en 15 s mientras la pestaña está visible y ha habido actividad en los últimos 2 min. Los días anteriores al 15/12 se estiman con el tiempo de las sesiones (marcados con *). Se exporta e importa con el resto.
- Las pruebas de nivel se guardan como exámenes de 1 min (marcadas `prueba: true`).
- Para crear el plan con fecha ahora bastan 2 sesiones (antes 3).

### Texto, teclado entero y manos a la vez en pantalla (15/12/2026)
Al escribir solo se veía el teclado y no entero. Ahora:
- El teclado se encoge (o vuelve a crecer) solo para que, desde el título o el texto hasta la leyenda de colores, todo quepa en la ventana bajo el menú fijo. Se recalcula al cambiar el tamaño de la ventana, al activar o quitar las manos y al cambiar lo de encima. Las letras de las teclas escalan con el teclado. Mínimo 300 px de ancho.
- Al pulsar la primera tecla, si el bloque no se ve entero, la página baja sola hasta dejar el título justo bajo el menú.
- Las manos sobre el teclado reservan debajo el sitio exacto que ocupan (antes 64 px fijos) y se recolocan bien si el teclado cambia de tamaño mientras se escribe.
- En las lecciones el teclado solo se encoge en las pantallas de teclear (no en las explicaciones) y, si están activadas las manos sobre el teclado, se ocultan las manos guía de debajo porque repiten lo mismo.
- Se mantienen los colores por dedo, el mapa de fallos, las casillas (siguen siendo de 44 px en pantallas táctiles) y la leyenda.
- Probado con Chromium a 1920×1080, 1366×768, 1280×720, 1024×768, 768×1024 y 390×844, en Práctica, ejercicios rápidos, lecciones y minijuegos.
- Archivos: `js/teclado.js` (bloque «Encaje en pantalla»), `css/teclado.css`, `js/manos.js`, `js/app.js` (escenario), `js/motor.js` (una línea), `js/vistas/iniciacion.js`, `js/vistas/juegos.js`. Para quitarlo: revertir su commit, o pasar `encajar: false` a `MECA.Teclado`.

### Sonidos opcionales (15/12/2026)
Antes había un único interruptor «Sonido de teclas» con pitidos sencillos. Ahora hay un panel **Perfil y ajustes › Sonido** (enlace directo `#/perfil/sonido`):
- **Apagado de serie** (también en perfiles nuevos). Quien ya lo tenía encendido lo conserva. No se tocan ni migran otros datos guardados.
- Volumen de 0 a 100 % (40 % por defecto, con curva suave: suena bajito), botón «Probar» en cada grupo y tres grupos que se pueden callar por separado: **al teclear** (clic al acertar, golpecito grave al fallar), **minijuegos y logros** (acierto, fallo, salto, burbuja que explota, golpe de tambor en Al compás, fanfarria al terminar) y **voz de Octavio** (blub al hacerle mimos, burbujas al limpiarlo, bostezo al despertarlo, melodía al terminar un texto según cómo haya ido, al subir de nivel y con los regalos).
- Tres estilos de clic: suave, máquina de escribir y gota de agua.
- Todo se genera con Web Audio API en el navegador: sin archivos de audio ni derechos de autor.
- Navegador: no suena nada hasta el primer clic o tecla (regla de autoplay); se calla si la pestaña está oculta. Accesibilidad: el sonido nunca es la única señal (todo sigue viéndose), controles con etiqueta y el volumen anuncia el porcentaje.
- Latencia: un único `AudioContext` en modo `interactive`, ajustes en caché (no se lee el almacenamiento en cada tecla), ruido precalculado; cada sonido de tecla cuesta unos 0,1 ms.
- Probado con Chromium a 1366×768 y Pixel 7: apagado por defecto, activar, probar, escribir en Práctica (20 sonidos para 10 teclas: clic + cuerpo), grupo de teclas callado y volumen 0 sin sonido, todas las melodías sin errores y las sesiones guardadas intactas.
- Archivos: `js/sonido.js` (reescrito), `js/vistas/perfil.js` (panel), `js/almacen.js` (valores por defecto `sVol`, `sTeclas`, `sJuegos`, `sPulpo`, `sTipo`), `css/app.css` (bloque «Sonido»), y una línea en `js/mascota.js`, `js/avatar.js`, `js/juegos/burbujas.js`, `js/juegos/ritmo.js`, `js/vistas/iniciacion.js`. **Para quitarlo**: revertir su commit (vuelve el interruptor antiguo), o para silenciarlo del todo sin tocar nada más, dejar `puede()` en `js/sonido.js` devolviendo siempre `false`.

### Modo claro y oscuro con un botón (15/12/2026)
Antes solo se cambiaba en Perfil y ajustes, y en modo claro casi todo seguía oscuro (cabecera, menú, zona de escribir, teclado, Iniciación, Historias, minijuegos…). Ahora:
- Botón sol/luna en la cabecera, en todas las pantallas (en móvil solo el icono). Un clic alterna claro ↔ oscuro y se recuerda en el navegador y en el perfil.
- «Automático (como el sistema)» sigue en Perfil y ajustes; es lo que hay por defecto y cambia solo si el sistema pasa de claro a oscuro.
- Toda la web sigue el modo: cabecera, menú, bandas, zona de escribir, resultados, teclado (teclas claras con los colores por dedo), manos, mapa de fallos, gráficas, lecciones, historias y minijuegos. Las escenas de agua de los juegos y el pulpo mantienen sus colores en los dos modos.
- Sin destello al cargar: el modo se aplica en `<head>` antes de pintar. Ya no se usa `light-dark()` en el CSS, así que también va en navegadores antiguos (iPhone con iOS anterior a 17.5).
- Un perfil nuevo hereda el modo elegido en el navegador.
- Probado con Chromium a 1280×800 y 390×800 en claro y oscuro: todas las vistas, los 6 minijuegos, escribir con errores, historias, Fallos y Evolución; botón, recarga, cambio del sistema y selector de Perfil.
- Archivos: `js/tema.js` (nuevo), `css/base.css` (variables `--b-*` de las bandas y `--k-*` del teclado, para claro y oscuro), `css/app.css`, `css/juegos.css`, `css/teclado.css` (colores fijos pasados a variables), `index.html` (botón), `js/app.js`, `js/almacen.js`. Para quitar solo el botón: borrar `#temaBtn` de `index.html`.

Web publicada: https://oscarlazaro18.github.io/MI-MECANOGRAF-A/ (GitHub Pages, rama `gh-pages`). El código está en la raíz del repositorio `oscarlazaro18/MI-MECANOGRAF-A`.

### Decisiones de Oscar (14/12/2026)
- Alojamiento: GitHub Pages en el repositorio público.
- Sin objetivo diario de minutos por defecto: el anillo de la cabecera solo aparece con una meta activa o si se eligen minutos en Perfil.
- Mascota: **Octavio**, un pulpo original dibujado en SVG (`js/pulpo.js`); sus ocho tentáculos son los ocho dedos y la punta de cada uno lleva el color de ese dedo.
- Temas (se pueden elegir uno o varios, o mezclar todos), por prioridad para ampliar el banco:
  1. Fútbol (Real Zaragoza · Fútbol español y Liga · Fútbol europeo) y Animales y mascotas (Perros · Animales en general).
  2. Tenis · Pádel y otros deportes · Símbolos y fórmulas.
  3. Series y cine · Música · Viajes y ciudades · Naturaleza y senderismo · Moda y estilo · Salud, deporte y bienestar · Psicología y curiosidades · Historia curiosa · Tecnología y gadgets · Humor y anécdotas · Videojuegos · Ciencia.
- Salud y animales: solo contenido general e historias inventadas, sin consejos médicos ni veterinarios.

### Decisiones tomadas durante la construcción (la opción más simple)
- La web vive en la raíz del repositorio (no en una subcarpeta) para que Pages la sirva directamente.
- 20 temas: «Fútbol» se divide en 3 temas y «Animales y mascotas» en 2 (Perros y Animales en general), agrupados en el perfil.
- Los contadores de teclas se guardan como `[aciertos, fallos]`. Las sesiones de menos de 10 pulsaciones no se guardan.
- Para medir el nivel (objetivos) cuentan Práctica, Examen, Fallos, Avanzado e Historias de al menos 1 minuto (o 20 s si no hay suficientes); las lecciones y minijuegos no cuentan.
- En los textos largos el cronómetro se para solo tras 10 s sin teclear (no cuenta el tiempo de pausa) y con Esc.
- Ejercicios rápidos: «Mis fallos» de la v1 pasa a la sección Fallos; «Mis textos» tiene su pestaña propia.
- Fase 2: las manos guía son dos manos en SVG bajo el teclado y, además, Octavio levanta el tentáculo del dedo que toca. Los minijuegos leen la tecla pulsada (keydown); las teclas que necesitan tecla muerta (tildes, ü, ^) no entran en los minijuegos y se practican con el motor de escritura.
- En las prácticas de las lecciones hay que corregir cada error antes de seguir (modo «parar en error»). Estrellas por precisión: 90 %, 95 % y 98 % (data/config.js).
- La escalada transcurre en un arrecife: Octavio sube de roca en roca hasta la superficie.
- Fase 3: los niveles de Intermedio y Avanzado no se bloquean (se recomienda el siguiente); un nivel se supera con 3 ejercicios aprobados (precisión y, en algunos, ppm mínimos, en los archivos de data/lecciones/).
- Historias: cada tramo tiene unos 450-650 caracteres (unos 2 minutos a 45-60 ppm). No hay pausa extra a mitad de tramo: Esc pausa cuando se quiera y el cronómetro se detiene solo tras 10 s sin teclear. Se eligen con las teclas 1, 2 y 3 o con clic, y se guarda el punto exacto para seguir otro día.
- El código se carga con un cargador (`js/datos.js`) que inserta los scripts en orden; la lista de datos está en `data/indice.js`.
- Inicio de cada ejercicio (arreglo 14/12): ya no hay velo translúcido ni desenfoque. El texto se ve nítido desde el principio, la primera letra lleva el cursor fijo y resaltado y su tecla está marcada en el teclado. El aviso es una franja bajo el texto. La primera pulsación se evalúa con normalidad (el texto ya está a la vista) y el tiempo empieza a contar desde ella. Vale para Práctica, Examen, Iniciación, Intermedio, Avanzado e Historias.

---

## 1. Lo que ya existe y qué se reutiliza

La v1 es `index.html` (≈40 KB, HTML + CSS + JS en un archivo), subida al proyecto el 14/12/2026. En la fase 1 se guardará una copia intacta en `mi-mecanografia/v1/index.html` como referencia.

| Pieza de la v1 | Qué hace | Qué pasa con ella |
|---|---|---|
| Diseño visual | Banda oscura `#15171c`, acento `#f0532d` (con 6 acentos elegibles), Sora + JetBrains Mono, claro/oscuro con `light-dark()`, foco visible, objetivos táctiles de 44 px, `prefers-reduced-motion` | **Se conserva tal cual**: las variables CSS pasan a `css/base.css`. Se añade un selector Auto/Claro/Oscuro (el CSS ya admite `data-theme`, pero no había botón). |
| Motor de escritura | Caja con 3 líneas visibles y desplazamiento, cursor línea/bloque/subrayado, modo «parar en cada error», modo ciego, retroceso por carácter y por palabra, teclas muertas (tildes y diéresis), pruebas por tiempo o por nº de palabras, gráfica de velocidad segundo a segundo | **Se reutiliza** en `js/motor.js`, convertido en componente que reciben Práctica, Examen, Fallos y, más adelante, Avanzado e Historias. Se añade: pausa (en textos largos Esc pausa en vez de reiniciar), barra de progreso del texto y modo «texto completo» (termina al acabar el texto). |
| Teclado ISO español | Teclado en pantalla con Mayús, AltGr, tecla muerta, colores por dedo, marca de teclas guía, resaltado de la siguiente tecla y mapa de fallos | **Se reutiliza** en `js/teclado.js`. Se añade el resaltado de columna del dedo y las manos guía (fase 2). |
| Modos | Palabras, Frases, Tildes y ñ, Números y signos, Código, Mis textos, Mis fallos | Pasan a Práctica como «Ejercicios rápidos». «Mis textos» se mantiene. «Mis fallos» pasa a la sección Fallos (con acceso directo). |
| Listas de palabras y frases | Están dentro del código | Se sacan a `data/palabras.js` (contenido separado del código). |
| Estadísticas | Historial (máx. 1000 sesiones), aciertos/fallos por tecla, racha diaria, objetivo diario de minutos (15 por defecto), mejor marca, media, gráfica SVG, tabla de últimas sesiones | Se reutilizan y se amplían en Evolución. El objetivo diario deja de tener valor por defecto (ver §5 y decisiones abiertas). |
| Datos | `localStorage` con claves `meca.settings`, `meca.hist`, `meca.keys`, `meca.custom` | Se migran al primer perfil (ver §3). Las claves antiguas no se borran. |
| Exportar | Solo copia el JSON al portapapeles | Se sustituye por **exportar a archivo e importar desde archivo**. |

Detalles de la v1 que se corrigen de paso: el resultado dice «pulsaciones de palabra por minuto» (pasa a «palabras por minuto»), y la fecha del día se guarda sin ceros (`2026-1-5`), lo que se normaliza a `2026-01-05` al migrar.

---

## 2. Estructura de archivos

Web **estática, sin servidor, sin paso de compilación y sin dependencias**. Se abre con doble clic en `index.html` y también desde un alojamiento estático (para compartirla por enlace).

```
mi-mecanografia/
├── index.html              ← cascarón: cabecera, menú fijo, <main> y la lista de <script>
├── PLAN.md                 ← este plan y el seguimiento
├── COMO-AMPLIAR.md         ← guía corta para añadir temas, textos, lecciones e historias
├── v1/index.html           ← copia intacta de la versión original
├── css/
│   ├── base.css            ← variables, tipografía, claro/oscuro (sacado de la v1)
│   ├── componentes.css     ← botones, chips, tarjetas, menú, diálogos
│   ├── teclado.css
│   └── vistas.css          ← estilos propios de cada sección
├── js/
│   ├── app.js              ← arranque y enrutador por almohadilla (#/practica, #/examen…)
│   ├── datos.js            ← registro de contenido MECA.registrar() y cargador de data/
│   ├── almacen.js          ← perfiles, localStorage, migración, exportar e importar
│   ├── motor.js            ← motor de escritura
│   ├── teclado.js          ← teclado ISO español, dedos, resaltado, mapa de fallos
│   ├── estadisticas.js     ← ppm, precisión, agregados por tecla/fila/semana, combinaciones y palabras falladas
│   ├── objetivos.js        ← motor de objetivos (§5)
│   ├── graficas.js         ← gráficas SVG sin librerías
│   ├── sonido.js           ← sonidos con Web Audio (sin archivos de audio)
│   └── vistas/
│       ├── bienvenida.js   ← primera visita: nombre y gustos
│       ├── inicio.js       ← cuatro accesos grandes
│       ├── practica.js
│       ├── examen.js
│       ├── fallos.js
│       ├── evolucion.js    ← gráficas y objetivos
│       ├── perfil.js       ← perfil, gustos, ajustes, datos
│       ├── iniciacion.js   ← (fase 2) lecciones paso a paso
│       ├── juego-carriles.js   ← (fase 2)
│       ├── juego-escalada.js   ← (fase 2)
│       ├── intermedio.js   ← (fase 3)
│       ├── avanzado.js     ← (fase 3)
│       └── historias.js    ← (fase 3)
├── img/
│   └── mascota-*.svg       ← (fase 2) mascota y ambientación originales, dibujadas en SVG
└── data/
    ├── indice.js           ← lista de archivos de datos a cargar (único sitio que se toca al añadir uno)
    ├── config.js           ← umbrales ajustables (realismo de metas, márgenes del semáforo…)
    ├── temas.js            ← catálogo de temas (id, nombre, grupo, icono)
    ├── palabras.js         ← palabras, tildes, frases y código sacados de la v1
    ├── textos/
    │   ├── futbol-zaragoza.js
    │   ├── futbol-liga.js
    │   ├── futbol-europa.js
    │   ├── tenis.js
    │   ├── otros-deportes-padel.js
    │   ├── musica.js
    │   ├── cine.js
    │   ├── videojuegos.js
    │   ├── ciencia.js
    │   ├── viajes.js
    │   └── simbolos-formulas.js
    ├── lecciones/          ← (fase 2) iniciacion-01.js … ; (fase 3) intermedio-*.js
    └── historias/          ← (fase 3) una historia ramificada por archivo
```

### Formato de los datos: archivos `.js` que registran contenido (no JSON)

Al abrir la web con doble clic (`file://`), los navegadores bloquean `fetch()` de archivos JSON y también los módulos ES (`<script type="module">`). Lo único que funciona igual en `file://` y en un alojamiento es el `<script src>` clásico. Por eso:

- Todo el código usa **scripts clásicos** con un único objeto global `MECA` (nada de `import`).
- Cada archivo de datos es un `.js` que solo llama a `MECA.registrar(...)` con un objeto literal. Se lee y se edita como si fuera JSON, sin lógica dentro.
- `data/indice.js` lista los archivos; `js/datos.js` los inserta como `<script>` y espera a que carguen antes de arrancar.

Así el contenido queda separado de la lógica y se amplía sin tocar el código. Ejemplo de la forma (orientativo):

```js
MECA.registrar('textos', 'tenis', [
  { id: 'tenis-01', titulo: 'El saque de las seis de la tarde', longitud: 'corto', texto: '…' },
  { id: 'tenis-02', titulo: 'Diario de un torneo de barrio',   longitud: 'largo', texto: '…' }
]);
```

**Cómo añadir un tema nuevo** (quedará explicado en `COMO-AMPLIAR.md`):
1. Añadir una línea al catálogo `data/temas.js` (id, nombre, grupo, icono).
2. Crear `data/textos/<id>.js` con sus textos.
3. Añadir la ruta del archivo a `data/indice.js`.

El tema aparece solo en los gustos del perfil, en Práctica, en Examen y (si tiene historias) en Historias. Una nueva «tanda» de textos es lo mismo: otro archivo, p. ej. `data/textos/tenis-2.js`, y una línea en el índice.

Las fuentes Sora y JetBrains Mono se siguen cargando de Google Fonts como en la v1; sin conexión, se usan fuentes del sistema y la web funciona igual.

---

## 3. Modelo de datos por perfil (localStorage)

Sin cuentas. Cada navegador guarda sus perfiles; varias personas pueden compartir ordenador con perfiles distintos. Todo bajo el prefijo nuevo `meca2.` para no pisar la v1.

| Clave | Contenido |
|---|---|
| `meca2.perfiles` | `{ version, activo, lista: [{ id, nombre, creado, color }] }` |
| `meca2.p.<id>.ajustes` | Los ajustes de la v1 (tamaño, cursor, acento, sonido, teclado, colores por dedo, mapa, parar en error, ciego, mayúsculas, puntuación) + tema visual Auto/Claro/Oscuro |
| `meca2.p.<id>.gustos` | Lista de ids de temas elegidos |
| `meca2.p.<id>.sesiones` | Historial: `{ id, t, dia:'AAAA-MM-DD', seccion:'practica'|'examen'|'fallos'|'leccion'|'historia', modo, tema, textoId, chars, longitud:'corto'|'medio'|'largo', s, ppm, bruto, prec, err, ks }`. Máx. 3000 entradas; las más antiguas se resumen por semana antes de recortarse. |
| `meca2.p.<id>.teclas` | Aciertos/fallos totales por carácter (como `meca.keys`) |
| `meca2.p.<id>.semanas` | Agregados por semana ISO: minutos, sesiones, ppm y precisión medias, y aciertos/fallos por tecla y por fila. Alimenta «mejora por tecla y por fila» y «constancia» sin guardar cada pulsación. |
| `meca2.p.<id>.fallos` | Contadores de combinaciones de dos letras falladas y de palabras con fallo (las 200 más frecuentes) |
| `meca2.p.<id>.objetivo` | Meta activa o `null` (ver §5) y su historial de reajustes |
| `meca2.p.<id>.mistextos` | Texto de «Mis textos» |
| `meca2.p.<id>.progreso` | (fases 2 y 3) lecciones completadas, estrellas, historias empezadas y rama en curso |

Tamaño estimado por perfil con uso intenso: menos de 1 MB (el límite del navegador ronda 5 MB por web).

**Exportar**: descarga `mi-mecanografia-<nombre>-<fecha>.json` con `{ formato:'mi-mecanografia', version, exportado, perfil:{…todas sus claves…} }`. Opción de exportar todos los perfiles del navegador en un archivo.

**Importar**: se elige un archivo; se valida el formato y la versión; se ofrece **crear un perfil nuevo** o **reemplazar el perfil actual** (con confirmación de doble pulsación, como el «Borrar historial» de la v1). Si el archivo es de una versión anterior, se convierte al formato actual.

**Migración desde la v1**: al arrancar, si existe `meca.hist` o `meca.settings` y no hay `meca2.perfiles`, se crea un perfil con el nombre guardado en `meca.settings.name` (o «Yo»), se copian ajustes, historial, teclas y «Mis textos», se normalizan las fechas y se marca `migrado:true`. Las claves `meca.*` no se borran. Si se ha abierto la v1 desde otro sitio (otro archivo u otra web), sus datos están en otro almacén del navegador: para eso está «Importar» (la v1 solo copiaba al portapapeles, así que también se acepta pegar ese texto).

**Primera visita**: si no hay perfiles, pantalla de bienvenida: nombre, gustos (casillas con los temas) y «¿ya sabes escribir con todos los dedos?» (sí → sugiere Práctica; no → sugiere Aprender; solo es una sugerencia, todo queda accesible). Con varios perfiles, un selector «¿Quién eres?» al entrar y en el menú.

---

## 4. Fases

Regla común: **cada fase termina en un estado que funciona**, probado en el navegador (abriendo `index.html` directamente y servido por HTTP), con el seguimiento de §7 actualizado. Pruebas con Chromium automatizado (clics y escritura simulada) más una revisión visual de cada sección en claro y oscuro, móvil y escritorio.

### Fase 1 · Base, perfiles, Práctica, Examen, Fallos y Evolución con Objetivos

Tareas:
1. Copiar la v1 a `v1/` y separar CSS y JS en la estructura de §2 sin cambiar el aspecto.
2. Cargador de datos (`MECA.registrar` + `data/indice.js`) y enrutador por almohadilla.
3. Menú fijo: Inicio, Aprender (desplegable Iniciación/Intermedio/Avanzado, con aviso «llega en la fase 2/3»), Historias («llega en la fase 3»), Examen, Práctica, Fallos, Evolución, Perfil. En móvil, menú plegable.
4. Pantalla de inicio con los cuatro accesos grandes (Aprender, Historias, Modo examen, Práctica), saludo, racha y anillo del día.
5. Perfiles: bienvenida con nombre y gustos, selector de perfil, crear/renombrar/borrar perfil, migración de la v1, exportar e importar a archivo.
6. Práctica: entrada principal «Textos por tema» filtrada por gustos (con selector para cambiar de tema en el momento), elección de longitud y modo texto completo; «Ejercicios rápidos» con los modos de la v1; «Mis textos».
7. Modo examen: pruebas cronometradas de 1, 3 y 5 minutos con texto según gustos no repetido recientemente, sin pausa, resultado con ppm, precisión y errores, guardado en el historial como examen. Opción «sin retroceso».
8. Fallos: teclas, combinaciones de dos letras y palabras más falladas, y botones de práctica dirigida para cada una (ejercicios generados con palabras del banco que contienen esas teclas o combinaciones).
9. Evolución básica: velocidad y precisión en el tiempo, práctica frente a examen, constancia por semana (minutos y días), textos largos frente a cortos, mejora por tecla y por fila (semana a semana), tabla de sesiones.
10. Objetivos (motor completo de §5): crear, ver, editar y abandonar meta; semáforo, objetivos semanales y diarios, reajuste, proyección y aviso de meta poco realista.
11. Perfil y ajustes: todo lo de la v1 + tema visual Auto/Claro/Oscuro, gustos, datos (exportar, importar, borrar).
12. Contenido: catálogo de 11 temas y **solo 2 textos originales por tema** (uno corto de ~300 caracteres y uno largo de ~1200), 22 en total; `palabras.js` con las listas de la v1; `COMO-AMPLIAR.md`.

Estado que funciona al cerrar la fase 1: se crea un perfil desde cero, se eligen gustos, se practica un texto de un tema y un examen, ambos aparecen en Evolución y en Fallos, se crea una meta y se ve el semáforo, se exporta el perfil y se importa en otro navegador limpio con los mismos datos. Los datos de la v1 aparecen migrados. Aprender e Historias muestran un aviso claro de «próximamente», sin enlaces rotos.

### Fase 2 · Iniciación con los dos minijuegos y 3-4 lecciones

Orden de teclas propio para Iniciación (completo, aunque en esta fase solo se escriben las 3-4 primeras lecciones):
- Fila central: F J → D K → S L → A Ñ → G H → **repaso fila central**.
- Fila superior: E I → R U → T Y → W O → Q P → **repaso**.
- Fila inferior: V M → C , → X . → Z - → B N → **repaso general**.
- Final: Mayúsculas, tildes y diéresis (tecla muerta), ¿? ¡!, números, signos (`^ / ( ) = *`), con un repaso tras cada bloque.

Tareas:
1. Motor de lecciones: cada lección es un archivo de datos con 10-12 pantallas de tipos fijos: `intro` (postura y teclas guía), `presenta` (tecla nueva con teclado y manos guía marcando el dedo), `carriles`, `escalada`, `practica` (escritura corta con el motor), `repaso`, `cierre` (resultado, estrellas y siguiente paso).
2. Manos guía en SVG sobre el teclado, con el dedo que toca marcado en su color; resaltado de tecla y de columna del dedo.
3. Minijuego «carriles»: cola de 4 filas con una letra cada una, situada a la izquierda o a la derecha según su lado del teclado; se teclea la de abajo; acierto = check verde y la cola baja; fallo = la fila se pone roja; el teclado resalta la tecla y la columna del dedo.
4. Minijuego «escalada»: personaje original que sube por plataformas; cada plataforma tiene 3 letras que mezclan teclas nuevas y aprendidas; al completarla salta a la siguiente; si falla, la letra se marca en rojo y el personaje no avanza hasta teclear la correcta.
5. Mascota y ambientación originales en SVG, con frases de ánimo propias, y botón de sonido (activar/silenciar) visible en las lecciones.
6. Progreso de lecciones por perfil y su paso a Evolución (minutos y precisión de lecciones).
7. Lecciones de muestra: 1 (F J), 2 (D K), 3 (S L) y 4 (A Ñ con repaso).

Estado que funciona: una persona que no sabe escribir puede abrir Aprender › Iniciación, hacer las lecciones 1-4 solas, de principio a fin, con ambos minijuegos, y el progreso queda guardado. Las lecciones siguientes aparecen en el mapa como «próximamente».

### Fase 3 · Intermedio, Avanzado e Historias

Tareas:
1. Intermedio: palabras por filas, de la fila central hacia fuera (central → central + superior → todas → con mayúsculas y tildes), con objetivos de precisión para pasar de nivel.
2. Avanzado: frases y párrafos completos sin minijuegos, de los temas según gustos, con exigencia creciente de precisión y velocidad.
3. Historias: motor de historias ramificadas. Cada historia es un archivo con nodos `{ id, texto, opciones:[{ etiqueta, va }] }` y finales. Cada nodo está pensado para unos 2 minutos de escritura; si la persona escribe despacio y el nodo se alarga, se hace una pausa de respiro en un punto y seguido (sin elección). Al terminar el nodo se pausa y ofrece 2-3 opciones. Se guarda dónde va cada historia para poder seguir otro día.
4. Historias de muestra originales, elegidas según gustos (mínimo 3 de temas distintos, cada una con al menos 2 decisiones y 3 finales).
5. Ampliar el banco de textos a «varios textos por tema de distinta longitud» (objetivo: 6 por tema: 2 cortos, 2 medios, 2 largos).

Estado que funciona: se puede recorrer cualquier historia de muestra hasta un final eligiendo opciones, retomarla tras recargar la página, y completar al menos una lección de Intermedio y una de Avanzado. Evolución recoge todo.

---

## 5. Motor de objetivos

**Sin meta por defecto.** Si no hay meta, Evolución muestra un botón «Ponerme un objetivo» y nada más.

**Crear meta**: el usuario elige ppm objetivo, precisión objetivo o ambas, y fecha límite. Hacen falta al menos 3 sesiones previas (si no las hay, se propone hacer un examen de 3 minutos para tener punto de partida).

**Punto de partida**: media de las últimas 5 sesiones de Práctica y Examen de al menos 1 minuto (descartando lecciones e historias). Se guarda fijo en la meta.

**Trayectoria no lineal**: la mejora es rápida al principio y se frena cerca del techo. Curva de rendimientos decrecientes:

  `objetivo(t) = P0 + (Meta − P0) · (1 − e^(−k·t/T)) / (1 − e^(−k))`

con `t` días transcurridos, `T` días totales y `k ≈ 2` (en `data/config.js`). Para la precisión se aplica la misma curva sobre el **porcentaje de error** (100 − precisión) en escala logarítmica, porque bajar del 5 % al 2,5 % de error cuesta lo mismo que del 10 % al 5 %.

**Objetivos semanales y diarios**: de la curva salen el valor a alcanzar al final de cada semana y el del día (ppm y precisión). Los minutos de práctica diarios se calculan según la mejora que exige la semana (más mejora pedida → más minutos, entre 10 y 45 min/día, ajustable en config) y se reflejan en el anillo del día de la cabecera.

**Semáforo**: se compara la media móvil de las últimas 5 sesiones (o de los últimos 7 días) con el valor de la curva para hoy:
- verde, **por delante**: por encima de la curva en más de un 3 %;
- ámbar, **en ruta**: dentro de ±3 %;
- rojo, **por detrás**: por debajo en más de un 3 %.

**Reajuste**: si lleva 7 días seguidos por detrás (o el lunes de cada semana si está por detrás), se recalcula la curva desde el nivel actual hasta la meta con el tiempo que queda; la curva original sigue visible en punteado. Si con el reajuste la meta pasa a ser poco realista, se avisa y se propone mover la fecha o bajar la meta (decide el usuario).

**Proyección**: ajuste logarítmico a las medias semanales reales (mínimo 2 semanas de datos) que da el valor esperado en la fecha límite y la fecha estimada en la que se alcanzaría la meta.

**Aviso de meta poco realista** (umbrales en `data/config.js`, orientativos y revisables con datos reales):
- mejora pedida de más de 3 ppm por semana de media, o más del 8 % semanal sobre el punto de partida;
- precisión pedida por encima del 99,5 %, o bajar el error a menos de la mitad en menos de 4 semanas;
- meta por encima de 130 ppm.

El aviso explica por qué y propone una fecha o una cifra realistas, pero deja guardar la meta igualmente.

---

## 6. Reglas de contenido

- Todo en español y para teclado español (ñ, tildes, ¿?, ¡!, ü, comillas y signos en su sitio del ISO español).
- **Todo original**: textos, historias, personajes, mascota, ilustraciones y nombres los escribimos o dibujamos aquí. La mecánica se inspira en typing.com, pero no se copian sus textos, gráficos, mascota, nombres de juegos ni código.
- Equipos y deportes reales (Real Zaragoza, Liga, fútbol europeo, tenis, pádel…): solo historias inventadas (aficionados, partidos de barrio, personajes ficticios) o datos generales (reglas, cómo se juega, ambiente de un estadio). **Nada de resultados, fichajes, fechas o cifras concretas, ni nombres de jugadores reales, ni frases atribuidas a personas reales.**
- Lo mismo para música, cine y videojuegos: se habla de géneros, oficios, historia general y experiencias inventadas; sin letras de canciones, diálogos de películas ni personajes con derechos.
- El tema «Símbolos y fórmulas» entrena `^ / ( ) = * + - < > % € @ # [ ] { } _ "` con fórmulas y expresiones escritas por nosotros.
- ppm = (caracteres correctos ÷ 5) por minuto. Precisión = pulsaciones correctas ÷ pulsaciones totales. Igual en toda la web.
- El contenido vive en `data/`, nunca dentro de la lógica.

---

## 7. Seguimiento

Se marca `[x]` al terminar cada tarea y se anota la fecha de cierre de cada fase.

### Fase 0 · Plan
- [x] Leer la v1 completa
- [x] Escribir PLAN.md (14/12/2026)
- [x] Confirmación de Oscar para empezar (14/12/2026: las tres fases seguidas)

### Fase 1 · Base
- [x] Copia de la v1 y separación en archivos sin cambio visual
- [x] Cargador de datos y enrutador
- [x] Menú fijo y pantalla de inicio
- [x] Perfiles, bienvenida y gustos
- [x] Migración desde la v1
- [x] Exportar e importar a archivo
- [x] Práctica (textos por tema, ejercicios rápidos, Mis textos)
- [x] Modo examen
- [x] Fallos con práctica dirigida
- [x] Evolución básica (gráficas)
- [x] Objetivos (curva, semáforo, reajuste, proyección, aviso)
- [x] Perfil y ajustes (con tema Auto/Claro/Oscuro)
- [x] Contenido: 20 temas × 2 textos + palabras.js + COMO-AMPLIAR.md
- [x] Prueba en el navegador (file:// y http, claro/oscuro, móvil/escritorio)
- [x] Fase 1 cerrada (fecha: 14/12/2026)

### Fase 2 · Iniciación
- [x] Motor de lecciones por pantallas
- [x] Manos guía y resaltado de columna
- [x] Minijuego «carriles»
- [x] Minijuego «escalada»
- [x] Mascota, ambientación y botón de sonido
- [x] Progreso de lecciones
- [x] Lecciones 1-4 escritas a mano; las 22 restantes del plan se generan solas (todas jugables)
- [x] Prueba en el navegador
- [x] Fase 2 cerrada (fecha: 14/12/2026)

### Fase 3 · Intermedio, Avanzado e Historias
- [x] Intermedio (6 niveles: fila central → superior → todas → mayúsculas y tildes → puntuación → números)
- [x] Avanzado (6 niveles: frases cortas → frases largas → párrafos → textos largos → símbolos)
- [x] Motor de historias ramificadas
- [x] Historias de muestra: 5 historias, cada una con 2 decisiones por camino y 4 finales
- [x] Banco de textos ampliado: 6 por tema en los 20 temas
- [x] Prueba en el navegador
- [x] Fase 3 cerrada (fecha: 14/12/2026)

---

## 8. Riesgos y decisiones abiertas

**Riesgos**
- **Datos por navegador**: cada navegador (y cada forma de abrir la web: archivo local o enlace) tiene su propio almacén. Si alguien borra los datos del navegador, pierde su progreso. Mitigación: exportar e importar, y un recordatorio suave de exportar cada cierto tiempo.
- **Abrir como archivo en Firefox/Safari**: con `file://` algunos navegadores aíslan el almacenamiento de forma rara. Con un enlace a un alojamiento estático no pasa. Se probará en ambos casos.
- **Teclas muertas en móvil y otros sistemas**: la v1 ya trata la tecla muerta, pero los teclados de móvil se comportan distinto. La web se diseña para ordenador; en móvil se podrá usar, sin garantizarlo en Aprender.
- **Realismo de los umbrales de metas**: son orientativos; se ajustarán cuando haya datos reales.

**Decisiones para Oscar** (resueltas el 14/12/2026, ver arriba)
1. **Dónde alojarla para compartir el enlace.** (GitHub Pages: gratis, estático y con enlace fijo. Si prefieres, también vale Netlify o mandar la carpeta en un zip para abrir con doble clic.)
2. **Objetivo diario de minutos sin meta.** La v1 trae 15 min por defecto. (Quitar el valor por defecto: el anillo solo aparece si tienes una meta o si eliges tú los minutos en Perfil.)
3. **Mascota de la fase 2.** (Propongo un personaje original y sencillo, por ejemplo un pequeño escalador con mochila, dibujado en SVG. Si tienes una idea o nombre, dímelo antes de la fase 2.)

## 10. Especificación de mejoras · Fase 0 (B01–B05) · 15/12/2026

Rama `claude/project-thread-ylo3vd` (sobre `main` 32ad1f4). Sin publicar en `main` ni `gh-pages`. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/fase0.mjs` (Playwright + Chromium, servidor local). Antes de corregir: 8 de 24 superadas; después: 24 de 24. La fase 4 del documento no se implementará (decisión de Oscar).

| ID | Estado | Archivos | Prueba (pruebas/fase0.mjs) | Resultado | Pendiente |
| --- | --- | --- | --- | --- | --- |
| B01 Pegado | Hecho | js/motor.js | pegar (Ctrl+V) en ejercicio y Examen, arrastrar, ñ á ü ¿ ¡ @, tecla muerta por composición, entrada de 2 caracteres sin pegar, pegar en Mis textos | Antes: pegar sumaba 17 caracteres y el examen avanzaba. Ahora: 0 caracteres y aviso «Pegar no cuenta». Mis textos sigue admitiendo pegar | Probar a mano con teclado español físico, Firefox y móvil |
| B02 Coherencia | Hecho | js/validez.js (nuevo), js/estadisticas.js, js/vistas/evolucion.js, js/vistas/estad-mas.js, js/avatar.js, js/retos.js, js/metas.js | 1 s a 204 ppm no sube la marca; marca corta aparte; sesiones antiguas conservadas y etiquetadas | Antes: Gráficas mostraba 204. Ahora: 31 (la prueba de 1 min) | — |
| B03 Teclado | Hecho | js/motor.js, js/vistas/practica.js, fallos.js, intermedio.js, perfil.js, js/almacen.js, css/app.css | Tab y Mayús+Tab sin reiniciar; botón «↻ Reiniciar» y Ctrl+Intro; examen sigue el reloj y avisa al salir | Antes: Tab reiniciaba. Ahora: pasa | Revisar con lector de pantalla |
| B04 Contraste | Hecho | css/base.css, css/app.css, css/juegos.css, css/teclado.css, js/app.js | contraste en claro y oscuro; error con subrayado; movimiento reducido | Botones: antes 3,51; ahora 4,67 (claro y oscuro). Texto 17,9/15,4; secundario 5,1/6,7; error 5,2/7,5; foco 3,5/5,3; selección 21 | — |
| B05 Comparabilidad | Hecho | js/validez.js, js/motor.js, js/estadisticas.js, js/vistas/examen.js | campos guardados; examen con y sin retroceso en grupos distintos; repetición del mismo texto contada | Antes: no se guardaba retroceso ni duración real. Ahora: pasa | — |

**Reglas por propósito (js/validez.js, único sitio):** historial ≥10 pulsaciones; entrenamiento (medias, objetivos, guía, gráficas) ≥20 s en práctica, examen, fallos, avanzado o historias; marca principal y premios (logros del pulpo, reto «supera tu media») ≥60 s **reales** y ≥90 % de precisión. Las prácticas válidas más cortas tienen «Mejor en prácticas cortas». Registros antiguos sin `sReal`: se aceptan para la marca si son exámenes o duran más de 60 s (sus segundos están redondeados).

**Definiciones (versión de métricas 2):** palabras/min = caracteres correctos finales ÷ 5 ÷ minutos activos; caracteres/min = sin dividir entre 5; precisión = aciertos ÷ intentos; un borrado no borra el error. Se redondea solo al mostrar. Sin intentos → «–». Los 2 primeros segundos no se muestra velocidad en vivo.

**Datos nuevos por sesión (sin tocar los identificadores existentes):** `v`, `tipo`, `durConf`, `sReal`, `idioma`, `distribucion`, `ayudas`, `borrado`, `fallo`, `contenido`, `rep`, `cpm`, `corregidos`, `pendientes`, `correcciones`. Ajuste nuevo `atajoReinicio` (`ctrl-enter` de serie, `esc` o `no`).

**Qué ya existía:** composición y teclas muertas sin duplicar; editor de Mis textos con pegado; subrayado de errores (Aspecto del texto); regla de movimiento reducido; perfiles aislados; modo «segundo fallo» (intacto).

**Limitaciones:** Esc ya no reinicia (solo pausa en textos, o reinicia si se elige en Perfil). Los exámenes antiguos salen como «(antiguo)» y no compiten con los nuevos. No probado en Edge, Firefox, Safari ni móvil real. El color de acento elegido se oscurece solo en los fondos con texto blanco.

**Cómo probar en la web:** pegar en Práctica o Examen (no avanza y avisa); Tab durante un ejercicio (sale sin perder lo escrito) y Ctrl+Intro o «↻ Reiniciar»; Evolución › Gráficas (mejor marca de 1 min y mejor en prácticas cortas); Examen sin retroceso (tarjeta aparte); Perfil › Más ajustes de escritura › «Atajo para reiniciar».

**Cómo revertir:** `git revert` del commit de la fase 0 en la rama, o no fusionarla. Los datos nuevos son campos añadidos: la versión anterior los ignora sin romper nada.

## 11. Especificación de mejoras · Fase 1 (entrenador) · 15/12/2026

La fase 0 se publicó en `main` y `gh-pages` (6ed71a4) con el sí de Oscar. La fase 1 está en la rama `claude/project-thread-ylo3vd`, **sin publicar**. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/fase1.mjs`. Antes de programar: 2 de 17 superadas; ahora: 17 de 17 (y la fase 0 sigue en 24 de 24).

| ID | Estado | Archivos | Prueba (pruebas/fase1.mjs) | Resultado | Pendiente |
| --- | --- | --- | --- | --- | --- |
| K01 Tiempo por tecla | Hecho | js/motor.js, js/ritmo.js (nuevo), js/estadisticas.js | reloj simulado: se excluyen el primer carácter, una pausa de 20 s y la letra tras corregir; últimas 50 observaciones y mediana | Pasa | — |
| K02 Estado por tecla | Hecho | js/ritmo.js, js/vistas/entrenar.js (nuevo), css/app.css | dominada / en aprendizaje / datos insuficientes, con texto y no en rojo | Pasa | — |
| K03 Tecla prioritaria | Hecho | js/ritmo.js | «a» 220 ms y «ñ» 490 ms, meta 40 → ñ con motivo; con 2 muestras de ñ pide datos; al mejorar cambia; perfiles aislados | Pasa | Ajustar pesos con uso real |
| K04 Series centradas | Hecho | js/ritmo.js | modo intensivo: 60 palabras, todas con ñ | Pasa | — |
| K05 Apertura de letras | Hecho | js/ritmo.js | flexible y acumulativo difieren con una tecla antigua rezagada | Pasa | — |
| K06 Itinerarios | Hecho | js/ritmo.js, js/vistas/entrenar.js | frecuencia `eaosrnidlctumpbgvyqhfzjñxkw` o filas `fjdkslañghrueiwoqptyvmbncxz`; cambiar conserva datos; abrir a mano no marca dominio | Pasa | — |
| Entrenar hoy | Hecho | js/vistas/entrenar.js, js/vistas/inicio.js | acceso en Inicio; sin datos ofrece calibración o lección; con datos: tecla, motivo, cambiar, plan 2+4+3+4+2, versión corta, saltar bloques; evaluación con texto distinto | Pasa | — |
| M01 Concentración | Hecho | js/motor.js, css/app.css | oculta menú, teclado y cifras; botón de salida accesible; se restaura | Pasa | — |
| M04 ppm / cpm | Hecho | js/motor.js | se guarda la preferencia; 40 ppm = 200 cpm, sin otra marca | Pasa | — |
| O01 Invitado | Hecho | js/vistas/invitado.js (nuevo), js/vistas/bienvenida.js, js/app.js | un clic desde la bienvenida, sin perfiles ni claves guardadas, y botón para crear perfil | Pasa | — |

**Valores iniciales (propios, ajustables):** 50 observaciones por tecla, 12 para diagnosticar, dominio = 2 bloques seguidos (sesiones con ≥5 muestras de esa tecla) con ≥95 % y mediana ≤ 12 000 ÷ meta. Meta de serie: la del objetivo semanal o 30 palabras/min. Se empieza con 6 letras abiertas.

**Datos nuevos por perfil:** claves `ritmo` y `entreno` (incluidas en exportar y borrar). Ajustes `unidad` (ppm/cpm) y `concentracion`. Los bloques de Entrenar se guardan como sección `entreno` (no suben medias ni marcas); la evaluación, como práctica.

**Qué ya existía:** tiempos medios por tecla (`lentitud`, Más estadísticas), Fallos por tecla, el generador de palabras y el curso de Iniciación (sigue igual, como alternativa).

**Limitaciones:** las teclas solo tienen datos a partir de ahora (las sesiones antiguas no guardaban los intervalos). Probado solo en Chromium a 1280 y 390 px. Pesos de la prioridad sin calibrar con usuarios reales.

**Cómo probar:** Inicio › «Entrenar hoy» (sin datos: «Calibración de 1 minuto»); después sale la tecla, el motivo y el plan. En cualquier ejercicio: clic en «ppm» para pasar a cpm y «◎ Concentración». Sin perfil (o en una ventana privada): «⚡ Probar ya, sin crear perfil».

**Cómo revertir:** no publicar la rama o revertir el commit de la fase 1. Las claves nuevas se pueden dejar: la versión anterior las ignora.

## 12. Especificación de mejoras · Fase 2 (ejercicios, ayuda y análisis) · 15/12/2026

Tres incrementos en la rama `claude/project-thread-ylo3vd`: análisis (8c69fd9), ejercicios (e3aafb0) y ayuda y aspecto (commit final de la fase). Pruebas: `NODE_PATH=$(npm root -g) node pruebas/fase2.mjs` → 20 de 20 (el incremento 1 partía de 2 de 6). Fases 0 y 1 siguen en 24/24 y 17/17. Publicada en `main` y `gh-pages` con el sí previo de Oscar («publícala cuando esté lista»).

| ID | Estado | Archivos | Prueba (pruebas/fase2.mjs) | Resultado | Pendiente |
| --- | --- | --- | --- | --- | --- |
| T01 Repetición | Hecho | js/repeticion.js (nuevo), js/motor.js | reconstruye el mismo resultado (correctas, intentos, errores, segundos) sin guardar sesión; pausa, velocidad y siguiente error; desactivable | Pasa | Solo la última sesión y solo en memoria (no se guarda nada) |
| M02 Cursor de ritmo | Hecho | js/motor.js, perfil.js | reloj simulado: 40 ppm → 100 caracteres en 30 s; se para en pausa; independiente del cursor real | Pasa | — |
| M03 Regularidad | Hecho | js/analisis.js (nuevo) | constante = 100; 20/60 < 40 constante; <6 tramos = sin dato | Pasa | — |
| M08 Desglose | Hecho | js/analisis.js, js/motor.js, practica.js (#/practica/intento) | «casa»/«caxa» muestra s → x; botón para practicar esas palabras | Pasa | Omitidos/sobrantes siempre 0: el motor no deja saltar ni añadir letras |
| K07 Inventadas | Hecho | js/generador.js | pronunciables, fuera del diccionario; sin bucles con pocas letras | Pasa | — |
| K08 Repeticiones y % | Hecho | js/generador.js, practica.js | ×2 repite cada palabra; 0 % sin mayúsculas ni signos | Pasa | — |
| K10 Código por lenguaje | Hecho | data/codigo.js (nuevo), generador.js, practica.js | HTML con `<`, Python sin `<`; texto inerte | Pasa | — |
| K11 Solo cifras | Hecho | js/generador.js, practica.js | solo dígitos de la longitud elegida | Pasa | — |
| M05 Palabra perfecta / Sin fallos | Hecho | js/motor.js, practica.js (Reto) | sin fallos termina al primer error; palabra perfecta al confirmar una palabra con error | Pasa | — |
| M06 Mínimos | Hecho | js/motor.js | gracia de 10 s; muestra umbral y motivo | Pasa | Sin «velocidad por palabra» |
| M07 Mayús contraria | Hecho | js/motor.js, perfil.js | A con Mayús derecha pasa; con la izquierda es error; desactivable | Pasa | Solo con teclado físico que distinga las Mayús |
| O02 Alfabeto | Hecho | js/generador.js, practica.js | 27 letras con Ñ entre N y O; récord por variante; fuera de las marcas | Pasa | — |
| M11 Sonidos separados | Hecho | js/sonido.js, perfil.js, motor.js | pulsación, error y fin de tiempo por separado; en silencio no suena nada; fin visible (parpadeo) | Pasa | — |
| M09 Una línea | Hecho | js/motor.js, perfil.js, css | una sola línea que se desliza; próximas 2 palabras resaltadas; «por líneas» sigue de serie | Pasa | — |
| M10 Aspecto | Ampliado | js/aspecto.js, css | otra tipografía con tildes y signos en línea; espacios con punto; letra equivocada encima/debajo/oculta; por perfil | Pasa | Tipografías y marca de error ya existían |
| T03 Voz | Hecho | js/voz.js (nuevo), js/motor.js, perfil.js | lee cada palabra con voz española local; sin ella no habla y avisa | Pasa (con voz simulada) | Probar con voces reales de Windows/Android |

**Todo desactivable y apagado de serie** (comprobado en la prueba OFF): cursor de ritmo, Mayús contraria, una línea, próximas palabras, voz, retos y repeticiones. La repetición temporal está activa de serie porque no guarda nada; se apaga en Perfil.

**Ajustes nuevos:** `repeticion`, `ritmoCursor`, `mayusOpuesta`, `desplaza`, `proximas`, `voz`, `capsPct`, `punctPct`, `repPalabra`, `lenguaje`, `cifrasLong`, `alfabeto`, `reto`, `sError`, `sFin`; en Aspecto: `espacios`, `fantasma`. Sesiones nuevas: sección `alfabeto`.

**Cómo probar:** Práctica › Ejercicios rápidos (Inventadas, Solo cifras, Código con lenguaje, Alfabeto, Mayúsculas/Signos %, Repetir, Reto). Al terminar: «Desglose y regularidad», «▶ Ver repetición» y «Practicar estas palabras». Perfil › Más ajustes de escritura (cursor de ritmo, una línea, próximas palabras, voz, Mayús contraria). Perfil › Sonido (error y fin de tiempo).

**Cómo revertir:** revertir los tres commits de la fase 2 (o cada incremento por separado). Los ajustes nuevos se ignoran en la versión anterior.

## 13. Especificación de mejoras · Fase 3 (contenidos y herramientas locales) · 15/12/2026

Sin O03 (otros teclados), por decisión de Oscar: se mantiene solo el teclado español. Tres incrementos en la rama `claude/project-thread-ylo3vd`: contenidos, enseñanza y herramientas. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/fase3.mjs` → 11 de 11; fases 0, 1 y 2 siguen en 24/24, 17/17 y 20/20. Publicada en `main` y `gh-pages` con el sí previo de Oscar.

| ID | Estado | Archivos | Prueba (pruebas/fase3.mjs) | Resultado | Pendiente |
| --- | --- | --- | --- | --- | --- |
| K09 Libros | Hecho | js/vistas/libros.js, data/libros/faro.js (libro propio) | índice, avance y «Seguir: capítulo 1, párrafo 2» tras el primero; otro perfil sin avance | Pasa | Solo un libro propio; libros del usuario, vía biblioteca |
| M12 Citas | Hecho | js/vistas/citas.js, data/citas.js | filtro por longitud e idioma, evita repetidas, autor y procedencia visibles | Pasa | Ampliar la colección (solo dominio público o propias) |
| R02 Idiomas | Hecho | js/vistas/examen.js, data/textos-en.js, js/validez.js | examen en inglés; marcas separadas por idioma | Pasa | Teclado e interfaz siguen en español (a propósito) |
| Biblioteca por lotes | Hecho | js/biblioteca.js, practica.js (Mis textos) | 3 válidos + 1 duplicado, dos veces → 3; deshacer; exportar; JSON no ejecutable | Pasa | — |
| T02 Demostraciones | Hecho | js/demos.js, iniciacion.js | subtítulos, teclas resaltadas, pausa y «Saltar demostración» | Pasa | Animaciones de teclado, no vídeos |
| T04 Una mano | Hecho | js/unamano.js, js/teclado.js | al cambiar de mano cambian dedos y Mayús; niveles con estrellas aparte | Pasa | Probar con personas que escriban con una mano |
| T05 Microlecciones | Hecho (piloto) | js/vistas/tildes.js | explicación, práctica, repaso y evaluación con texto nuevo; estrellas en progreso.micro | Pasa | Más unidades si el piloto funciona |
| T06 Editor de cursos | Hecho | js/vistas/cursos.js | reordenar y guardar; exportar e importar conservan reglas y orden; formato ajeno rechazado | Pasa | — |
| R01 Informe | Hecho | js/vistas/informe.js, examen.js | solo pruebas válidas; todos los datos y «no es una acreditación oficial» | Pasa | — |
| O03 Distribuciones | Descartado | — | — | — | Oscar no lo quiere |

**Rutas nuevas:** Práctica › Libros y Citas, Mis textos › Importar; Examen › Idioma del texto; Aprender (menú) › Unidad: tildes, Con una mano, Mis cursos; Iniciación › Demostraciones; `#/informe` (también desde el resultado de un examen válido).

**Claves nuevas por perfil:** `libros`, `biblioteca`, `cursosPropios` (en exportar); progreso: `unaMano`, `micro.tildes`, `cursosPropios`. Las 26 lecciones y sus estrellas no cambian.

**Cómo revertir:** revertir los commits de la fase 3 (uno por incremento).

## 14. Nombre «Octavio» y premios de racha · 15/12/2026

| Cambio | Dónde | Cómo revertir |
|---|---|---|
| Nombre visible de la web: **Octavio** (pestaña, cabecera, informe imprimible, autor de citas y del libro propio, nombre del archivo de copia `octavio-….json`) | `index.html`, `js/app.js`, `js/vistas/informe.js`, `js/almacen.js`, `data/citas.js`, `data/libros/faro.js`, README | Revertir el commit «Nombre visible de la web: Octavio». No cambian `meca2.*`, `MECA`, rutas ni el `formato` de las copias (las antiguas se siguen importando). |
| **Premios de racha**: 8 accesorios originales (SVG) por días seguidos: 1 Collar de caracola, 3 Gorro de marinero, 5 Gafas de aviador, 7 Ancla dorada, 10 Sombrero pirata, 14 Gafas de estrella, 21 Salvavidas, 30 Corona de coral. Fila «🔥 Premios de racha» en Perfil › Tu pulpo (con días, racha actual y mejor), línea de racha y próximo premio en la tarjeta del pulpo (Inicio/Hola) y aviso «¡Premio de racha!» al ganarlo | `data/avatar.js` (req `racha`), `js/avatar.js` (dibujos, `deRacha`, `infoRacha`, armario), `css/app.css` | Revertir el commit «Premios de racha». Usa la mejor racha histórica: si se corta no se pierde nada; lo ganado se guarda en `avatar.desbloq` (sin duplicados). |
| Los avisos ya no se tapan: si hay uno a la vista, el siguiente espera (cola de 4) | `js/nucleo.js` (`U.aviso`) | Mismo commit. |

**Pruebas:** `NODE_PATH=$(npm root -g) node pruebas/racha.mjs` (9/9). Fases 0-3 siguen en verde (24/24, 17/17, 20/20, 13/13).

## 15. Icono de la web: Octavio en vez de la «Ñ» · 15/12/2026
- Favicon (`img/favicon.svg`), logotipo de la cabecera (`.logo::before` en `css/app.css`) e icono de pantalla de inicio en iPhone/iPad (`img/apple-touch-icon.png`, 180 px, enlazado en `index.html`) muestran la silueta blanca de Octavio sobre el mismo naranja (#f0532d / `--acc`). No había manifest.
- Silueta original simplificada de `js/pulpo.js` (cabeza, dos ojos y 5 tentáculos gruesos para que se lea a 16 px). Fuente: `img/octavio.svg`. En el CSS va copiada en línea (data:) porque las máscaras CSS no cargan archivos con `file://`.
- Probado a 16, 32 y 180 px, tema claro y oscuro, abriendo `index.html` en local y servido en una subcarpeta. Pruebas fase0–3 y racha en verde.
- **Revertir**: `git revert <commit>` o, a mano: en `css/app.css` devolver `.logo::before{content:'Ñ';font:700 20px 'JetBrains Mono',monospace;color:#fff}`; en `img/favicon.svg` volver al `<text>Ñ</text>`; borrar la línea `apple-touch-icon` de `index.html` y los archivos `img/apple-touch-icon.png` y `img/octavio.svg`.

## 16. Sin cursor, Octavio arrastrable, bocadillo de ppm y objetivos con fecha libre · 15/12/2026

| Cambio | Dónde | Cómo revertir |
|---|---|---|
| **Seguimiento del texto** en Perfil › Aspecto del texto (de serie «Con cursor»): «Sin cursor» = texto completo y quieto, sin cursor, sin desplazamiento, sin próximas palabras ni letra actual resaltada; sigue marcando aciertos y errores. «Sin cursor ni marcas» = además texto plano, sin colores, fondos, subrayados ni letra fantasma. Precisión, errores, modo de fallo y pegado bloqueado no cambian; el teclado de abajo sigue señalando la tecla | `js/aspecto.js` (clave `vista.cursorModo`: normal/sin/blanco, `data-sincur` en `<html>`), `js/motor.js` (`SINCUR`, clase `.sincur`), bloque «Sin cursor» de `css/app.css` | Borrar `cursorModo` y su selector en `js/aspecto.js`, `SINCUR` en `js/motor.js` y el bloque CSS. Los perfiles que lo tuvieran puesto vuelven solos al cursor normal. |
| **Octavio arrastrable en Inicio**: ratón (a partir de 6 px) o dedo (mantener 0,3 s; deslizar rápido sigue siendo scroll). Al soltar vuelve volando en arco con voltereta o en paracaídas balanceándose (al azar). Con «reducir movimiento» vuelve sin animación. Un clic sin arrastrar sigue dando un mimo | `js/pulpo-arrastre.js`, llamada en `js/vistas/inicio.js`, línea en `js/datos.js`, bloque «Pulpo arrastrable» de `css/app.css` | Borrar esos cuatro sitios. |
| **Bocadillo de ppm/cpm** al pasar el ratón, enfocar con el teclado o tocar la cifra de velocidad (en vivo, resultado y cuadros de datos con «ppm» de lecciones y resúmenes). Esc lo cierra | `js/ayuda-ppm.js`, `data-ayuda-ppm` en `js/motor.js`, línea en `js/datos.js`, bloque «Bocadillo de ppm» de `css/app.css` | Borrar esos sitios. No había nada parecido antes (solo un `title` en el botón ppm/cpm, que se mantiene). |
| **Objetivos personalizados con fecha libre** (Evolución › Objetivos y Resumen): nombre, ppm y/o minutos totales (lo vacío no se mide) y fecha límite (atajos 3, 6, 7 meses y 1 año; hasta 5 años). Progreso, días restantes, editar y borrar; hasta 6 en marcha; al conseguirlo aviso y XP (unos 8 por día, de 80 a 1500) | `js/metas.js` (`metas.libres`, misma clave → entra en exportar/restaurar), `js/vistas/evolucion.js` (`#mtLibres`), bloque CSS | Borrar el bloque «objetivos con fecha libre» de `js/metas.js`, `#mtLibres` y el bloque CSS. Semana, mes, diario y el plan con fecha no cambian. |

**Pruebas:** `NODE_PATH=$(npm root -g) node pruebas/extras.mjs` (14/14, puerto 8775). Fases 0-3 y racha siguen en verde (24/24, 17/17, 20/20, 13/13, 9/9).

## 17. Octavio arrastrable en todas las páginas, como la mascota de Claude Code · 16/12/2026

Hecho a partir de fotogramas del vídeo de Oscar (sin sonido). Sustituye a la animación de §16 (vuelo en arco / paracaídas al azar).

| Cambio | Dónde | Cómo revertir |
|---|---|---|
| **Cualquier pulpo de la web se puede arrastrar** (Inicio, Hola, lecciones, Minijuegos, Historias, Evolución, perfil, pruebas…), salvo la ficha de los minijuegos Escalada y Salta rocas (o lo que lleve `data-sin-arrastre`). Se mueve una copia flotante y el original queda invisible en su hueco. Mientras cuelga se inclina con la velocidad del ratón y mueve los tentáculos. **Soltado por encima de su sitio**: paracaídas a rayas, ojos felices, baja meciéndose. **A su altura**: vuelve con dos propulsores y estela de humo, flota encima y se posa. **Por debajo**: cae fuera de la pantalla y al rato vuelve volando desde abajo. Al posarse: polvo y rebote. Se puede volver a coger en pleno vuelo. Esc durante el arrastre lo devuelve. Móvil: mantener el dedo 0,3 s (deslizar sigue siendo scroll). «Reducir movimiento»: vuelve al instante. Clic sin arrastrar = mimo como antes | `js/pulpo-arrastre.js` (reescrito, escucha en `document`), bloque «Pulpo arrastrable» de `css/app.css`, pruebas PA1–PA6 en `pruebas/extras.mjs` | Volver a la versión de §16: `git checkout 6cf6ce1 -- js/pulpo-arrastre.js css/app.css pruebas/extras.mjs`. Quitarlo del todo: como en §16. |

**Pruebas:** `pruebas/extras.mjs` 16/16; fases 0-3 y racha en verde (24/24, 17/17, 20/20, 13/13, 9/9).

## 18. Bocadillo de Octavio en Inicio: dónde lo dejaste + un mini reto · 16/12/2026

| Cambio | Dónde | Cómo revertir |
|---|---|---|
| **El bocadillo es un único mensaje.** Fuera la fila de etiquetas (✓ Técnica, 95 % precisión, 25/35… ppm), la frase de ánimo y el «Otro consejo». **1.ª línea: «Seguimos con la lección de D y K que dejamos ayer»** con botón directo; se guarda por perfil la última actividad al entrar (lección, historia, nivel de Intermedio/Avanzado, texto de un tema, minijuego, Entrenar, Fallos, Libros) en la clave `ultima` (en perfiles anteriores se deduce de la última sesión del historial o de la lección a medias). Si la lección ya se terminó, propone la siguiente. **Debajo, UN mini reto** según tus estadísticas (texto de tus temas, tecla débil, 97 % de aciertos, superar tus ppm, examen pendiente, historia, entrenamiento o un minijuego que rota), con botón directo y «↻» para cambiarlo. Cuando una sesión nueva lo cumple: aviso «¡Mini reto cumplido!» y sale otro distinto (no repite en 3 días); clave `miniReto`. **Objetivo de hoy en pequeño** («⏱ Hoy 5 de 9 min»); en Inicio ya no salen la tarjeta grande de «Hoy» ni el botón «▶ Seguir…» (los sustituye el bocadillo). Con «Consejos de Octavio» apagado en Perfil, Inicio vuelve a lo de antes | `js/guia.js` (reescrito), `js/vistas/inicio.js`, `js/almacen.js` (claves `ultima`, `miniReto`), bloque `.g-*` de `css/app.css`, pruebas `pruebas/guia.mjs` | Volver al bocadillo anterior: `git checkout 04b7727 -- js/guia.js js/vistas/inicio.js css/app.css` y borrar `pruebas/guia.mjs`. Quitar el bocadillo del todo: apagarlo en Perfil o borrar `js/guia.js` y su línea en `js/datos.js`. |

**Pruebas:** `pruebas/guia.mjs` 7/7 (puerto 8776); extras 16/16 (PA3 ahora pulsa el botón del bocadillo); fases 0-3 y racha en verde.

## 19. El espacio ya no pasa de página · 16/12/2026

- Petición de Oscar: mucha gente pulsa espacio al acabar la última palabra y se saltaba el resumen. Ahora, en toda la web, el espacio nunca pulsa botones ni enlaces (resúmenes de lecciones, textos, juegos, examen, historias, «Siguiente»…). Para avanzar: **clic o Intro**.
- Cómo: `js/app.js`, `espacioEnBoton` anula la acción por defecto del espacio en captura (keydown/keyup/keypress) sobre `button`, `a[href]`, `[role=button]`, etc. Las teclas siguen llegando a juegos y al motor.
- Quitar: borrar esas 3 líneas de `js/app.js`.
- Pruebas: `NODE_PATH=$(npm root -g) node pruebas/espacio.mjs` (puerto 8777) 5/5; fase0 24/24.

## 20. Contador de visitas con GoatCounter · 16/12/2026

- Petición de Oscar: saber cuánta gente entra y qué pantallas usa. Se usa **GoatCounter** (gratis, sin cookies, sin datos personales; no hace falta aviso de cookies).
- Nombre puesto: `oscarlazaro` (panel https://oscarlazaro.goatcounter.com).
- Cómo: `js/visitas.js` (cargado en `index.html` antes de `js/nucleo.js`). **El nombre del sitio se pone en un único sitio:** la línea `var NOMBRE = '';` de `js/visitas.js` (ej.: `'octavio'` si el panel es https://octavio.goatcounter.com).
- Mientras `NOMBRE` esté vacío no carga nada. Tampoco cuenta en `file://`, `localhost` ni IPs locales.
- Rutas con `#`: GoatCounter por sí solo ignora lo que va tras el `#`, así que se carga con `no_onload` y se llama a `goatcounter.count({path})` al cargar y en cada `hashchange`, con solo los 2 primeros tramos (`/MI-MECANOGRAF-A/#/practica/texto`) para agrupar y no enviar ids. No repite la misma ruta seguida.
- No contar tus propias visitas: abrir la web una vez con `#no-contarme` al final (otra vez para volver a contar). Se guarda en `localStorage` (`skipgc`, la misma clave de GoatCounter).
- Quitar: borrar `js/visitas.js` y sus 2 líneas (comentario + `<script>`) en `index.html`.
- Pruebas: `NODE_PATH=$(npm root -g) node pruebas/visitas.cjs` (puerto 8791) 9/9; fase0 24/24.

## 21. Inicio: «Seguimos donde lo dejamos» en grande y rueda del objetivo de hoy · 16/12/2026

Lo pidió Oscar: el bocadillo no terminaba de funcionar y la rueda del objetivo diario había desaparecido de Inicio con el cambio del §18.

- **Rueda del objetivo de hoy** otra vez a la derecha del bocadillo (`MECA.metas.tarjetaHoy` con clase `junto`, en `js/vistas/inicio.js`): rueda grande con el porcentaje, «Hoy x de y min» y lo que falta. En móvil va debajo, en horizontal. Sigue sin objetivo diario por defecto: si el perfil no tiene objetivo semanal ni diario propio, no sale.
- **Bocadillo** (`js/guia.js`, `bocadillo()`): letrero grande «Seguimos donde lo dejamos» (o «¡Empezamos!» en un perfil nuevo, «¿Otra partida?» si lo último fue un minijuego), debajo lo concreto en color («La lección de D y K · la dejamos ayer») y un botón grande «▶ Continuar» / «Empezar» que lleva directo. `seguir()` devuelve ahora también `tit`, `que` y `nota`; la frase completa queda en `txt` (y como `title`).
- **Mini reto** reducido a una línea pequeña al pie («🎯 Mini reto ¿Echamos una partida…?» + ↻), el texto es el enlace. Ya no hay «Hoy x de y min» dentro del bocadillo.
- Estilos: `.guia-b`, `.g-*` y `.mt-tarjeta.hoy-obj.junto` en `css/app.css`.
- Pruebas: `NODE_PATH=$(npm root -g) node pruebas/guia.mjs` (10/10, puerto 8776; G8–G10 nuevas).

**Cómo quitarlo:** `git revert` del commit de este apartado. Solo la rueda: en `js/vistas/inicio.js` quita `${MECA.metas ? MECA.metas.tarjetaHoy(…)…}` de la rama `guia`. Solo el letrero grande: vuelve `bocadillo()` y `htmlReto()` de `js/guia.js` a la versión del commit 6b86055.

## 22. Pestañas reordenadas, Objetivos aparte y pulpo más grande · 16/12/2026

Lo que pidió Oscar tras usar la web un rato (sin tocar la lista de ideas). Pruebas: `NODE_PATH=$(npm root -g) node pruebas/pestanas.mjs` (9/9, puerto 8778). Capturas en `capturas/16-12-pestanas/`.

| Cambio | Dónde | Cómo quitarlo |
|---|---|---|
| «Historias» se llama «Crea historias» (la ruta sigue siendo `#/historias`) | `index.html`, `js/vistas/historias.js`, `js/app.js`, accesos de `js/vistas/inicio.js` | Volver a escribir «Historias» en esos sitios |
| Orden del menú: Inicio, Objetivos, Aprender, Minijuegos, Entrenador personal, Práctica, Crea historias, Examen, Fallos, Evolución, Perfil y ajustes. Los accesos de Inicio siguen el mismo orden | `<ul id="navLinks">` de `index.html`; `ACCESOS` en `js/vistas/inicio.js` | Reordenar los `<li>` |
| Menú más apretado en PC para que quepan 11 pestañas en una fila (de 1024 px en adelante; la etiqueta «Empieza aquí» se oculta por debajo de 1400 px y los iconos por debajo de 1280 px) | bloque «Menú con 11 pestañas» al final de `css/app.css` | Borrar esas 3 líneas |
| Pestaña nueva **Objetivos** (`#/objetivos`): reto del día, semana y mes, objetivos con fecha libre, objetivo diario y plan con fecha. Evolución queda con Resumen, Uso y Gráficas. Los enlaces viejos `#/evolucion/objetivos` y `/objetivo` redirigen | `MECA.vistas.objetivos` al final de `js/vistas/evolucion.js`; enlaces en `js/metas.js` | Quitar la vista y el `<li>`, y devolver `['objetivos', 'Objetivos']` a `PESTANAS` |
| «Entrenar hoy» pasa a «Entrenador personal», con pestaña propia tras Minijuegos | `js/vistas/entrenar.js`, `index.html` | Cambiar el nombre y quitar el `<li>` |
| Inicio sin el bloque de objetivos (semana, mes) ni el reto del día, que están ahora en Objetivos. Se quedan arriba el pulpo, el bocadillo y la rueda de hoy, y abajo los accesos | `js/vistas/inicio.js` | Volver a poner `<div class="ini-medio">` con `MECA.metas.tarjeta(...)` y `MECA.retos.panel()` |
| Barritas de energía, limpieza y alegría del pulpo apagadas de serie (también en perfiles antiguos). Se activan en Perfil y ajustes › «Barritas de energía, limpieza y alegría bajo el pulpo» | ajuste `pulpoBarras` en `js/almacen.js`, `js/avatar.js`, `js/vistas/perfil.js` | Poner `pulpoBarras: true` de serie |
| Pulpo de Inicio más grande (170 px en PC, 120 px en móvil; antes 92 px) | bloque «16/12/2026» al final de `css/app.css` | Borrar ese bloque |
| Dos espacios tras un punto (o ? ! …) no cuentan como fallo ni como pulsación; el cursor no se mueve. Un tercer espacio, o dos espacios sin punto, sí son fallo | `teclear()` en `js/motor.js` (comentario «Dos espacios tras un punto») | Borrar ese `if` |

## 23. Práctica en carpetas por tema, sin «Empieza aquí» y aviso de Aprender más a menudo · 16/12/2026

Lo que pidió Oscar el 16/12 por la noche. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/practica.mjs` (12/12, puerto 8779). Capturas en `capturas/16-12-practica-carpetas/`.

| Cambio | Dónde | Cómo quitarlo |
|---|---|---|
| Fuera la etiqueta «Empieza aquí» junto a «Aprender» (PC y móvil), con su CSS | `index.html` (2 `<span class="apr-badge">`), `css/app.css` | Volver a poner los `<span>` y las reglas `.apr-badge` (ver historial de git) |
| El aviso «Un consejo de Octavio» sale el 75 % de las veces (al azar) al entrar en Práctica o Crea historias sin haber terminado Iniciación (antes: una vez cada 3 días). Moverse dentro de la misma sección no vuelve a tirar el dado. Ya no hay botón «No volver a mostrar». Examen y el resto de pestañas no cambian. Sigue siendo solo para quien empezó de cero | `PROBABILIDAD` y `tras()` en `js/consejo-aprender.js` | Cambiar `PROBABILIDAD` (0 = nunca) o recuperar la versión anterior del archivo |
| Práctica rehecha: arriba el botón grande «🎲 Texto al azar» (de tus temas) y debajo los textos en **carpetas por tema** que se despliegan (una abierta a la vez; se recuerda al volver). «Tus temas» primero y el resto dentro de «Otros temas». Cada carpeta trae «Uno al azar» de ese tema. Rutas nuevas `#/practica/azar` y `#/practica/azar/<tema>` | `vistaTextos()`, `carpeta()`, `azar()` y `vistaTexto()` en `js/vistas/practica.js`; bloque «Práctica en carpetas» al final de `css/app.css` | Recuperar `js/vistas/practica.js` de antes (commit 2aded6a) y borrar el bloque CSS |
| Los temas ya no se eligen en Práctica (ni filtro de longitud): solo en Perfil y ajustes › Tus temas. Examen sigue con su selector | `js/vistas/practica.js` | Igual que arriba |
| Cabecera común en las 5 pestañas (Textos, Ejercicios rápidos, Mis textos, Libros, Citas) con pulpo, iconos y una frase que explica cada una. En Mis textos, la lista usa el mismo estilo y «Añadir muchos textos de golpe» queda plegado (se abre solo si ya tienes textos ahí) | `cabecera()` y `QUE` en `js/vistas/practica.js` | Quitar `QUE` y volver a la cabecera anterior |

## 24. Inicio con tarjetas grandes que explican cada modo · 16/12/2026

Como Inicio quedaba algo vacío tras sacar los objetivos, los 10 accesos pequeños de abajo son ahora **tarjetas grandes** (casi cuadradas en PC) con su color, icono, título, una explicación de 2-3 frases en español sencillo de en qué consiste cada modo y «Entrar →». Arriba no cambia nada (pulpo, bocadillo «Seguimos donde lo dejamos»/«¡Empezamos!» y rueda del objetivo de hoy).

| Cambio | Dónde | Cómo quitarlo |
|---|---|---|
| Tarjetas grandes: 5 columnas en PC (2 filas), 3 entre 761 y 1099 px, 2 en móvil y 1 por debajo de 380 px. Color propio por modo, que se ve bien en claro y oscuro (`color-mix` con las variables `--b-*`) | `ACCESOS` (ahora con color y explicación) y la línea `ini-accesos grandes` en `js/vistas/inicio.js`; bloque «Inicio: tarjetas grandes» al final de `css/app.css` | Recuperar `js/vistas/inicio.js` de antes (commit 04f18b5) y borrar el bloque CSS; el estilo antiguo `.acc-mini` sigue en el CSS |
| Los textos de cada tarjeta | Quinto campo de cada fila de `ACCESOS` | Editar ahí el texto |

Pruebas: P5 y P5b en `pruebas/pestanas.mjs` (10/10). En PC a 1366×768 la página baja unos 250 px (la segunda fila de tarjetas queda al hacer scroll).

## 25. Pruebas iniciales: 2 de 30 s, para todos y obligatorias · 16/12/2026

Al crear un perfil, **todo el mundo** hace las 2 pruebas de nivel (también quien marca «No, empiezo de cero») y cada una dura **30 segundos** (antes 1 minuto). No se pueden saltar: no hay «Ahora no», el menú de secciones se oculta y cualquier otra sección (menú, URL o atajo) devuelve a la prueba hasta terminar las 2 pruebas y elegir objetivos. Si se recarga a medias, se retoma la prueba que falta.

| Cambio | Dónde | Cómo quitarlo |
|---|---|---|
| 30 s por prueba y textos visibles («dos pruebas cortas de 30 segundos») | `SEG = 30` y textos de `render()` en `js/vistas/prueba.js` | `SEG = 60` y volver a poner «1 minuto» en los textos |
| Quien empieza de cero también hace las pruebas, con texto sencillo (palabras de 2-5 letras, sin tildes ni mayúsculas, de `data/palabras.js` › comunes) y un mensaje tranquilizador; al elegir objetivos va a Aprender › Iniciación. Se marca `alta.principiante` | Alta en `js/vistas/bienvenida.js`; `textoSencillo()` y `objetivos()` en `js/vistas/prueba.js` | En `bienvenida.js`, si `sabe === 'no'` guardar `{ pruebas: 0, metas: false, saltado: true, principiante: true }` e ir a `#/iniciacion` (versión del commit bc5b6d6) |
| Obligatorias: sin botón «Ahora no»; mientras falten, `body.en-alta` oculta el menú y `ir()` manda cualquier ruta a `#/prueba` (solo deja crear otro perfil) | `enAlta` en `ir()` de `js/app.js`; regla `body.en-alta #nav` al final de `css/app.css` | Volver a la condición antigua `['inicio', 'hola'].includes(r)` y recuperar el botón `#pSaltar` de `prueba.js` (commit bc5b6d6) |
| Validez: no cambia. Las pruebas de 30 s se guardan con `prueba: true` y valen para entrenamiento (≥20 s); `metas.base()` usa las 2 últimas pruebas para el nivel y los objetivos aunque no lleguen al minuto. No suben la marca principal (sigue pidiendo ≥60 s reales y ≥90 %); cuentan en la «marca de pruebas cortas» | `js/validez.js` (sin tocar), `base()` en `js/metas.js` | — |

Perfiles que ya existían (sin «alta») o que se saltaron las pruebas antes de este cambio no pasan por ellas. Pruebas: `pruebas/alta.mjs` 9/9 (puerto 8780, tarda unos 2 minutos porque hace las pruebas de 30 s de verdad).

## 26. Aviso grande al subir de nivel o desbloquear algo, iconos de minijuegos y «Leer más» más arriba · 16/12/2026

| Cambio | Dónde | Cómo quitarlo |
|---|---|---|
| Al subir de nivel o desbloquear un accesorio/color (también premios de racha) sale una **tarjeta grande arriba** con el pulpo ya llevando lo nuevo, el título del nivel, botón «Ponérselo» (lleva a Perfil › Tu pulpo) y «Vale». Se va sola a los 8 s (se para con el ratón encima); varias seguidas salen en cola. No se repite al recargar (se apunta en `avatar.desbloq` / `nivelVisto` antes de avisar) | `celebrar()` en `js/avatar.js`; estilos `#premio` en `css/base.css` | En `comprobar()` de `js/avatar.js` cambiar `celebrar({...})` por el `U.aviso(texto)` de antes (commit 172c624) |
| Ninguna vía se queda sin aviso: además de al refrescar la cabecera, se comprueba 0,3 s después de guardar sesiones, lecciones, partidas, retos, objetivos o regalos del pulpo (y se refresca la cabecera, que muestra el nivel nuevo) | Envoltorio de `A.set` con `CLAVES_XP` en `js/avatar.js` | Borrar ese bloque «Comprobar también justo después de guardar…» |
| Salta rocas ⛰️ y Burbujas 🐠: antes usaban 🪨 y 🫧, emojis de 2020-21 que Windows 10 no pinta (salía hueco). También cambiado 🫧 por 💧 en las burbujitas del pulpo | `js/juegos/rocas.js`, `js/juegos/burbujas.js`, `js/mascota.js` | Volver a poner los iconos anteriores |
| Evolución › Gráficas y datos: «Leer más: más estadísticas» ahora va encima de «Últimas sesiones» | `montar(main, null, panel)` en `js/vistas/evolucion.js` (nuevo 3.er parámetro `antesDe` en `js/vistas/estad-mas.js`) | Cambiar a `montar(main, panel)` |

Pruebas: `pruebas/avisos.mjs` 8/8 (puerto 8781); `pruebas/racha.mjs` adaptada (lee también la tarjeta) 9/9. Capturas en `capturas/16-12-avisos/`.

## 27. Cinco historias nuevas en «Crea historias» (10 en total) · 16/12/2026

Oscar pidió 5 historias más, de temas a mi elección y publicadas sin preguntar. Todas originales, en español, con personajes inventados (nada de equipos, jugadores ni frases reales). Mismo formato que las anteriores: 7 tramos de unos 500-580 caracteres, 2 decisiones y 4 finales.

| Historia | Temas | Archivo |
|---|---|---|
| La final de los alevines | Fútbol europeo, Fútbol español, Viajes | `data/historias/la-final-de-los-alevines.js` |
| El perro de la mudanza | Perros, Humor | `data/historias/el-perro-de-la-mudanza.js` |
| El zorro del huerto | Animales, Naturaleza | `data/historias/el-zorro-del-huerto.js` |
| La partida sin guardar | Videojuegos, Tecnología, Humor | `data/historias/la-partida-sin-guardar.js` |
| La banda del garaje | Música, Humor, Series y cine | `data/historias/la-banda-del-garaje.js` |

Cómo quitar una: borrar su archivo y su línea en `data/indice.js`. Pruebas: `pruebas/historias.mjs` 7/7 (puerto 8782; recorre cada historia tecleando hasta un final).

## 28. Armario del pulpo ampliado: 109 cosas para personalizarlo · 17/12/2026
Petición de Oscar: «amplía la lista de objetos y personalizaciones que le podemos hacer al pulpo e impleméntala directamente».

| Qué | Dónde | Cómo quitarlo |
|---|---|---|
| 68 objetos nuevos (de 41 a 109): 9 colores, 7 gorros, 5 gafas, 5 complementos de cuello y 5 partes nuevas: **Fondo** (9), **Espalda** (7: capa, alas, globos, mochila cohete, aura), **Estampado** (7, sobre la cabeza y válidos para cualquier color), **En la mano** (10, en el último tentáculo) y **Compañero** (9: pececito, cangrejito, perrito buzo, tortuguita…) | data/avatar.js (listas y requisitos) y js/avatar.js (dibujos, mismo id) | Vaciar o borrar la lista en data/avatar.js |
| Recompensas más vistosas cuanto más avanzas: galaxia (nivel 25), aura dorada y color diamante (nivel 30), dragoncito (28), aureola (26), alas de dragón (23); títulos nuevos en los niveles 30 y 35 | data/avatar.js | — |
| Capas nuevas en el dibujo: `debajo` (fondo + espalda, detrás de los tentáculos) y `piel` (estampado, encima de la cabeza) | js/pulpo.js | Quitar `${debajo}` y `${piel}` |
| Armario por pestañas (una parte cada vez, con contador «tengo/total»), resumen «X de 109 cosas · lo siguiente: …», botones 🎲 Al azar y Quitar todo | js/avatar.js (`armario`, `miniatura`, `resumenArmario`, `azar`, `quitarTodo`) y css/app.css (final) | — |
| El botón «Ponérselo» del aviso grande se lo pone de verdad y abre su pestaña | js/avatar.js (`celebrar`) | — |
| Compañero flotando y aura girando (se paran con «reducir movimiento»); el fondo no sale en el pulpo que vuela al arrastrarlo | css/app.css | — |

Todo se desbloquea con los requisitos que ya había (nivel, lecciones, estrellas, niveles, finales, racha, ppm, partidas y retos), así que lo ya practicado cuenta. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/objetos.mjs` (9/9, puerto 8783; con `CAPTURAS=carpeta` guarda capturas y un catálogo con todos los dibujos). Se adaptó racha.mjs (los premios de racha están ahora en su pestaña). Capturas en capturas/17-12-armario/.

## 29. Gráficas de velocidad y precisión por sesión, día, semana o mes · 17/12/2026
Idea de Oscar del 16/12 (estaba en la lista de ideas; ya hecha). Primera versión (c6bcdb4, publicada) agrupaba en medias por día/semana/mes; Oscar aclaró que lo quería así y se rehízo:

| Qué | Dónde | Cómo quitarlo |
|---|---|---|
| Selector **Ver por: Sesión · Día · Semana · Mes** encima de las gráficas de **Velocidad** y **Precisión** de Evolución › Gráficas y datos (práctica y examen separados, como antes). **Sesión**: lo de siempre (últimas 80). **Día**: cada sesión de ese día en su hora (eje 14:30…). **Semana**: de lunes a domingo, un punto por día con su media. **Mes**: todos los días del mes (eje 1…31), un punto por día. Medias ponderadas por el tiempo de cada sesión; al pasar el ratón: «martes 15/12 · práctica: 38 ppm (media de 3 sesiones)» | `js/vistas/evolucion.js` (`TRAMOS`, `periodo`, `mediasPorDia`, `dibujarTramo`), `js/graficas.js` (opciones `xRango` y `xTicks`), `css/app.css` (bloques `.tramo` y `.tramo-nav` al final) | Borrar el `<div class="tramo">` en `graficas()`; queda fijo en «Sesión» |
| Flechas **‹ ›** con el periodo que se ve («Hoy, jueves 17/12», «Esta semana (14/12 – 20/12)», «Este mes: diciembre de 2026») para ir a días, semanas o meses anteriores | mismo sitio | — |
| Se recuerda la elección por perfil (el periodo vuelve siempre al actual) | clave `tramoGraficas` | — |

Pruebas: `NODE_PATH=$(npm root -g) node pruebas/tramos.mjs` (11/11, puerto 8784: por defecto, día por horas, ayer y día vacío, semana lun-dom y semana pasada, mes 1-31 y mes anterior, precisión, se recuerda, sin errores, oscuro y móvil claro/oscuro sin scroll lateral). Capturas en capturas/17-12-graficas-tramo/.

## 30. Minijuegos fáciles al principio de Iniciación y los difíciles más adelante · 18/12/2026
Pedido por Oscar: su pareja empezó desde F y J y los minijuegos se le hacían complicados al principio. Se ordenan por dificultad real (prisa, cuántas teclas a la vez y si hay que escribir palabras enteras) y entran en las lecciones según el avance. Rama `claude/project-thread-hgup6n`. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/juegos-faciles.mjs` (8/8, puerto 8785); también pasan `fase3.mjs` (13/13) y `guia.mjs` (10/10). Captura en `capturas/18-12-minijuegos/`.

| Cambio | Archivos | Cómo quitarlo |
|---|---|---|
| **Dificultad de cada minijuego** en un solo sitio: Fácil = Carriles, Escalada, ¿Qué tecla es?, Burbujas (lenta); Medio = Cangrejos, Eco; Difícil = Salta rocas, Pesca de palabras, Contrarreloj, Al compás | `js/vistas/iniciacion.js` (`DIFICULTAD`, `DESDE`) | — |
| **Lecciones 1-3 solo con fáciles, 4-6 añaden Cangrejos y Eco, y desde la 7 (E e I) entran los difíciles.** Las lecciones siguen con 6 ejercicios; desde la 7 el reparto es el mismo de antes. Las 4 lecciones escritas a mano cambian: 1 = Carriles, Escalada, ¿Qué tecla es?, Burbujas (fuera Contrarreloj); 2 = Burbujas en vez de Cangrejos; 3 = ¿Qué tecla es? en vez de Eco; 4 = Burbujas y Cangrejos en vez de Pesca y Salta rocas | `js/vistas/iniciacion.js` (`generar`), `data/lecciones/ini-01…04.js` | `DESDE = {1:0, 2:0, 3:0}` y `git checkout 6a0add6 -- data/lecciones` |
| **Más lento al principio**: Burbujas y Cangrejos en las lecciones empiezan a 0,6 (antes 0,95) y llegan a 0,95 en la 6.ª; después suben como antes hasta 1,5. En las 3 primeras, 10 burbujas por partida (antes 14-18) | `js/vistas/iniciacion.js` (`velLeccion`) | Volver a `Math.min(1.5, 0.95 + idx * 0.025)` |
| **Quien empieza** (no ha dicho que ya sabe y lleva menos de 6 lecciones): la sala de Minijuegos sale de serie en «Tranquilo», y el reto del día y el mini reto de Octavio solo le proponen minijuegos fáciles | `js/vistas/juegos.js` (`pref`), `js/retos.js`, `js/guia.js` (`MECA.iniciacion.principiante`) | Quitar la condición `principiante()` en esos 3 sitios |
| **Sala de Minijuegos de fácil a difícil** con etiqueta Fácil/Medio/Difícil en cada tarjeta (nada se bloquea en la sala) | `js/vistas/juegos.js` (`ORDEN`, `NIVEL`), `css/app.css` (`.jg-dif`) | Orden anterior anotado en el código |
| **Arreglo**: algunos días el reto del día «Juega 2 partidas de…» apuntaba a un minijuego inexistente (5 días de cada 400) por un desplazamiento con signo | `js/retos.js` (`>>>`) | — |

Para deshacerlo todo: `git revert` del commit de esta sección.

## 31. Pase de retos con dificultades: superar retos de precisión y ppm · 18/12/2026
Pedido por Oscar: «poner distintas dificultades a las cosas; en el pase de batalla, que sea ir superando retos de x precisión y x ppm». No existía un pase como tal, así que se crea sobre el sistema de XP y armario del pulpo. Rama `claude/project-thread-erkffa`. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/pase.mjs` (10/10, puerto 8786, ~45 s). Capturas en `capturas/18-12-pase/`.

| Cambio | Archivos | Cómo quitarlo |
|---|---|---|
| **Pestaña «🏁 Pase»** (#/pase, tras Objetivos): tres pistas a elegir, **Fácil 🌱, Medio ⚡ y Difícil 🔥**, con 15 retos cada una que se superan en orden. Cada reto pide escribir un tiempo mínimo a una velocidad y una precisión mínimas: Fácil 30 s, de 10 a 30 ppm y de 88 a 94 %; Medio 45 s, de 25 a 50 ppm y de 92 a 96 %; Difícil 60 s, de 45 a 80 ppm y de 95 a 98 %. La pista que encaja con cómo escribe cada uno sale marcada «para ti» (y elegida de serie) | `js/pase.js` (`PISTAS`: cambiar ahí los números), `index.html` (línea del menú), `css/app.css` (bloque «Pase de retos») | Borrar `js/pase.js`, su línea en `js/datos.js`, la línea `#/pase` de `index.html` y el bloque CSS |
| **Cómo se supera**: botón «¡A por él!» (prueba cronometrada con el tiempo del reto; Fácil usa palabras sencillas en minúscula, Medio y Difícil textos de tus temas) o cualquier práctica, examen, historia… que dure lo pedido y lo cumpla (avisa al superarlo). Como mucho un reto por sesión. Si no llega, dice exactamente qué faltó («2 ppm más», «3 puntos más de precisión»). Empieza de cero: lo practicado antes no cuenta | `js/pase.js` (`evaluar`, se engancha a `MECA.estad.registrar`) | — |
| **Premios**: +20 / +35 / +60 XP por reto según la pista, y en los retos 5, 10 y 15 de cada pista un objeto nuevo del armario (9 en total, solo se consiguen así): Fácil = Insignia de hoja, Brote nuevo, Pradera; Medio = Gafas deportivas, Cronómetro, Alas de rayo; Difícil = Casco de carreras, Llamas, Fondo de campeón | `data/avatar.js` (requisitos `paseFacil`/`paseMedio`/`paseDificil`), `js/avatar.js` (dibujos, XP y textos de requisito) | Borrar esos 9 objetos de `data/avatar.js` |
| **Objetivos** muestra arriba una línea con el reto en el que vas y enlace al pase | `js/vistas/evolucion.js` | Quitar `MECA.pase.linea()` |
| Se guarda en la clave `pase` del perfil (entra en exportar/restaurar y en «Borrar historial») | `js/almacen.js` | — |

> **Cambiado el 18/12/2026 por la noche (§35):** el pase pasa a ser **semanal**, con 10 retos por semana y la dificultad fija hasta el lunes. Lo de arriba describe la primera versión.

## 32. Mini tutorial de 4 tarjetas para quien empieza · 18/12/2026
Idea 4 de la lista de Oscar («hazla como tú quieras»). En vez de explicar las 11 pestañas una a una (eso ya lo hacen las tarjetas de Inicio, §24), las agrupa en **4 ideas** con Octavio: 1) Aprende desde cero (Aprender, Minijuegos); 2) Practica con lo que te gusta (Entrenador personal, Práctica, Crea historias); 3) Mira cuánto mejoras (Examen, Fallos, Evolución); 4) Unos minutos al día y tu pulpo crece (Objetivos, XP y ropa en Perfil y ajustes). Rama `claude/project-thread-bw878t`. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/tutorial.mjs` (9/9, puerto 8787); también pasan `alta.mjs` 9/9, `pestanas.mjs` 10/10, `guia.mjs` 10/10 y `avisos.mjs` 8/8. Capturas en `capturas/18-12-tutorial/`.

| Cambio | Archivos | Cómo quitarlo |
|---|---|---|
| **Ventana con 4 tarjetas** (pulpo del perfil, «1 de 4», título, 2 frases, chips de las pestañas, puntos, Atrás/Siguiente, «¡A teclear!» al final). Mientras está abierta, las pestañas de las que habla **brillan en el menú** (en PC; en móvil el menú va plegado) y el menú no se puede pulsar. Teclas: → ← para moverse, Esc para cerrar | `js/tutorial.js` (textos en `pasos()`), bloque «Mini tutorial» al final de `css/app.css` | Borrar `js/tutorial.js`, su línea en `js/datos.js` y el bloque CSS |
| **Cuándo sale**: una sola vez, en la primera página tras terminar las 2 pruebas iniciales y elegir objetivos (Inicio, o Aprender si empieza de cero). No sale a perfiles antiguos ni a quien se saltó las pruebas antes del 16/12. Se puede saltar («Saltar el tutorial», ✕, Esc o clic fuera) | `tras()` en `js/tutorial.js`, llamada en `ir()` de `js/app.js` | Borrar la línea `MECA.tutorial.tras(r)` de `js/app.js` (deja de salir solo, pero se puede ver desde Perfil) |
| **Volver a verlo**: botón «🐙 Ver el mini tutorial» arriba en Perfil y ajustes, o el enlace `#/perfil/tutorial` | `js/vistas/perfil.js` (`#verTut`) | Borrar el botón y su línea |
| Se apunta en los ajustes del perfil (`tutorialVisto: 'AAAA-MM-DD'`), así entra en exportar/importar sin tocar `js/almacen.js` | `js/tutorial.js` | — |
| **Si se publica el Pase** (§31, rama `claude/project-thread-erkffa`): la 4.ª tarjeta lo menciona sola («y en el Pase superas retos de velocidad con premio») y lo ilumina en el menú. No hay que tocar nada; al juntar las ramas, `js/datos.js` cambia en líneas distintas | `pasos()` en `js/tutorial.js` | — |
## 33. «Crea historias» pasa a ser una pestaña de Práctica (menú de 11 a 10 pestañas) · 18/12/2026
Pedido por Oscar para reducir pestañas del menú (de las propuestas, por ahora solo esta). Rama `claude/project-thread-e77ypd`.

| Cambio | Archivos | Cómo quitarlo |
|---|---|---|
| Fuera **Crea historias** del menú principal; ahora es la última pestaña de Práctica, **✨ Crea historias** (Textos, Ejercicios rápidos, Mis textos, Libros, Citas, Crea historias), con su frase de explicación debajo | `index.html`, `js/vistas/practica.js` (`cabecera`, `QUE.historias`, `render`), `js/vistas/historias.js` (`lista` recibe la cabecera de Práctica; `BASE`) | Volver a poner `<li><a href="#/historias" data-r="historias">Crea historias</a></li>` tras Práctica en `index.html` y quitar la línea de redirección de `js/app.js` |
| Dirección nueva `#/practica/historias` y `#/practica/historias/<id>`; las viejas `#/historias…` redirigen solas (marcadores, enlaces antiguos) | `js/app.js` (`ir`) | La línea `if (r === 'historias')` |
| Inicio (tarjeta Crea historias y «Seguir la historia»), reto del día, mini reto y «Seguimos donde lo dejamos» apuntan a la dirección nueva; la última historia se sigue guardando como `{ r: 'historias', id }` (vale para perfiles antiguos) | `js/guia.js`, `js/vistas/hola.js`, `js/retos.js`, `js/vistas/inicio.js` | Sin cambiar no se rompe nada: las viejas redirigen |
| El consejo de Aprender cuenta Crea historias como sección aparte, igual que antes | `js/consejo-aprender.js` (`tras`) | — |

**Mini tutorial (§32)**: su tarjeta 2 ahora dice «…En **Práctica** escribes textos de tus temas y, dentro de Práctica, en **Crea historias** decides cómo sigue la historia», y ya no ilumina una pestaña «Historias» (solo Entrenador y Práctica) (`js/tutorial.js`).

Pruebas: `NODE_PATH=$(npm root -g) node pruebas/historias-practica.mjs` (7/7, puerto 8788); ajustadas `pestanas.mjs` P1/P2 (10/10); siguen pasando `historias.mjs`, `practica.mjs`, `guia.mjs`, `extras.mjs` (usan las direcciones viejas, así que prueban también la redirección). Capturas en `capturas/18-12-historias-practica/`.

Para deshacerlo todo: `git revert` del commit de esta sección.

## 34. Tiempo que ahorras al escribir más rápido y por qué merece la pena la técnica · 18/12/2026

Idea 3 de Oscar. Todo en `js/ahorro.js` (clave por perfil `ahorro`). Son estimaciones: cuentan solo el tiempo tecleando.

| Qué | Dónde | Cómo quitarlo |
|---|---|---|
| Calculadora: con tu ppm actual (media de las 5 últimas sesiones; 40 si no hay) y una meta (+20 por defecto, botones +10/+20/+30) muestra los minutos que ahorras por cada 1.000 palabras, y al día y al año con uso ligero (~1.000 palabras/día), normal (~3.000) o intenso (~6.000). Al año = de 230 días (5 a la semana) a 365. Ej.: 40→60 ppm = 8 min/1.000 palabras, 25 min/día y 96-152 h/año en uso normal. | Evolución › subpestaña «Tiempo ahorrado» (`#/evolucion/ahorro`), no es pestaña del menú | Línea `PESTANAS.push(['ahorro'…])` en `js/vistas/evolucion.js` |
| Frase en el resultado: «Al empezar (25 ppm), 3.000 palabras te llevaban 2 h; a esta velocidad, 75 min. Ya ahorras…» o, si no has mejorado aún, «a esta velocidad 3.000 palabras te llevan 75 min; con 10 ppm más, 60». Con ✕ para no volver a verla (`ahorro.frase=false`). | Resultado del examen (con enlace a la calculadora) y de las pruebas de nivel del alta (sin enlace; no en principiantes) | Las llamadas a `MECA.ahorro.frase` en `js/vistas/examen.js` y `js/vistas/prueba.js` |
| Tarjeta «¿Por qué aprender la técnica?»: techo 40-55 ppm sin técnica frente a 60-80 o más con ella, menos errores y ritmo constante, menos cansancio; «rangos orientativos; al principio irás algo más lento». Cerrable con ✕ (`ahorro.tecnica=false`), no vuelve a salir. | Intro de la prueba inicial (solo quien ya sabe escribir) y mapa de Iniciación | Las llamadas a `MECA.ahorro.tarjetaTecnica` en `js/vistas/prueba.js` e `js/vistas/iniciacion.js` |

Quitarlo todo: borrar `js/ahorro.js` y su línea en `js/datos.js` (el resto comprueba `if (MECA.ahorro)`) y el bloque «Tiempo ahorrado» de `css/app.css`. Pruebas: `NODE_PATH=$(npm root -g) node pruebas/ahorro.mjs` (puerto 8789, ~2 min). Capturas en `capturas/18-12-ahorro/`.

## 35. Pase de retos semanal con la dificultad fija hasta el lunes · 18/12/2026
Pedido por Oscar: «que sea semanal y que una vez elijas la dificultad no puedas echarte atrás, porque si no, no sirve de nada ir cambiando de dificultad. Al principio de la semana te pregunta si lo quieres jugar con un aviso y que selecciones la dificultad». Rama `claude/project-thread-mq17kq` (sobre §31 y §32). Publicado en main y gh-pages con su sí (se fue a dormir y pidió publicarlo directamente). Pruebas: `NODE_PATH=$(npm root -g) node pruebas/pase.mjs` (12/12, puerto 8786, ~1 min 30 s). Capturas en `capturas/18-12-pase-semanal/`.

Decisiones tomadas (Oscar dijo «decide tú»):
- **Semana = de lunes a domingo, hora del navegador.** El lunes empieza otra; no hace falta ninguna tarea programada: al abrir la web se nota el cambio de semana.
- **10 retos por semana** (antes 15 de golpe): unos 2 al día cabe en una semana normal. Suben menos que antes para que se puedan acabar en 7 días: Fácil 30 s, 10→24 ppm, 88→93 %; Medio 45 s, 25→42 ppm, 92→95 %; Difícil 60 s, 45→68 ppm, 95→97 %. Quien acabe una semana puede subir de dificultad la siguiente.
- **Lo no superado se pierde el domingo a medianoche.** La semana se guarda en un historial («La semana pasada: 7 de 10 retos en Medio», que sale en el aviso del lunes).
- **Los 9 objetos del armario no se pierden y siguen acumulándose**: se ganan al llevar 5, 10 y 15 retos superados **en total** en cada dificultad, sumando semanas (Fácil: semana 1 da 2 objetos y la 2.ª el 3.º). Lo ya desbloqueado nunca se quita. En el camino se ve en qué reto de la semana cae cada premio.
- **Completar los 10 retos de la semana da XP extra** (3 × la XP de un reto: +60 / +105 / +180).
- **Aviso grande al empezar la semana** (ventana en el centro con el pulpo): «¿Quieres jugarlo esta semana?», 3 tarjetas Fácil/Medio/Difícil (con «para ti» en la recomendada), botón «Jugar esta semana en …» y «Esta semana no juego». Hay que contestar (Esc no lo cierra). Sale en la primera sección que abras en la semana, no durante las pruebas de un perfil nuevo, ni en el saludo, ni encima del mini tutorial (§32: sale en la sección siguiente), ni mientras escribes. Un perfil nuevo lo ve en cuanto termina el alta.
- **Si dices que no**, esa semana no hay pase y las prácticas no cuentan. Desde la pestaña Pase puedes apuntarte más tarde («Me lo he pensado: quiero jugar»); entonces la dificultad también queda fija. Lo que nunca se puede es cambiar de una dificultad a otra.
- **Sin pestañas nuevas**: todo va dentro de la pestaña «🏁 Pase» que ya existía y de la línea de Objetivos.

| Cambio | Archivos | Cómo quitarlo |
|---|---|---|
| **Pase semanal**: clave `pase` con `semana` (lunes), `pista` (null = sin decidir, `'no'`, o la dificultad), `hechos` de la semana, `total` por dificultad (da los objetos) e `historial`. Convierte sola la versión de §31 (sus retos pasan a `total`). `elegir()` se niega si ya hay dificultad | `js/pase.js` (`N`, `PISTAS`, `EXTRA`, `leer`, `elegir`, `evaluar`) | Volver a la versión de §31: `git revert` de los commits de esta sección |
| **Aviso del lunes** (`dialog.ps-dlg`). No sale con navegador automático (`navigator.webdriver`) para no tapar las pruebas de otras partes; `pase.mjs` lo activa con `MECA.pase.avisoEnPruebas = true` | `js/pase.js` (`quizaPreguntar`, `abrirAviso`, `htmlElegir`), bloque «Pase de retos» de `css/app.css` | Borrar las 3 líneas `window.addEventListener`/`quizaPreguntar()` tras `abrirAviso` (entonces se elige al entrar en la pestaña Pase) |
| **Pestaña Pase**: sin cambiar de dificultad; arriba «⚡ Medio 🔒 fija hasta el lunes», semana, días que quedan, retos x/10 y premios conseguidos de 9; camino de 10 retos con el dibujo del premio donde toca; «¡Semana completada!» al acabar. Sin decidir o con «no», la misma elección del aviso dentro de la página | `js/pase.js` (`vistaPista`, `vistaJugar`), `css/app.css` | — |
| **Objetivos**: la línea del pase dice el reto de la semana, «Semana nueva: elige…» o «Esta semana no juegas» | `js/pase.js` (`linea`) | — |
| Texto de requisito de los 9 objetos: «… (se suman todas las semanas)» | `js/avatar.js` (`REQ_TXT`) | — |
| El texto de «¡A por él!» es más largo (1.000 caracteres por minuto) para que no se acabe antes de tiempo a quien escribe muy rápido | `js/pase.js` (`texto`) | — |

Para deshacerlo todo: `git revert` de los commits de esta sección.

## 36. El pulpo de Práctica y Aprender lleva tu personalización, y el Examen pasa a ser una pestaña de Práctica · 19/12/2026
Pedido por Oscar: «El pulpo en las pestañas de práctica y de aprender aparece con la configuración básica… Vamos a incluir dentro de la pestaña de práctica la subpestaña de examen. Así nos queda una pestaña menos arriba. Dentro de práctica, el orden de las subpestañas quiero que sea examen, textos, ejercicios rápidos, crea historias, mis textos, libros y citas». Rama `claude/project-thread-xttbjw`, publicado en main y gh-pages sin preguntar (Oscar lo pidió así). Pruebas: `NODE_PATH=$(npm root -g) node pruebas/examen-practica.mjs` (9/9, puerto 8790; con `CAPTURAS=carpeta` guarda capturas móvil/PC claro/oscuro). Capturas en `capturas/19-12-examen-practica/`.

| Cambio | Archivos | Cómo quitarlo |
|---|---|---|
| `MECA.miPulpo(op)`: el pulpo del perfil activo (color, ropa, accesorios) o el básico si no hay perfil. Lo usan la cabecera de Práctica (y sus pestañas), Crea historias, Iniciación (portada, «seguimos», presentaciones de tecla, cierre), Intermedio y el consejo de Aprender | `js/pulpo.js`, `js/vistas/practica.js`, `historias.js`, `iniciacion.js`, `intermedio.js`, `js/consejo-aprender.js` | Cambiar `MECA.miPulpo(` por `MECA.pulpo(` |
| **Examen dentro de Práctica**, primera pestaña (⏱️ Examen, Textos, Ejercicios rápidos, Crea historias, Mis textos, Libros, Citas). `#/practica` sigue abriendo Textos; el Examen está en `#/practica/examen`. Menú de 11 a 10 pestañas | `js/vistas/practica.js` (`cabecera`, `QUE`, `render`), `js/vistas/examen.js` (recibe `cabecera`/`enlazar`), `index.html` | Volver a poner `<li><a href="#/examen" data-r="examen">Examen</a></li>` y quitar la redirección |
| `#/examen` redirige a `#/practica/examen`; los enlaces internos (Inicio, bocadillo, reto del día, Objetivos sin datos) ya apuntan a la dirección nueva; el tutorial dice «Examen (dentro de Práctica)» | `js/app.js`, `js/guia.js`, `js/retos.js`, `js/vistas/inicio.js`, `js/vistas/evolucion.js`, `js/tutorial.js` | — |

## 37. Todas las gráficas de «Gráficas y datos» siguen el tramo Sesión / Día / Semana / Mes · 19/12/2026

Antes solo velocidad y precisión cambiaban con «Ver por»; ahora las seis gráficas usan el mismo periodo (y las flechas ‹ ›):

| Gráfica | Sesión | Día | Semana | Mes |
|---|---|---|---|---|
| Constancia (minutos) | minutos de cada una de las últimas 30 sesiones | minutos por hora de ese día | minutos de cada día lun-dom | minutos de cada día del mes |
| Largos frente a cortos | últimas 80 sesiones | ese día | esa semana | ese mes |
| Mejora por fila (% error) | cada sesión | cada sesión del día | cada día | cada día |
| Mejora por tecla | primeras semanas frente a últimas (como antes) | ese día frente a los 7 anteriores | frente a la semana anterior | frente al mes anterior |

- Títulos y subtítulos cambian con el tramo (p. ej. «Constancia del mes · minutos por día»).
- Datos nuevos (js/estadisticas.js): cada sesión guarda `fl` (aciertos/fallos por fila) y la clave por perfil `teclasDia` guarda teclas por día (190 días; también suma minijuegos). Antes solo había teclas por semana, así que **filas y teclas se llenan desde el 19/12/2026**; hasta entonces salen avisos («Hacen falta dos días con datos»).
- «Leer más: más estadísticas» no cambia (sigue siendo semanal).
- Cómo quitarlo: en js/vistas/evolucion.js borra la llamada `dibujarOtras(...)` al final de `dibujarTramo` y la función `dibujarOtras` (las gráficas quedarían vacías: habría que recuperar el bloque anterior del commit 71eea48).
- Pruebas: `NODE_PATH=$(npm root -g) node pruebas/tramos-todas.mjs` (11/11, puerto 8791); pruebas/tramos.mjs sigue 11/11. Capturas en capturas/19-12-graficas-todas/.

## 38. Calculadora de tiempo ahorrado: etiqueta «Ahorras» y uso diario del ordenador · 19/12/2026
Pedido por Oscar: que quede clarísimo que las cifras son ahorro y que cada perfil de uso indique también cuánto ordenador se usa al día. Rama `claude/project-thread-5fkqcg` (sobre main b51b5d1), publicado en main y gh-pages con su sí.
- Cada tarjeta de Evolución › Tiempo ahorrado muestra «Ahorras **9 min** al día» y «Ahorras **35-55 h** al año» (antes solo «9 min al día»).
- Bajo el nombre de cada perfil, primero el uso estimado de ordenador y luego las palabras: ligero «~1 h de ordenador al día», normal «~3-4 h», intenso «~6-8 h» (estimación mía: teclear es una parte del tiempo de ordenador, el resto es leer, buscar, pensar).
- Dónde: `js/ahorro.js` (`USOS`, campo `pc`, y la plantilla de `.ah-uso`). Cómo quitarlo: `git revert` del commit.
- Pruebas: `NODE_PATH=$(npm root -g) node pruebas/ahorro.mjs` (11/11). Capturas en capturas/19-12-ahorro-etiqueta/.

## 39. Pestaña «Calentamiento» en Práctica (no cuenta para estadísticas) · 19/12/2026
Pedido por Oscar: un modo de práctica para entrar en calor, porque los primeros intentos del día salen mal y no deberían contar. Colocado como **primera pestaña de Práctica** (orden: Calentamiento, Examen, Textos, Ejercicios rápidos, Crea historias, Mis textos, Libros, Citas). Publicado en main y gh-pages con su sí.
- Texto largo (unas 220 palabras o más, uniendo textos de tus temas), **sin cronómetro, sin ppm y sin precisión** a la vista (solo la barra de progreso); los fallos se corrigen con retroceso y no frenan.
- **No guarda nada**: no llama a `MECA.estad.registrar`, así que no entra en estadísticas, rachas, retos, pase ni XP (todo eso se calcula a partir de las sesiones guardadas). Solo el contador de «tiempo de uso de la web» sigue sumando minutos abiertos, como en cualquier pantalla.
- Al terminar: mensaje de ánimo de Octavio (con tu pulpo personalizado) y botones «Pasar al Examen», «Ir a Textos» y «Seguir calentando».
- Dónde: `js/vistas/calentamiento.js` (nuevo), pestaña y frase en `js/vistas/practica.js`, línea en `js/datos.js`, 3 líneas de CSS al final de `css/app.css`. Cómo quitarlo: borra el archivo, su línea en datos.js y la pestaña/`QUE` en practica.js.
- Pruebas en navegador (PC claro y móvil oscuro): cifras en vivo ocultas, el final aparece y `sesiones` queda igual. Capturas en capturas/19-12-calentamiento/.

## 40. Reto del pase con «0 ppm, sesión demasiado corta» sin motivo (teclas perdidas) · 19/12/2026
Aviso de Oscar: a veces, tras escribir a 40 y pico ppm, el reto del pase (p. ej. Reto 10 de 10, Medio) salía con 0 ppm, 0 % y 1 error, y «Esta vez no… la sesión ha sido demasiado corta».
- **Causa principal (reproducida en el navegador):** tras fallar la primera letra, pulsar **Tab** (el antiguo atajo de reiniciar de la v1) movía el foco del campo de escritura a una casilla de debajo del teclado («Colores por dedo»…). El reloj seguía en marcha pero **todas las pulsaciones se perdían** (el manejador global no devolvía el foco si estaba en un `input`, casillas incluidas). Al acabar el tiempo salía una sesión de 1 pulsación y 45 s.
- **Causa secundaria:** al reiniciar (↻ o atajo) en vistas con `onReiniciar` (pase, etc.) el motor viejo seguía con su reloj y, al cumplirse el tiempo, llamaba a `onFin` con su sesión de 1 pulsación, tapando el resultado real.
- **Arreglos:** (1) `js/motor.js`: con el reloj en marcha, Tab no saca el foco del texto; (2) `js/app.js`: casillas, botones y deslizadores ya no impiden que la letra vuelva al texto (solo los campos de texto); (3) `js/motor.js`: `reiniciar()` con `onReiniciar` destruye el motor viejo, `destruir()` marca la sesión como terminada y `tick()` se detiene si la vista ya no está en pantalla.
- Otros modos: el motor es el mismo en Práctica, Examen, Fallos, lecciones e Historias, así que el arreglo les alcanza a todos (el fallo solo era visible en pruebas con reloj).
- Prueba: `NODE_PATH=$(npm root -g) node pruebas/pase-sin-teclas-perdidas.mjs` (servidor en :8123); además, reto de 45 s completo en navegador: 62 ppm, 100 %, reto superado.

## 41. Banco de textos: lote 1 de la ampliación (Real Zaragoza, zar-10 a zar-39) · 19/12/2026
Primer lote de los 20 de PROMPT-AMPLIAR-TEXTOS.md, generado por otra IA y pegado por Oscar. Archivo `data/textos/futbol-zaragoza-4.js` (30 textos: 12 cortos, 10 medios, 8 largos), registrado en `data/indice.js`. El tema Real Zaragoza pasa de 9 a 39 textos.
- El mensaje llegó con entidades HTML (`&#39;` = apóstrofo) solo en los delimitadores; ningún texto llevaba apóstrofos, así que se decodificaron sin más.
- Validación con `herramientas/validar-lote.js` (carpeta del proyecto): la IA entregó 11 cortos y 11 medios, y `zar-23` medía 470 (mínimo 480). Ajustes mínimos: `zar-23` ampliado con «entre un recibo y una tarjeta»; `zar-39` recortado a texto corto (280 caracteres) para cuadrar 12/10/8. Resto sin cambios.
- Comprobado en navegador (Playwright, file://): carga sin errores y `MECA.datos.textos` de futbol-zaragoza tiene 39.
- Cómo quitarlo: borra el archivo y su línea en `data/indice.js`.
- Para los 19 lotes siguientes: `node herramientas/validar-lote.js data/textos/<archivo>.js --corto N --medio N --largo N --desde NN --prefijo xxx` (`--decodificar` limpia entidades HTML).

## 42. Banco de textos: lote 2 de la ampliación (Fútbol español y Liga, liga-07 a liga-36) · 20/12/2026
Segundo lote, generado por otra IA y pegado por Oscar. Archivo `data/textos/futbol-liga-3.js` (30 textos: 11 cortos, 11 medios, 8 largos), registrado en `data/indice.js`. El tema Fútbol español y Liga pasa de 6 a 36 textos (liga-01 a 06 intactos).
- Entidades HTML solo en los delimitadores (`&#39;`); ningún texto llevaba apóstrofos.
- Validado con `validar-lote.js --desde 7 --prefijo liga`: sin ids ni títulos repetidos contra el banco. Único ajuste: `liga-32` medía 479 (mínimo 480), se añadió «en voz alta». No se rebalanceó a 12/10/8.
- Cómo quitarlo: borra el archivo y su línea en `data/indice.js`.

## 43. Calentamiento con modo de fallo y aviso ocasional del tiempo ahorrado · 21/12/2026
- **Calentamiento** (`js/vistas/calentamiento.js`): ya no fuerza `fallo: 'seguir'`; usa el mismo modo que la práctica (ajuste `modoFallo`, de serie «2.º error seguido bloquea sin contar error»). Sigue sin guardar nada.
- **Aviso ocasional de ahorro** (`MECA.ahorro.aviso(ses)` en `js/ahorro.js`, bloque 4): tras una práctica de texto (`practica.js`, nota del resultado) sale «si subes de X a X+10 ppm ahorrarías ~N min en 3.000 palabras» con enlace a `#/evolucion/ahorro`. Solo 1 de cada `INTERVALO` = 5 sesiones válidas (validez.js, ≥20 s, ≥10 ppm); nunca en el alta ni a principiantes (`MECA.iniciacion.principiante`). ✕ lo cierra (solo ese); «No más avisos» pone `ahorro.ocasional=false`. Contadores en la clave `ahorro` (`n`, `ult`). El examen y las pruebas de nivel ya traían su frase propia (§34).
- Pruebas: `pruebas/calent-ahorro.mjs` 8/8 (puerto 8792). Captura: `capturas/21-12-ahorro-aviso/`.
- Quitarlo: borrar el bloque 4 de `ahorro.js` y la llamada en `practica.js`; en calentamiento no hay nada que quitar.

## 44. Modo sin conexión e instalable (PWA) · 24/12/2026
Idea pendiente nº2. La web se guarda en el dispositivo, funciona sin internet y se puede instalar como aplicación. Sigue abriéndose en file:// (scripts clásicos; allí simplemente no se registra nada).
- **Qué se añade** (cada cosa en su commit): (1) `manifest.webmanifest` + iconos `img/icono-192.png`, `icono-512.png`, `icono-maskable-512.png` (el pulpo del favicon) y el `<link rel="manifest">`; (2) `sw.js`, el service worker; (3) `js/conexion.js` con los avisos y la instalación, panel «Sin conexión e instalar» en Perfil y ajustes, chip «● Sin conexión» en el pie y barra «Puedes instalar Octavio» (una vez; «Ahora no» la quita para siempre); (4) `pruebas/sin-conexion.mjs`.
- **Caché:** al instalarse guarda todo (portada, CSS, imágenes, código y datos). La lista no se mantiene a mano: se lee de `js/datos.js` y `data/indice.js`, así que añadir un texto o un archivo ahí basta. Con red pide siempre la versión nueva (revalida) y actualiza la copia; sin red, o si tarda más de 4 s, usa la copia. Así las actualizaciones llegan en la siguiente carga y no se mezclan versiones. Tipografías de Google: se guardan al verlas; sin ellas, letra del sistema.
- **Actualizaciones y datos:** el service worker no toca `localStorage` (prefijo `meca2.`). Aviso «Hay una versión nueva… recarga» al instalarse un `sw.js` nuevo. Solo hay que subir `VERSION` en `sw.js` para purgar archivos BORRADOS de la web; para contenido nuevo no hace falta.
- **Qué funciona sin conexión:** lecciones, práctica, historias, examen, fallos, minijuegos, pase, estadísticas, perfil, exportar/importar. **Necesita internet:** contador de visitas (GoatCounter), tipografías la primera vez y el futuro multijugador.
- **Para el multijugador:** `MECA.conexion.enLinea()`, `MECA.conexion.requiere('Las salas')` (devuelve false y avisa amable si no hay red) y el evento `meca:conexion`. Las salas deben llamar a `requiere` antes de abrir conexión; el service worker no intercepta otros dominios, así que el servidor del multijugador irá siempre por la red.
- **Instalar:** Chrome/Edge/Android: botón en la barra o en el panel. iPhone/iPad: Compartir › Añadir a pantalla de inicio (el panel lo explica). Ojo: la web instalada guarda los datos aparte del navegador (igual que ya pasaba al añadirla a la pantalla de inicio); para pasarlos, Exportar/Importar.
- **Pruebas** (Chromium, `NODE_PATH=$(npm root -g) node pruebas/sin-conexion.mjs`, servidor en :8793): 153 archivos guardados; recarga sin red sin fallos de carga ni errores; `meca2.*` intacto; chip visible y oculto al volver; `requiere()` avisa; panel «Lista para usar sin conexión»; file:// carga sin service worker. Capturas del panel y la barra en PC y móvil, claro y oscuro, en `capturas/24-12-sin-conexion/`.
- **Cómo quitarlo:** revertir los commits, o borrar `sw.js`, `manifest.webmanifest`, `js/conexion.js` y los iconos, y sus líneas en `index.html`, `js/datos.js`, el panel en `js/vistas/perfil.js` y el bloque final «Sin conexión» de `css/app.css`. Quien ya la tenga instalada: `navigator.serviceWorker.getRegistrations().then(r => r.forEach(x => x.unregister()))`.
- **Sin publicar:** pendiente del sí de Oscar para main y gh-pages.

## 45. Banco de textos: lote 3 de la ampliación (Fútbol europeo, eur-07 a eur-36) · 24/12/2026
Archivo `data/textos/futbol-europa-3.js` (30 textos: 11 cortos, 11 medios, 8 largos) registrado en `data/indice.js`. Fútbol europeo pasa de 6 a 36 textos. Validado con `validar-lote.js --desde 7 --prefijo eur --decodificar` (los delimitadores llegaron como `&#39;`). Ajustes mínimos: `eur-12` (1217 → quitado «junto a otros aficionados»), `eur-24` (1209 → quitados «pequeños» y «muy»), `eur-17` (479 → «pequeño espacio»), `eur-32` (473 → «pequeña y ligera»). Comprobado en navegador (file://): carga sin errores y el tema tiene 36. Quitarlo: borrar el archivo y su línea en el índice.

## 46. Banco de textos: lote 4 de la ampliación (Perros, per-10 a per-39) · 24/12/2026
Archivo `data/textos/perros-4.js` (30 textos: 11 cortos, 11 medios, 8 largos) registrado en `data/indice.js`. Perros pasa de 9 a 39 textos. Validado con `validar-lote.js --desde 10 --prefijo per --decodificar`; único ajuste: `per-17` (475 → «y carreras»). Carga sin errores en navegador (file://). Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.
## 47. Banco de textos: lote 5 de la ampliación (Animales, ani-07 a ani-36) · 24/12/2026
Archivo `data/textos/animales-3.js` (30 textos: 12 cortos, 10 medios, 8 largos) registrado en `data/indice.js`. animales pasa de 6 a 36 textos. Validado con `validar-lote.js data/textos/animales-3.js --corto 12 --medio 10 --largo 8 --desde 7 --prefijo ani`. Escrito directamente por Claude (sin otra IA); tras la primera pasada se alargaron frases en varios medios y largos para entrar en rango. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 48. Banco de textos: lote 6 de la ampliación (Tenis, ten-07 a ten-30) · 24/12/2026
Archivo `data/textos/tenis-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. tenis pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/tenis-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo ten`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 49. Banco de textos: lote 7 de la ampliación (Pádel y otros deportes, pad-07 a pad-30) · 24/12/2026
Archivo `data/textos/otros-deportes-padel-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. otros-deportes-padel pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/otros-deportes-padel-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo pad`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 50. Banco de textos: lote 8 de la ampliación (Símbolos y fórmulas, sim-07 a sim-24) · 24/12/2026
Archivo `data/textos/simbolos-formulas-3.js` (18 textos: 8 cortos, 6 medios, 4 largos) registrado en `data/indice.js`. simbolos-formulas pasa de 6 a 24 textos. Validado con `validar-lote.js data/textos/simbolos-formulas-3.js --corto 8 --medio 6 --largo 4 --desde 7 --prefijo sim`. Los avisos del validador sobre cifras de 4 dígitos son números de cálculo (1000, 1024), no años. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 51. Banco de textos: lote 9 de la ampliación (Cine y series, cin-07 a cin-30) · 24/12/2026
Archivo `data/textos/cine-series-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. cine-series pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/cine-series-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo cin`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 52. Banco de textos: lote 10 de la ampliación (Música, mus-07 a mus-30) · 24/12/2026
Archivo `data/textos/musica-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. musica pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/musica-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo mus`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 53. Banco de textos: lote 11 de la ampliación (Viajes, via-07 a via-30) · 24/12/2026
Archivo `data/textos/viajes-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. viajes pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/viajes-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo via`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 54. Banco de textos: lote 12 de la ampliación (Naturaleza, nat-07 a nat-30) · 24/12/2026
Archivo `data/textos/naturaleza-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. naturaleza pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/naturaleza-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo nat`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 55. Banco de textos: lote 13 de la ampliación (Moda, mod-07 a mod-30) · 24/12/2026
Archivo `data/textos/moda-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. moda pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/moda-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo mod`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 56. Banco de textos: lote 14 de la ampliación (Salud y bienestar, sal-07 a sal-30) · 24/12/2026
Archivo `data/textos/salud-bienestar-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. salud-bienestar pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/salud-bienestar-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo sal`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 57. Banco de textos: lote 15 de la ampliación (Psicología, psi-07 a psi-30) · 24/12/2026
Archivo `data/textos/psicologia-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. psicologia pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/psicologia-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo psi`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 58. Banco de textos: lote 16 de la ampliación (Historia, his-07 a his-30) · 24/12/2026
Archivo `data/textos/historia-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. historia pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/historia-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo his`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 59. Banco de textos: lote 17 de la ampliación (Tecnología, tec-07 a tec-30) · 24/12/2026
Archivo `data/textos/tecnologia-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. tecnologia pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/tecnologia-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo tec`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 60. Banco de textos: lote 18 de la ampliación (Humor, hum-07 a hum-30) · 24/12/2026
Archivo `data/textos/humor-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. humor pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/humor-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo hum`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 61. Banco de textos: lote 19 de la ampliación (Videojuegos, vid-07 a vid-30) · 24/12/2026
Archivo `data/textos/videojuegos-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. videojuegos pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/videojuegos-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo vid`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 62. Banco de textos: lote 20 de la ampliación (Ciencia, cie-07 a cie-30) · 24/12/2026
Archivo `data/textos/ciencia-3.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. ciencia pasa de 6 a 30 textos. Validado con `validar-lote.js data/textos/ciencia-3.js --corto 10 --medio 8 --largo 6 --desde 7 --prefijo cie`. Sin publicar en main/gh-pages (pendiente del sí de Oscar). Quitarlo: borrar el archivo y su línea en el índice.

## 63. Banco de textos: lote 21 de la ampliación (Tenis, ten-31 a ten-54) · 24/12/2026
Archivo `data/textos/tenis-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. tenis pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/tenis-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo ten`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 64. Banco de textos: lote 22 de la ampliación (Pádel y otros deportes, pad-31 a pad-54) · 24/12/2026
Archivo `data/textos/otros-deportes-padel-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. otros-deportes-padel pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/otros-deportes-padel-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo pad`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 65. Banco de textos: lote 23 de la ampliación (Símbolos y fórmulas, sim-25 a sim-42) · 24/12/2026
Archivo `data/textos/simbolos-formulas-4.js` (18 textos: 8 cortos, 6 medios, 4 largos) registrado en `data/indice.js`. simbolos-formulas pasa de 24 a 42 textos. Validado con `validar-lote.js data/textos/simbolos-formulas-4.js --corto 8 --medio 6 --largo 4 --desde 25 --prefijo sim`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 66. Banco de textos: lote 24 de la ampliación (Series y cine, cin-31 a cin-54) · 24/12/2026
Archivo `data/textos/cine-series-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. cine-series pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/cine-series-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo cin`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 67. Banco de textos: lote 25 de la ampliación (Música, mus-31 a mus-54) · 24/12/2026
Archivo `data/textos/musica-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. musica pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/musica-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo mus`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 68. Banco de textos: lote 26 de la ampliación (Viajes y ciudades, via-31 a via-54) · 24/12/2026
Archivo `data/textos/viajes-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. viajes pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/viajes-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo via`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 69. Banco de textos: lote 27 de la ampliación (Naturaleza y senderismo, nat-31 a nat-54) · 24/12/2026
Archivo `data/textos/naturaleza-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. naturaleza pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/naturaleza-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo nat`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 70. Banco de textos: lote 28 de la ampliación (Moda y estilo, mod-31 a mod-54) · 24/12/2026
Archivo `data/textos/moda-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. moda pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/moda-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo mod`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 71. Banco de textos: lote 29 de la ampliación (Salud, deporte y bienestar, sal-31 a sal-54) · 24/12/2026
Archivo `data/textos/salud-bienestar-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. salud-bienestar pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/salud-bienestar-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo sal`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 72. Banco de textos: lote 30 de la ampliación (Psicología y curiosidades, psi-31 a psi-54) · 24/12/2026
Archivo `data/textos/psicologia-4.js` (24 textos: 10 cortos, 8 medios, 6 largos) registrado en `data/indice.js`. psicologia pasa de 30 a 54 textos. Validado con `validar-lote.js data/textos/psicologia-4.js --corto 10 --medio 8 --largo 6 --desde 31 --prefijo psi`. Escrito por Claude sin otra IA. Quitarlo: borrar el archivo y su línea en el índice.

## 73. Interruptor «Cuenta para mi media de PPM y precisión» · 31/12/2026
Cada texto o ejercicio tiene un interruptor visible al practicar (junto al título; en Ejercicios rápidos, Fallos y Entrenador personal, sobre el ejercicio). Apagado: la sesión se guarda igual en el historial, la racha y la XP, pero `validez.js` la deja fuera de las medias, marcas (récord), objetivos, Evolución (media de las últimas 10, gráficas de ppm y precisión, largos frente a cortos), la media semanal y por hora de Estadísticas, el nivel recomendado del Pase y «mejor velocidad» de las metas.
**De serie:** APAGADO en Entrenador personal, letras débiles, práctica de Fallos, y Ejercicios rápidos de palabras, inventadas, tildes, números y signos, cifras y código; ENCENDIDO en todo lo demás (textos, mis textos, libros, citas, examen, historias, frases, evaluación del Entrenador).
**Datos:** clave de perfil `cuentaMedia` = `{ clave: true|false }` solo con lo que el usuario cambió (clave = `t:<textoId>` o `<sección>:<modo>`). No se toca ninguna sesión guardada: se calcula al leer, así que cambiar el interruptor vale también para las sesiones anteriores de ese texto y los perfiles antiguos no necesitan migración. Efecto visible: las sesiones antiguas de Fallos y de palabras sueltas dejan de contar en las medias. Se exporta/importa con el perfil.
| Qué | Dónde | Cómo quitarlo |
|---|---|---|
| Interruptor y regla | `js/cuenta.js` (nuevo), `js/datos.js`, `js/validez.js` (`motivo`; sección `entreno` añadida a `SECCIONES`) | Borrar el archivo y su línea; quitar la línea de `motivo` |
| Interruptor en pantalla | `js/vistas/practica.js` (`sesionTexto`, rápidos), `js/vistas/fallos.js`, `js/vistas/entrenar.js`, `css/app.css` (`.cuenta-sw`) | Quitar las llamadas a `MECA.cuenta.interruptor` |
| Medias fuera de `validez` | `js/vistas/evolucion.js` (`sesM`), `js/vistas/estad-mas.js`, `js/pase.js`, `js/metas.js` | Quitar `MECA.cuenta.cuenta` de los filtros |
Pruebas: `pruebas/cuenta-media.mjs`.
