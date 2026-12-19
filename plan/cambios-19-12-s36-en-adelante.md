# Cambios del 19/12/2026 en adelante · §36…

> Trozo de [PLAN.md](../PLAN.md). Pulpo personalizado en Práctica/Aprender, Examen dentro de Práctica (§36) y gráficas por tramo en todas (§37). Aquí se añaden los § nuevos.

---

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
