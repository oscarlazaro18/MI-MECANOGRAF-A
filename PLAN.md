# Mi mecanografía · Plan por fases

Plan de trabajo para convertir la v1 (un test de velocidad en un solo `index.html`) en una web personal de mecanografía en español, con perfiles, temas, examen, fallos, evolución con objetivos, aprendizaje desde cero e historias ramificadas.

Estado actual: **proyecto completo y publicado** (14/12/2026): fases 1, 2 y 3 y banco de textos ampliado. Ampliación nocturna del 14-15/12 (ver tabla más abajo).

### Resumen de lo hecho
- 10 minijuegos (Salta rocas, Burbujas, Cangrejos, Pesca, ¿Qué tecla es?, Eco, Al compás, Contrarreloj, Carriles, Escalada).
- 20 temas con 126 textos originales (6 por tema y 9 en Real Zaragoza y Perros), añadidos por tandas en orden de prioridad (archivos `data/textos/<tema>.js`, `<tema>-2.js` y `<tema>-3.js`).
- 5 historias ramificadas (fútbol, perros, montaña, relojería, pádel), cada una con 2 decisiones por camino y 4 finales.
- Iniciación: 26 lecciones (4 escritas a mano y 22 generadas), Intermedio: 6 niveles, Avanzado: 6 niveles.

### Pendiente o posibles mejoras
- Más historias ramificadas para temas que aún no tienen la suya (música, moda, videojuegos, cine).
- Escribir a mano las lecciones 5-26 de Iniciación si las generadas se quedan cortas.
- Ajustar los umbrales de objetivos (data/config.js) cuando haya datos reales de uso.
- Recordatorio periódico para exportar los datos.
- Multijugador y red social (retos por enlace, amigos): plan escrito hasta la fase 3 en §9, sin ejecutar; necesita servidor (Supabase) y el sí de Oscar.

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

---

## 9. Multijugador y red social · plan (sin ejecutar)

Escrito el 15/12/2026 a petición de Oscar (fases 0-2 y después la 3). **Solo es un plan**: no hay código, ni cuentas, ni tablas creadas, y la web publicada no cambia. Se ejecuta fase a fase y solo con su confirmación expresa antes de cada una (misma regla que el resto del proyecto).

### 9.1 Principios (valen para todas las fases)
- **Todo lo social es opcional.** Quien no quiera sigue como hoy: sin cuentas, con sus perfiles en `localStorage` (prefijo `meca2.`). Ninguna pantalla actual pasa a necesitar internet.
- **Primero en local, luego a la nube.** Cada resultado se guarda primero en el navegador, como ahora. Si hay conexión y la persona ha activado lo social, se envía; si no, queda en una cola y se envía al volver.
- **Si el servidor falla, se pausa o se llena, solo cae el apartado social**, con un aviso amable de Octavio («Ahora mismo no llego a la nube; tus resultados se guardan aquí y los subo luego»). El resto de la web funciona igual.
- **Interruptor general.** Un archivo de configuración con `activado: false` esconde todo lo social sin borrar nada. Así se puede apagar en un minuto.
- **Datos mínimos.** Solo se sube lo necesario: alias, pulpo, cifras de progreso. Nunca textos de «Mis textos», historial completo ni pulsaciones.
- **Sin chat libre ni fotos** hasta la fase 5 (moderación). Los únicos textos que escribe la gente son el alias y, en retos, el texto del reto (con límites).
- **La seguridad la pone el servidor**, no la web: la clave pública va dentro del código (es normal y visible), así que cada tabla lleva reglas de **Row Level Security (RLS)** que deciden quién lee y quién escribe cada fila.

### 9.2 Servicio y coste
- **Recomendado: Supabase** (base de datos Postgres + inicio de sesión + reglas RLS, con panel web). Alternativa: Firebase (Google), equivalente para esto pero con reglas en otro lenguaje y base de datos de documentos.
- **Plan gratuito.** Cifras orientativas **sin verificar** (confirmar en supabase.com/pricing antes de lanzar): unos 50.000 usuarios activos al mes, 500 MB de base de datos, 2 proyectos gratis y **pausa del proyecto tras unos 7 días sin actividad**. Para una web de este tamaño sobra.
- **Sin tarjeta no hay cobros**: si se llega al límite, el servicio se frena o se pausa, no factura. Plan de pago orientativo **~25 $/mes**, solo si un día crece mucho.
- **Correo de inicio de sesión**: el envío de correos incluido en el plan gratis tiene un límite bajo por hora (verificar la cifra). Si se usa inicio por correo con mucha gente, haría falta un servicio de correo propio (también hay gratuitos).
- **Región**: elegir una de la Unión Europea (por ejemplo Fráncfort) por privacidad.

### 9.3 Estructura de archivos (común a las fases 1 y 2)
Sigue la regla del proyecto: scripts clásicos (sin módulos ni compilación) para que la web siga abriéndose con doble clic. Lo social solo carga sus archivos si está activado.

