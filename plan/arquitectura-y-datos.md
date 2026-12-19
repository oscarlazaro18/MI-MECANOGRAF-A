# Arquitectura y datos

> Trozo de [PLAN.md](../PLAN.md). Qué se reutiliza de la v1 (§1), estructura de archivos y formato de datos (§2), modelo de datos por perfil en localStorage (§3) y motor de objetivos (§5).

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
├── PLAN.md                 ← índice corto del plan (enlaza los trozos)
├── plan/                   ← el plan y el seguimiento, en trozos por tema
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
