# Decisiones y reglas

> Trozo de [PLAN.md](../PLAN.md). Decisiones de Oscar (14/12), decisiones tomadas durante la construcción, reglas de contenido (§6) y riesgos/decisiones abiertas (§8).

---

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


## 6. Reglas de contenido

- Todo en español y para teclado español (ñ, tildes, ¿?, ¡!, ü, comillas y signos en su sitio del ISO español).
- **Todo original**: textos, historias, personajes, mascota, ilustraciones y nombres los escribimos o dibujamos aquí. La mecánica se inspira en typing.com, pero no se copian sus textos, gráficos, mascota, nombres de juegos ni código.
- Equipos y deportes reales (Real Zaragoza, Liga, fútbol europeo, tenis, pádel…): solo historias inventadas (aficionados, partidos de barrio, personajes ficticios) o datos generales (reglas, cómo se juega, ambiente de un estadio). **Nada de resultados, fichajes, fechas o cifras concretas, ni nombres de jugadores reales, ni frases atribuidas a personas reales.**
- Lo mismo para música, cine y videojuegos: se habla de géneros, oficios, historia general y experiencias inventadas; sin letras de canciones, diálogos de películas ni personajes con derechos.
- El tema «Símbolos y fórmulas» entrena `^ / ( ) = * + - < > % € @ # [ ] { } _ "` con fórmulas y expresiones escritas por nosotros.
- ppm = (caracteres correctos ÷ 5) por minuto. Precisión = pulsaciones correctas ÷ pulsaciones totales. Igual en toda la web.
- El contenido vive en `data/`, nunca dentro de la lógica.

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