```
data/social-config.js        # { activado:false, url, claveAnon, region } (la clave anon es pública)
js/vendor/supabase.min.js    # cliente oficial, versión fija, copiado al repo (no depende de un CDN)
js/social/nube.js            # conexión, estado (conectado / sin conexión / pausado), aviso amable, sesión
js/social/cola.js            # cola local de envíos pendientes y sincronización al volver
js/social/retos.js           # fase 1: crear reto, leer reto por código, enviar resultado, marcador
js/social/amigos.js          # fase 2: código de amigo, solicitudes, resumen de amigos
js/social/resumen.js         # fase 2: calcula el resumen público desde los datos locales
js/vistas/reto.js            # fase 1: #/reto/<código>, #/retos
js/vistas/amigos.js          # fase 2: #/amigos
js/vistas/social-perfil.js   # Perfil › Social: activar, alias, qué compartir, salir, borrar
js/vistas/privacidad.js      # #/privacidad: aviso de datos en lenguaje claro
css/social.css
servidor/                    # NO se publica en la web: SQL para pegar en Supabase
  001_base.sql               # perfiles públicos + funciones comunes
  002_retos.sql              # fase 1
  003_amigos.sql             # fase 2
  pruebas-rls.sql            # comprobaciones de las reglas
  LEEME.md                   # cómo crear el proyecto y aplicar los SQL, paso a paso
```

Claves locales nuevas (no se toca ninguna existente):
- `meca2.social` → `{ activado, alias, uid, ultimoEnvio }` del navegador.
- `meca2.social.auth` → sesión del cliente de Supabase (se le indica esta clave para mantener el prefijo).
- `meca2.p.<id>.social` → por perfil: si está vinculado a una cuenta, qué comparte, retos creados y jugados.
- `meca2.p.<id>.social.cola` → envíos pendientes (máx. 200; los más viejos se descartan).

Cada perfil local se vincula, si quiere, a **una** cuenta en la nube. Varios perfiles del mismo ordenador pueden tener cuentas distintas o ninguna.

---

### Fase 0 · Preparación (decidir antes de programar nada)

**Objetivo**: dejar cerradas las decisiones y el aviso de privacidad, y tener el proyecto de Supabase creado y vacío.

**Decisiones a cerrar con Oscar** (propuesta entre paréntesis):
1. **Servicio**: Supabase o Firebase. (Supabase.)
2. **Inicio de sesión**:
   - Fase 1: **sin cuenta visible**. Al aceptar un reto se crea un usuario anónimo (Supabase lo permite) y solo se pide un alias. (Recomendado.)
   - Fase 2: para tener amigos y no perder el progreso al cambiar de navegador, se vincula ese usuario anónimo a un **correo con código de 6 cifras** (sin contraseña). (Recomendado.)
   - Alternativa **nombre + PIN**: más cómodo para niños sin correo, pero un PIN de 4 cifras es fácil de adivinar y no se puede recuperar si se olvida; Supabase exige contraseñas de 6 caracteres como mínimo. Si se elige, PIN de 6 cifras y bloqueo tras varios intentos.
3. **Edad mínima**: en España, por debajo de 14 años hace falta el permiso de madre, padre o tutor para tratar datos. (Lo social solo a partir de 14 años, con una casilla «Tengo 14 años o más»; por debajo, la web sigue igual pero sin lo social.)
4. **Qué se comparte y con quién**: ver tabla de la fase 2. Por defecto, lo mínimo.
5. **Retos con texto propio** o solo con textos de la web. (Las dos cosas, con texto propio limitado a 600 caracteres, filtro de palabras malsonantes y visible solo para quien tenga el código.)
6. **Nombre visible**: alias libre o generado («Pulpo Azul 27»). (Libre con filtro, con botón para generar uno.)

**Pantallas**: ninguna nueva en la web. Se redacta el texto de `#/privacidad`.

**Aviso de privacidad (borrador de contenido)**: qué se guarda (alias, pulpo, cifras de progreso que elijas, resultados de retos, correo solo si lo das), para qué (retos y amigos), dónde (Supabase, servidores en la UE), cuánto tiempo (hasta que borres tu cuenta; los retos caducan a los 30 días), quién lo ve (según lo que elijas), cómo borrarlo todo (botón en Perfil › Social) y contacto (un correo de Oscar para esto, a decidir).

**Pasos de Oscar** (~10 minutos):
1. Crear cuenta en supabase.com (con su cuenta de GitHub es lo más rápido). **Sin poner tarjeta.**
2. Crear un proyecto llamado `mi-mecanografia`, región UE, y guardar la contraseña de la base de datos (no hace falta dármela).
3. Crear un segundo proyecto `mi-mecanografia-pruebas` para probar sin tocar el real.
4. Darme la **URL del proyecto** y la **clave anon/publishable** (son públicas). Para aplicar los SQL, dos opciones: (a) Oscar pega los archivos de `servidor/` en el editor SQL del panel siguiendo el LEEME, o (b) me da un token de acceso temporal y lo revoca al terminar. **Nunca** la clave `service_role`/secreta.
5. Decidir las preguntas de arriba y el correo de contacto.

> Nota: ahora mismo el entorno donde trabajo no puede conectar con supabase.com (red restringida). Si se elige la opción (b), habría que permitir ese dominio en la configuración del entorno; con la opción (a) no hace falta.

