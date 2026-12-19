# Cambios del 16/12/2026 · §17 a §27

> Trozo de [PLAN.md](../PLAN.md). Octavio arrastrable, bocadillo de Inicio, espacio, GoatCounter, «Seguimos donde lo dejamos», pestañas reordenadas, carpetas en Práctica, tarjetas de Inicio, pruebas de 30 s, aviso de nivel y 5 historias nuevas.

---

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
