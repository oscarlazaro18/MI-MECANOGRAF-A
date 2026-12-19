# Cambios del 14-15/12/2026 (sin número de §)

> Trozo de [PLAN.md](../PLAN.md). Ampliación nocturna con tabla de cómo quitar cada cosa, modo de fallo, lecciones cortas, Salta rocas, estadísticas, objetivos semana/mes, teclado encajado, sonidos y modo claro/oscuro.

---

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