**Pasos míos**: redactar `servidor/LEEME.md`, el aviso de privacidad y los SQL; revisar las cifras del plan gratuito en la web oficial; dejar la tabla de decisiones en este PLAN.md.

**Riesgos**: elegir mal el inicio de sesión y tener que migrar cuentas luego (por eso empezar anónimo y vincular después, que Supabase soporta); datos de menores.

**Hecho cuando**: decisiones apuntadas aquí, proyectos creados, aviso de privacidad aprobado por Oscar.

**Cómo quitarlo**: borrar el proyecto en el panel de Supabase. No hay nada en la web.

---

### Fase 1 · Retos por enlace (casi sin cuentas)

**Objetivo**: cualquiera puede crear un reto con un texto, compartir un enlace o código y ver un marcador con los resultados de quienes lo jueguen. Sin registro: solo alias.

**Cómo funciona para la persona**
1. Tras terminar un texto en Práctica, Examen o un texto propio: botón **«Retar a alguien»**.
2. Elige duración (texto completo o 1 min) y caducidad (1, 7 o 30 días). Se genera un código de 6 letras/números sin caracteres confusos (sin 0/O, 1/I/L), por ejemplo `K7PQ2M`, y un enlace `…/MI-MECANOGRAF-A/#/reto/K7PQ2M`.
3. Botones «Copiar enlace» y «Compartir» (el menú de compartir del móvil).
4. Quien abre el enlace ve el texto, el alias de quien reta y su marca, pone su alias (o uno generado) y juega con el motor normal.
5. Al terminar ve el **marcador**: mejor intento de cada persona, ordenado por ppm (con precisión mínima del 90 % para entrar; si no, sale «fuera de marcador» con un consejo).
6. Se puede repetir; cuenta el mejor intento. El resultado también se guarda en local como sesión normal (`seccion:'reto'`), así cuenta para racha y evolución.

**Pantallas**
- Botón «Retar a alguien» en la pantalla de resultados.
- `#/reto/<código>`: portada del reto (texto, quién reta, caducidad, marcador), botón «Jugar».
- Marcador al terminar, con tu posición resaltada y Octavio celebrando si quedas primero.
- `#/retos`: «Mis retos» (creados y jugados, guardados en local) y casilla para escribir un código.
- Primera vez: ventana corta «Para jugar retos se guarda tu alias y tu resultado en la nube» + casilla de 14 años + enlace a `#/privacidad`.
- Aviso amable si no hay conexión o el reto caducó.

**Modelo de datos (Supabase)**
| Tabla | Columnas | Notas |
|---|---|---|
| `retos` | `id uuid`, `codigo text único`, `creador uuid` (usuario), `alias_creador text`, `texto text` (≤ 600), `texto_id text` (si es de la web), `modo text` ('texto' o 'tiempo'), `segundos int`, `creado timestamptz`, `caduca timestamptz`, `oculto bool` | Caducan a los 30 días como mucho; una tarea programada diaria borra los caducados |
| `resultados` | `id`, `reto_id`, `usuario uuid`, `alias text` (≤ 20), `ppm numeric`, `precision numeric`, `segundos numeric`, `errores int`, `creado` | Un usuario puede tener varios; el marcador usa el mejor |
| `denuncias` | `id`, `reto_id`, `usuario`, `motivo text`, `creado` | Botón «Avisar de algo raro»; 3 avisos ocultan el reto hasta que Oscar lo revise |

Funciones del servidor (para no exponer tablas enteras):
- `reto_por_codigo(codigo)` → devuelve un reto si existe, no está oculto ni caducado. Así **nadie puede listar todos los retos**: hay que saber el código.
- `marcador(codigo)` → mejor resultado por usuario, top 50, solo alias y cifras (nunca el id de usuario).
- `crear_reto(...)` → genera el código, aplica límites (máx. 10 retos por usuario y día) y el filtro de palabras.

**Reglas de privacidad y seguridad (RLS)**
- RLS activado en las tres tablas; **sin lectura directa** de `retos` ni `resultados` para nadie: solo a través de las funciones de arriba.
- `resultados`: insertar solo si `usuario = auth.uid()`, el reto existe y no ha caducado; cifras dentro de lo posible (`ppm` entre 0 y 250, `precision` entre 0 y 100, `segundos` ≥ 5). Nadie puede editar ni borrar resultados ajenos.
- `retos`: el creador puede borrar (o «ocultar») los suyos; nadie más.
- `denuncias`: insertar solo la propia, una por reto y usuario.
- Límite de envíos: máx. 30 resultados por usuario y hora (función del servidor).
- **Trampas**: se aceptan cifras plausibles, pero un marcador de retos entre conocidos no puede ser 100 % a prueba de trampas sin validar cada pulsación en el servidor. Se acepta ese riesgo en esta fase; en la fase 3 (competir) se refuerza.

**Cola y fallos**
- Si no hay conexión al terminar, el resultado se guarda en `meca2.p.<id>.social.cola` y se envía la próxima vez que haya red (al cargar la web o al volver la conexión). El marcador muestra tu intento como «pendiente de subir».
- Si Supabase está pausado o da error, `nube.js` marca el estado «sin nube» durante 5 minutos y no vuelve a intentarlo en cada tecla.

