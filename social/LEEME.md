# Apartado social (multijugador) · APAGADO

Todo el código de «lo social» está escrito, probado con un servidor simulado y **apagado**. Mientras no sigas estos pasos, la web es idéntica a la de siempre: no carga nada de `social/`, no se ve nada nuevo y no hace ninguna petición a internet.

## Qué incluye (por fases, cada una con su casilla en `social/config.js`)
1. **Retos por enlace** (`retos`): botón «Retar a alguien» tras un resultado; la otra persona juega el mismo texto y ve el marcador. Sin cuenta (acceso anónimo).
2. **Amigos y progreso** (`amigos`): cuenta con correo y código de 6 cifras, peticiones de amistad, qué se comparte (casillas de privacidad), bloqueos, borrar cuenta.
3. **Competir** (`competir`): liga semanal (esfuerzo + velocidad), texto de la semana validado en servidor (anti trampas), duelos, medallas, partidas de minijuegos con la misma semilla.
4. **Red** (`red`): muro de logros con reacciones y grupos con código.
5. **Carreras en directo** (`carreras`) de 2 a 5 personas y **moderación** (avisar de algo raro, suspensión automática, panel para ti).

Regla de oro: lo social es opcional. Si el servidor falla, solo falla lo social (aviso amable) y la práctica sigue igual; los resultados se guardan en el navegador y se sincronizan después.

## Activarlo, paso a paso
1. **Servidor**: sigue `supabase/LEEME.md` (crear proyecto gratis en la UE, ejecutar los SQL 001–008 en orden, activar acceso anónimo y correo con código, desplegar 2 funciones).
2. Rellena en `social/config.js`: `url`, `clave` (solo la **publishable**, `sb_publishable_…`; jamás la secret ni la contraseña de la base de datos), `contacto` (tu correo, sale en la página de privacidad) y pon `activado: true`.
3. En `index.html`, justo después de `<script src="data/indice.js"></script>`, añade estas 2 líneas (es lo único que se toca de la web):
   ```html
   <script src="social/config.js"></script>
   <script src="social/indice.js"></script>
   ```
4. Modo sin conexión: `sw.js` solo guarda en caché los archivos de `js/datos.js` y `data/indice.js`. Los de `social/` no se guardan: sin cobertura lo social no estará, pero la web sí. (Si algún día quieres cachearlos, añade su lista allí.)
5. Revisa las páginas `#/privacidad` y `#/normas` (textos escritos para ti; ajústalos si hace falta) y prueba con 2 navegadores.

## Apagarlo o quitar partes
- Todo: `activado: false` (o quitar las 2 líneas de `index.html`). Nada más que hacer.
- Una fase: poner su casilla a `false` en `config.js` (las fases 2–5 dependen de `amigos`).
- Borrado total: eliminar las 2 líneas, la carpeta `social/` y `supabase/`.

## Cómo está organizado
- `social/indice.js`: cargador; si está apagado no hace nada.
- `social/js/enganche.js`: **único punto de contacto** con la web (ver código; todo en try/catch para no romper nada).
- `social/js/nube.js`: cliente Supabase hecho a mano (sin librerías), con aviso amable y pausa de 5 min si el servidor cae. `cola.js`: cola sin conexión (máx. 200).
- Las carreras usan consulta cada segundo (no Realtime); se puede cambiar sin tocar el resto.
- Pruebas: `social/pruebas/LEEME.md`.

## Qué falta (no se puede hacer sin ti)
- Crear el proyecto Supabase y darme/ponerte `url` y clave publishable.
- Probar con el servidor real y con gente real; ajustar los umbrales anti trampas (`supabase/functions/validar-intento/validar.mjs`).
- Revisión legal/privacidad si se abre al público (el mínimo es 14 años, `edadMinima`).
