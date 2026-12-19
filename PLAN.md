# Octavio (Mi mecanografía) · Plan e índice

Este archivo es solo el índice. El plan completo y el seguimiento están partidos por temas en la carpeta [plan/](plan/), para leer únicamente el trozo que haga falta. Nada se ha quitado: el antiguo PLAN.md único (19/12/2026) es la suma de estos trozos.

## Trozos

| Archivo | Qué contiene |
|---|---|
| [estado-y-pendientes.md](plan/estado-y-pendientes.md) | Estado actual, resumen de lo hecho y pendientes o posibles mejoras. Empieza aquí. |
| [decisiones-y-reglas.md](plan/decisiones-y-reglas.md) | Decisiones de Oscar, decisiones técnicas de construcción, reglas de contenido (§6) y riesgos (§8). |
| [arquitectura-y-datos.md](plan/arquitectura-y-datos.md) | Qué se reutiliza de la v1 (§1), estructura de archivos y formato de datos (§2), localStorage por perfil (§3) y motor de objetivos (§5). |
| [fases-y-seguimiento.md](plan/fases-y-seguimiento.md) | Plan original de las fases 1-3 (§4) y su seguimiento (§7). |
| [cambios-14-15-12.md](plan/cambios-14-15-12.md) | Ampliación nocturna con tabla de commits y cómo quitar cada cosa, y los cambios del 15/12 sin número (modo de fallo, lecciones cortas, Salta rocas, estadísticas, objetivos semana/mes, teclado encajado, sonidos, modo claro/oscuro). |
| [cambios-15-12-s10-s16.md](plan/cambios-15-12-s10-s16.md) | §10-§16: especificación de mejoras por fases, nombre Octavio, racha, icono, bocadillo de ppm. |
| [cambios-16-12-s17-s27.md](plan/cambios-16-12-s17-s27.md) | §17-§27: pulpo arrastrable, Inicio, GoatCounter, pestañas, carpetas, pruebas de 30 s, avisos, historias. |
| [cambios-17-18-12-s28-s35.md](plan/cambios-17-18-12-s28-s35.md) | §28-§35: armario, gráficas por tramo, minijuegos, pase de retos, tutorial, Crea historias, tiempo ahorrado, pase semanal. |
| [cambios-19-12-s36-en-adelante.md](plan/cambios-19-12-s36-en-adelante.md) | §36 en adelante: lo más reciente. Los § nuevos se añaden aquí. |

Otras guías: [COMO-AMPLIAR.md](COMO-AMPLIAR.md) (añadir textos, temas, historias, lecciones) y [SERVIDOR-GRATUITO-PASOS.md](SERVIDOR-GRATUITO-PASOS.md) (multijugador; está en la carpeta del proyecto, no en el repo).

## Dónde está cada §

| § | Tema | Archivo |
|---|---|---|
| 1, 2, 3, 5 | v1, archivos, datos, objetivos | arquitectura-y-datos.md |
| 4, 7 | Fases y seguimiento | fases-y-seguimiento.md |
| 6, 8 | Reglas de contenido, riesgos | decisiones-y-reglas.md |
| 10-13 | Mejoras por fases (15/12) | cambios-15-12-s10-s16.md |
| 14 | Nombre Octavio y premios de racha | cambios-15-12-s10-s16.md |
| 15 | Icono de la web | cambios-15-12-s10-s16.md |
| 16 | Sin cursor, bocadillo de ppm, objetivos con fecha | cambios-15-12-s10-s16.md |
| 17 | Octavio arrastrable en todas las páginas | cambios-16-12-s17-s27.md |
| 18 | Bocadillo de Inicio y mini reto | cambios-16-12-s17-s27.md |
| 19 | El espacio ya no pasa de página | cambios-16-12-s17-s27.md |
| 20 | Contador de visitas GoatCounter | cambios-16-12-s17-s27.md |
| 21 | «Seguimos donde lo dejamos» y rueda de hoy | cambios-16-12-s17-s27.md |
| 22 | Pestañas reordenadas, Objetivos aparte | cambios-16-12-s17-s27.md |
| 23 | Práctica en carpetas por tema | cambios-16-12-s17-s27.md |
| 24 | Tarjetas grandes en Inicio | cambios-16-12-s17-s27.md |
| 25 | Pruebas iniciales de 30 s | cambios-16-12-s17-s27.md |
| 26 | Aviso al subir de nivel, iconos de minijuegos | cambios-16-12-s17-s27.md |
| 27 | Cinco historias nuevas | cambios-16-12-s17-s27.md |
| 28 | Armario de 109 cosas | cambios-17-18-12-s28-s35.md |
| 29 | Gráficas por sesión/día/semana/mes | cambios-17-18-12-s28-s35.md |
| 30 | Orden de minijuegos en Iniciación | cambios-17-18-12-s28-s35.md |
| 31 | Pase de retos con dificultades | cambios-17-18-12-s28-s35.md |
| 32 | Mini tutorial de 4 tarjetas | cambios-17-18-12-s28-s35.md |
| 33 | Crea historias dentro de Práctica | cambios-17-18-12-s28-s35.md |
| 34 | Tiempo ahorrado y por qué la técnica | cambios-17-18-12-s28-s35.md |
| 35 | Pase de retos semanal | cambios-17-18-12-s28-s35.md |
| 36 | Pulpo personalizado, Examen en Práctica | cambios-19-12-s36-en-adelante.md |
| 37 | Todas las gráficas siguen el tramo | cambios-19-12-s36-en-adelante.md |

## Cómo mantenerlo

- Al cerrar una tarea, añade su `## N. Título · fecha` al final de `plan/cambios-19-12-s36-en-adelante.md` y una fila en la tabla de arriba. Si ese archivo pasa de unos 20 KB, empieza otro (`plan/cambios-DD-MM-sNN-en-adelante.md`), renombra el anterior con su último § y actualiza este índice.
- Si cambia el estado o los pendientes, edita `plan/estado-y-pendientes.md`; si es una decisión o regla nueva, `plan/decisiones-y-reglas.md`.
- La misma carpeta `plan/` y este índice van también en la carpeta del proyecto (`mi-mecanografia/`): mantener las dos copias iguales.