**Pasos de Oscar**: confirmar la fase; aplicar `001_base.sql` y `002_retos.sql` en el proyecto de pruebas (o darme el token temporal); jugar un reto conmigo desde dos dispositivos; después, aplicar en el proyecto real y dar el sí para publicar.

**Pasos míos**: SQL + RLS + funciones; archivos `js/social/*` y vistas; filtro de palabras; pruebas; actualizar PLAN.md y COMO-AMPLIAR.md.

**Riesgos**
- Texto ofensivo en un reto propio → límite de longitud, filtro, solo visible con código, botón de aviso y ocultado automático.
- Proyecto gratuito pausado por inactividad → el reto muestra el aviso amable; Oscar lo reactiva en el panel. (Opcional: una tarea automática semanal que haga una consulta para que no se pause; decidir si se quiere.)
- Alguien prueba códigos al azar → 31^6 ≈ 887 millones de combinaciones y límite de consultas.

**Hecho cuando**
- Crear un reto, abrir el enlace en otro navegador sin cuenta, jugarlo y ver los dos resultados en el marcador.
- Sin conexión: el resultado se guarda y se sube solo al volver.
- Con `activado:false` o con Supabase caído, el resto de la web funciona igual y no hay errores en la consola.
- Las pruebas de RLS pasan: no se pueden leer retos sin código, ni escribir resultados con otro usuario, ni cifras imposibles.
- Probado en claro y oscuro, móvil y escritorio.

**Cómo probar**
- `servidor/pruebas-rls.sql`: consultas que simulan un usuario anónimo, otro usuario y nadie, y comprueban qué se puede y qué no.
- Chromium automatizado con **dos contextos de navegador** (dos personas): crea reto, juega, compara marcadores; una tercera prueba con la red cortada.
- Todo contra el proyecto de pruebas, nunca contra el real.

**Cómo quitarlo**: `activado:false` en `data/social-config.js` (desaparecen el botón y las rutas); o revertir los commits de la fase; en Supabase, borrar las tablas con el bloque final de `002_retos.sql` (incluido y comentado) o borrar el proyecto. Los resultados locales se quedan como sesiones normales.

---

### Fase 2 · Amigos y progreso

**Objetivo**: perfil en la nube opcional, añadir amigos con un código y ver su racha, nivel, velocidad y objetivos cumplidos, eligiendo cada uno qué comparte.

**Cómo funciona para la persona**
1. Perfil › Social › **«Activar amigos»**: confirma la edad, elige alias y vincula un correo (recibe un código de 6 cifras; sin contraseña). Si ya jugó retos, se reutiliza su usuario anónimo y no pierde nada.
2. Elige qué comparte (casillas, todo apagado salvo alias y pulpo).
3. Obtiene su **código de amigo** (por ejemplo `PULPO-7K2Q`) para pasarlo por WhatsApp o en persona.
4. En `#/amigos` escribe el código de otra persona → se envía una solicitud → la otra la acepta o la rechaza. Se puede eliminar o bloquear a un amigo cuando se quiera.
5. Ve una lista de tarjetas: pulpo, alias, y solo lo que cada amigo comparte. Octavio comenta cosas como «Lucía lleva 12 días de racha».
6. En otro navegador, inicia sesión con el mismo correo y su resumen público aparece; su historial local **no** se copia (eso sigue siendo exportar/importar). Sincronizar el historial completo queda fuera de esta fase.

**Qué se puede compartir** (cada casilla independiente)
| Dato | Por defecto | De dónde sale |
|---|---|---|
| Alias y pulpo (colores y accesorios) | Sí (necesario) | `avatar.js` |
| Nivel y XP del pulpo | No | `avatar.js` |
| Racha de días y mejor racha | No | sesiones |
| Velocidad: media de 7 días y mejor marca | No | sesiones (las mismas reglas que los objetivos: ≥ 20 s y ≥ 85 % de precisión) |
| Precisión media de 7 días | No | sesiones |
| Objetivos cumplidos (semana / mes) y minutos de la semana | No | `metas.js` |
| Última vez que practicó (solo «hoy», «esta semana», «hace más») | No | sesiones |

Nunca se comparte: historial, textos propios, teclas falladas, horarios exactos ni correo.

**Pantallas**
- Perfil › Social: activar/desactivar, alias, correo, casillas de qué compartir con vista previa «así te ven tus amigos», código de amigo (copiar, generar uno nuevo), **«Descargar mis datos de la nube»** y **«Borrar mi cuenta y mis datos»** (doble confirmación).
- `#/amigos`: solicitudes recibidas (aceptar/rechazar), lista de amigos en tarjetas (máx. 100 amigos), añadir por código, bloquear.
- Inicio: si tiene amigos, una línea pequeña con una novedad de amigos (sin añadir scroll; se puede apagar).
- `#/privacidad` actualizado.

