# Cambios del 15/12/2026 · §10 a §16

> Trozo de [PLAN.md](../PLAN.md). Especificación de mejoras por fases (B01-B05, entrenador, ejercicios/ayuda/análisis, contenidos locales), nombre Octavio y premios de racha, icono, sin cursor y bocadillo de ppm.

---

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
