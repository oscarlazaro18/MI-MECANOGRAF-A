# Fases y seguimiento

> Trozo de [PLAN.md](../PLAN.md). Plan original por fases 1-3 (§4) y su lista de seguimiento con lo hecho en cada fase (§7).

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