**Modelo de datos (Supabase)**
| Tabla | Columnas | Notas |
|---|---|---|
| `perfiles` | `usuario uuid` (clave, = auth.uid), `alias`, `pulpo jsonb`, `codigo_amigo text único`, `comparte jsonb` (casillas), `creado`, `actualizado` | Una fila por cuenta |
| `resumenes` | `usuario`, `nivel`, `xp`, `racha`, `mejor_racha`, `ppm_7d`, `ppm_mejor`, `prec_7d`, `obj_semana_ok int`, `obj_mes_ok int`, `min_semana`, `ultima_actividad date`, `actualizado` | La web la recalcula en local y la sube como mucho una vez cada 10 min y al cerrar sesión |
| `amistades` | `id`, `de uuid`, `para uuid`, `estado` ('pendiente', 'aceptada', 'bloqueada'), `creado` | Una sola fila por pareja |

Funciones del servidor:
- `solicitar_amistad(codigo)` → crea la solicitud (máx. 20 pendientes y 50 al día por usuario; no se puede uno mismo ni a quien te bloqueó; no dice si el código existe para evitar rastreo).
- `responder_solicitud(id, aceptar)`, `eliminar_amigo(usuario)`, `bloquear(usuario)`.
- `mis_amigos()` → devuelve, de cada amigo aceptado, **solo los campos que ese amigo tiene marcados** en `comparte`. El filtrado se hace en el servidor, no en la web.
- `borrar_mi_cuenta()` → borra perfil, resumen, amistades y resultados de retos; la cuenta de acceso se elimina con una pequeña función del servidor (Edge Function) que usa la clave secreta **solo dentro de Supabase**, nunca en la web.

**Reglas de privacidad y seguridad (RLS)**
- `perfiles` y `resumenes`: cada usuario lee y escribe **solo su fila** (`usuario = auth.uid()`). Nadie lee filas ajenas directamente; los amigos solo ven datos a través de `mis_amigos()`.
- `amistades`: cada usuario ve solo las filas donde es `de` o `para`; solo `para` puede pasar a 'aceptada'; cualquiera de los dos puede borrar; 'bloqueada' impide nuevas solicitudes.
- Validaciones en la base de datos: alias 2-20 caracteres y filtro; `ppm` 0-250; `racha` ≤ días desde el registro; `comparte` solo con las claves conocidas.
- Solo usuarios con correo vinculado pueden usar amigos (los anónimos solo retos).
- Pruebas de RLS con tres usuarios (A, B amigos; C desconocido): C no ve nada de A; B solo ve lo que A comparte; si A desmarca una casilla, B deja de verla al instante.

**Sincronización y fallos**
- El resumen se calcula siempre en local (ya existen todos los datos); si no se puede subir, se reintenta más tarde. Si falla la nube, `#/amigos` muestra la última lista guardada en local con «actualizado hace X» y el aviso amable.
- Cerrar sesión no borra nada local.

**Pasos de Oscar**: confirmar la fase y las decisiones de fase 0 que afecten (correo, edad, casillas por defecto); activar el inicio por correo en el panel (y, si hace falta, el servicio de correo propio); aplicar `003_amigos.sql` en pruebas y luego en real; probar con una segunda persona (o dos navegadores); dar el sí para publicar.

**Pasos míos**: SQL, RLS, funciones y Edge Function de borrado; `amigos.js`, `resumen.js` y vistas; vista previa «así te ven»; pruebas; PLAN.md y COMO-AMPLIAR.md.

**Riesgos**
- Fugas de privacidad por un fallo en las reglas → todo el acceso a datos de otros pasa por `mis_amigos()`, con pruebas automáticas que se ejecutan antes de cada publicación.
- Acoso o solicitudes no deseadas → solo por código (no hay buscador de personas), límites, bloquear y eliminar.
- Comparación que desanima (público no apasionado) → no hay ranking entre amigos en esta fase, solo tarjetas; el tono de Octavio anima («vais los dos de racha») en vez de comparar.
- Límite de correos del plan gratis → servicio de correo propio si hay muchos registros.
- Menores → casilla de edad y nada de chat ni fotos.

**Hecho cuando**
- Dos cuentas se añaden por código, se aceptan y ven solo lo que la otra comparte; al cambiar una casilla, el cambio se ve al recargar.
- Bloquear y eliminar funcionan; un tercero no puede ver nada.
- Borrar la cuenta elimina todo en la nube (comprobado en el panel) y deja intactos los datos locales.
- Sin conexión o con la nube pausada, la web funciona y `#/amigos` muestra el aviso.
- Pruebas de RLS y pruebas con dos navegadores en verde; claro y oscuro, móvil y escritorio.

**Cómo probar**: igual que la fase 1, con tres contextos de navegador (A, B y C) contra el proyecto de pruebas, más `pruebas-rls.sql` ampliado. Revisión visual de Perfil › Social y `#/amigos`.

**Cómo quitarlo**: apagar solo amigos con `amigos:false` en `data/social-config.js` (los retos siguen), o todo con `activado:false`; revertir los commits de la fase; en Supabase, el bloque final comentado de `003_amigos.sql` borra sus tablas y funciones.

---

### Fase 3 · Competir (ligas semanales, duelos y marcadores de minijuegos)

**Objetivo**: dar un motivo para volver cada semana compitiendo con los amigos, sin desanimar a quien va más lento. Tres piezas: **liga semanal entre amigos**, **duelos asíncronos** con el mismo texto y **marcadores compartidos de minijuegos**. Necesita la fase 2 (amigos) terminada.

**Interruptor propio**: «Participar en competiciones» en Perfil › Social, **apagado de serie**. Quien no lo active no aparece en ninguna liga ni marcador, y sus amigos no lo ven en esa lista. Es independiente de qué comparte en la fase 2.

**Cómo funciona para la persona**

1. **Liga semanal** (de lunes 00:00 a domingo 23:59, hora de España):
   - Participan tú y tus amigos que tengan activado competir (de 2 a 100 personas).
   - **Dos clasificaciones** para que no gane siempre el más rápido:
     - **Liga del esfuerzo** (la principal): puntos por practicar y mejorar. 1 punto por minuto practicado (máx. 150 a la semana), +20 por cumplir el objetivo semanal, +2 por cada palabra por minuto por encima de tu propia media de las 4 semanas anteriores (máx. +40), +10 por cada duelo ganado y +3 por cada duelo jugado. Así alguien que empieza puede ganar a alguien rápido que no practica.
     - **Velocidad de la semana**: mejor resultado en el **texto de la semana** (un texto de la web que cambia cada lunes, igual para todos, de 1 minuto), con precisión mínima del 90 %. Se puede intentar cuantas veces se quiera.
   - El domingo por la noche se cierra la semana: medallas de oro, plata y bronce en cada clasificación, que dan XP al pulpo (100, 60 y 40) y accesorios exclusivos (corona de algas, medalla de concha). Todos los que sumaron al menos 30 puntos reciben una pequeña recompensa de participación (+15 XP).
   - El lunes, Octavio cuenta el resultado en Inicio en una línea («Quedaste 2.º en esfuerzo, ¡a 6 puntos de Lucía!»).

2. **Duelos asíncronos**:
   - Desde la tarjeta de un amigo o al terminar un texto: «Retar a un duelo». Se elige el texto (uno de la web o el que acabas de escribir; textos propios solo entre amigos), la modalidad (texto completo o 1 minuto) y el plazo (24 o 48 h).
   - Juegas tú primero; tu marca queda oculta hasta que juegue tu amigo (para que no sepa qué tiene que batir). El amigo recibe el aviso en `#/duelos` y en Inicio; puede aceptar o rechazar sin dar motivo.
   - Gana quien tenga más ppm con al menos un 90 % de precisión; si nadie llega al 90 %, gana la mejor precisión. Empate si la diferencia es menor de 1 ppm.
   - Un intento por persona y duelo. Al terminar, pantalla de resultado con los dos pulpos, botón «Revancha» (mismo texto u otro).
   - Si el plazo vence sin jugar, el duelo caduca sin ganador (nadie pierde puntos).
   - Límites: máx. 5 duelos abiertos a la vez por persona y 3 al mismo amigo al día.

3. **Marcadores de minijuegos**:
   - En cada minijuego de la sala aparece la pestaña «Amigos»: mejor puntuación de cada amigo (semana y de siempre).
   - Para que sea justo, cada partida que cuenta para el marcador usa una **semilla compartida** (la misma lluvia de burbujas, las mismas rocas…) que cambia cada lunes; la partida normal sigue siendo aleatoria.
   - Solo cuentan las partidas de la sala con los ajustes estándar (todas las letras, velocidad normal), no las de las lecciones.
   - Opcional (decidir en su momento): marcador **general** de cada juego con alias, solo para quien marque «Aparecer en el marcador general» (apagado de serie).

**Pantallas**
- `#/liga`: pestañas Esfuerzo / Velocidad, tu posición resaltada, días que quedan, desglose «cómo has sumado tus puntos», botón «Escribir el texto de la semana». Con menos de 2 participantes: invitación a añadir amigos.
- `#/duelos`: pendientes de jugar (tuyos y recibidos), esperando al amigo, terminados (últimos 30) y balance con cada amigo (3-2…).
- Pantalla de duelo: portada (quién reta, texto, plazo), juego con el motor normal y resultado.
- Pestaña «Amigos» dentro de cada minijuego.
- Perfil › Social: interruptor «Participar en competiciones» y, si se decide, «Aparecer en el marcador general».
- Inicio: una sola línea de novedades (duelo recibido, puesto en la liga), sin añadir scroll; se puede apagar.
- Menú: «Liga» dentro de Amigos (no añade pestaña nueva a la barra).

**Modelo de datos (Supabase)**
| Tabla | Columnas | Notas |
|---|---|---|
| `semanas` | `id text` ('2027-W03'), `inicio`, `fin`, `texto_id`, `semilla int`, `cerrada bool` | Una por semana; la crea la tarea programada del lunes |
| `puntos_semana` | `usuario`, `semana`, `minutos`, `obj_semana bool`, `mejora numeric`, `duelos_ganados`, `duelos_jugados`, `puntos int`, `ppm_semana numeric`, `prec_semana numeric`, `actualizado` | Una fila por usuario y semana; `puntos` lo calcula el servidor, no la web |
| `intentos` | `id`, `usuario`, `tipo` ('semana', 'duelo'), `ref` (semana o duelo), `texto_id`, `ppm`, `precision`, `segundos`, `validado bool`, `motivo_rechazo text`, `creado` | Cifras ya comprobadas por el servidor |
| `duelos` | `id`, `retador`, `retado`, `texto_id`, `texto text` (si es propio, ≤ 600), `modo`, `segundos`, `estado` ('pendiente', 'aceptado', 'terminado', 'rechazado', 'caducado'), `caduca`, `intento_retador`, `intento_retado`, `ganador uuid` (o null si empate), `creado` | La marca del retador no se devuelve al retado hasta que juega |
| `partidas` | `id`, `usuario`, `juego`, `semana`, `semilla`, `puntos int`, `duracion`, `validado`, `creado` | Solo las partidas con semilla compartida |
| `medallas` | `usuario`, `semana`, `liga` ('esfuerzo', 'velocidad'), `puesto` (1-3), `grupo` | Se generan al cerrar la semana |

Las ligas no son grupos fijos: la liga de cada persona son **sus amigos que compiten**. Por eso cada uno ve una clasificación distinta y las medallas se calculan para cada persona sobre su propio grupo (se guarda el tamaño del grupo para mostrar «1.º de 6»).

Funciones del servidor:
- `liga(semana, tipo)` → clasificación de tus amigos que compiten, con alias, pulpo y puntos o ppm. Nunca ids de usuario ni correo.
- `crear_duelo(amigo, texto, modo, plazo)`, `responder_duelo(id, aceptar)`, `mis_duelos()`.
- `marcador_juego(juego, ambito)` → 'amigos' o 'general' (solo si existe y la persona lo ha activado).
- **Edge Function `validar-intento`**: recibe el resultado junto con el **registro de pulsaciones** (cada tecla con su tiempo, comprimido; unos 3-6 KB por minuto) y lo comprueba en el servidor antes de guardarlo (ver «Trampas»). Es lo único que puede escribir en `intentos`, `partidas` y `puntos_semana`.
- **Tareas programadas** (extensión pg_cron de Supabase): lunes 00:05 cierra la semana anterior (medallas) y crea la nueva (texto y semilla); cada hora caduca duelos vencidos; cada noche borra registros de pulsaciones de más de 7 días.

**Trampas** (la parte que más cuidado necesita)
- La web manda el registro de pulsaciones y el servidor **recalcula** ppm, precisión y tiempo con el texto real (el texto lo tiene el servidor, no se fía del que envía la web). Si no coincide, se rechaza.
- Se rechazan: pegar texto (muchos caracteres en la misma milésima), ritmos imposibles (media por encima de 250 ppm o intervalos por debajo de 15 ms de forma sostenida), ritmos demasiado regulares (desviación casi cero, típico de un programa) y tiempos que no cuadran con la hora de inicio que dio el servidor.
- Inicio con «billete»: antes de jugar un texto de la semana o un duelo, la web pide al servidor un billete de un solo uso con la hora; sin billete, no cuenta.
- En minijuegos, el servidor revisa que la puntuación sea posible para la semilla y la duración (por ejemplo, no más burbujas explotadas de las que salen).
- Lo rechazado se guarda igualmente en local como sesión normal: solo deja de contar para la competición, con un aviso neutro («Este intento no ha podido validarse»).
- No es infalible (alguien con mucho empeño podría simular un ritmo humano), pero entre amigos sobra. Si se abre un marcador general, se revisan a mano los primeros puestos.

**Reglas de privacidad y seguridad (RLS)**
- Todas las tablas con RLS y **sin escritura directa desde la web**: solo la Edge Function (con la clave secreta, que vive dentro de Supabase) y las funciones del servidor escriben.
- Lectura: cada usuario lee sus propias filas; los datos de otros solo llegan por `liga()`, `mis_duelos()` y `marcador_juego()`, que comprueban amistad aceptada, que el otro tiene competir activado y que no hay bloqueo.
- Duelos: solo `retador` y `retado` ven la fila; la marca del retador se oculta al retado mientras no haya jugado.
- Desactivar «Participar en competiciones» te saca al momento de las clasificaciones de los demás; tus filas se conservan por si vuelves (o se borran con «Borrar mi cuenta»).
- Registros de pulsaciones: solo los usa la validación, nadie más los lee y se borran a los 7 días.
- Pruebas de RLS con A y B amigos que compiten, C amigo de A que no compite y D desconocido: D no ve nada; C no aparece en la liga de A; B no ve la marca de A en un duelo antes de jugar; nadie puede escribir puntos a mano.

**Sincronización y fallos**
- Sin conexión no se puede empezar un duelo ni el texto de la semana (hace falta el billete); se avisa con Octavio y se ofrece practicar el mismo texto sin competir.
- Minutos y objetivos se suben con la cola de la fase 1 y cuentan para la liga cuando llegan, siempre que sea antes del cierre del domingo (con 2 horas de margen).
- Si la nube está pausada, `#/liga` muestra la última clasificación guardada con «actualizado hace X».

**Archivos nuevos**
```
js/social/registro.js      # graba el registro de pulsaciones (solo en partidas que compiten)
js/social/competir.js      # billetes, envío a validar-intento, liga, duelos, marcadores
js/vistas/liga.js          # #/liga
js/vistas/duelos.js        # #/duelos y pantalla de duelo
js/juegos/semilla.js       # azar con semilla para los minijuegos (los juegos lo usan si se les pasa)
css/social.css             # bloque «Competir»
servidor/004_competir.sql  # tablas, funciones, tareas programadas y bloque final para quitarlo
servidor/funciones/validar-intento/index.ts   # Edge Function
data/textos-semana.js      # lista de textos que rotan cada semana (ya existentes en la web)
```
Cambios pequeños en: `js/motor.js` (avisar a `registro.js` de cada pulsación si está activo), cada minijuego (aceptar semilla) y `js/avatar.js` (accesorios de medalla). Claves locales nuevas: `meca2.p.<id>.social.liga` (última clasificación vista) y `meca2.p.<id>.social.duelos` (copia local de duelos).

**Pasos de Oscar**
1. Confirmar la fase y decidir: si se abre el marcador general de minijuegos (propuesta: no, de momento) y si se usan textos propios en duelos (propuesta: sí, solo entre amigos).
2. En el panel de Supabase: activar la extensión **pg_cron** (un clic en Database › Extensions).
3. Aplicar `004_competir.sql` y publicar la Edge Function `validar-intento` en el proyecto de pruebas (pegando el SQL y con el botón de crear función del panel siguiendo el LEEME, o con el token temporal).
4. Jugar una semana de prueba con una o dos personas (se puede simular la semana con fechas falsas en pruebas, no hace falta esperar 7 días).
5. Aplicar en el proyecto real y dar el sí para publicar.

**Pasos míos**: SQL, funciones, tareas programadas y Edge Function; validación de pulsaciones y su ajuste con datos reales de varias velocidades (incluida gente lenta, para no rechazar a quien empieza); semillas en los minijuegos; vistas; recompensas del pulpo; pruebas; PLAN.md y COMO-AMPLIAR.md.

**Riesgos**
- **Desanimar** a quien va lento (el público no es apasionado) → la liga principal premia esfuerzo y mejora propia, recompensa por participar, sin puestos públicos fuera de los amigos y sin mensajes negativos («última» no se dice: se dice «a X puntos de subir un puesto»).
- **Validación demasiado estricta** que rechace a personas reales → umbrales ajustados con grabaciones reales antes de publicar y registro de motivos de rechazo para revisarlos la primera semana.
- **Consumo del plan gratuito** por los registros de pulsaciones → solo se envían en partidas que compiten, comprimidos y borrados a los 7 días; estimado: menos de 50 MB incluso con cientos de personas.
- **Duelos abandonados** → caducan solos y no restan.
- **Hora de cierre** → siempre hora de España; quien esté en otro huso lo ve indicado.
- **Edge Functions y pg_cron**: verificar que siguen incluidas en el plan gratuito y sus límites antes de empezar.

**Hecho cuando**
- Una semana de prueba completa: puntos que suben al practicar, clasificaciones correctas para cada persona, cierre automático con medallas y XP en el pulpo, y semana nueva con otro texto y otra semilla.
- Un duelo de principio a fin entre dos navegadores: marca oculta hasta jugar, ganador correcto, revancha y caducidad.
- Marcadores de minijuegos con semilla compartida: dos personas ven las mismas rocas/burbujas.
- Intentos tramposos de prueba (texto pegado, ritmo de programa, cifras editadas a mano, sin billete) se rechazan; intentos reales lentos y rápidos se aceptan.
- Con competir apagado, la persona desaparece de las listas de los demás; sin conexión o con la nube pausada, la web funciona y lo competitivo muestra el aviso.
- Pruebas de RLS en verde; claro y oscuro, móvil y escritorio.

**Cómo probar**
- `pruebas-rls.sql` ampliado con A, B, C y D.
- Chromium automatizado con varios contextos de navegador contra el proyecto de pruebas: liga, duelo completo, minijuego con semilla.
- Reloj simulado (función de pruebas que fija la fecha) para cerrar semanas y caducar duelos sin esperar.
- Batería de intentos tramposos generados por un script y de intentos reales grabados (lentos, medios, rápidos) para comprobar los umbrales.

**Cómo quitarlo**: `competir:false` en `data/social-config.js` (desaparecen liga, duelos y pestañas de amigos en los juegos; amigos y retos siguen); revertir los commits de la fase (los minijuegos vuelven a su azar normal); en Supabase, el bloque final comentado de `004_competir.sql` quita las tareas programadas, funciones y tablas, y se borra la Edge Function en el panel. Las medallas y accesorios ya ganados se quedan en el pulpo local.

---

### Fases 4 y 5 · pendientes (solo idea, sin detallar)
- **Fase 4 · Red social**: muro de logros de amigos, reacciones con emojis predefinidos (sin texto libre), grupos o clases con un código (útil para un colegio o un equipo).
- **Fase 5 · Tiempo real y moderación**: carreras en directo entre 2-5 personas (Supabase Realtime), y si se abre texto libre, moderación: denuncias, revisión por Oscar, bloqueo de cuentas y normas de uso.

### 9.4 Seguimiento del apartado social
- [x] Plan escrito hasta la fase 2 (15/12/2026)
- [ ] Fase 0: decisiones cerradas y proyecto de Supabase creado
- [ ] Fase 1: retos por enlace
- [ ] Fase 2: amigos y progreso
- [x] Plan de la fase 3 escrito (15/12/2026)
- [ ] Fase 3: competir
