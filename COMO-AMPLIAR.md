# Cómo ampliar Mi mecanografía

Todo el contenido vive en `data/` y está separado del código. Cada archivo de datos es un `.js` que solo llama a `MECA.registrar(...)` con datos escritos como si fueran JSON. Se usan `.js` (y no `.json`) para que la web funcione también abriendo `index.html` con doble clic.

Después de añadir un archivo, **pon su ruta en `data/indice.js`**. Es el único sitio que hay que tocar además del propio archivo.

## Añadir textos a un tema que ya existe

Abre `data/textos/<tema>.js` y añade un objeto a la lista, o crea una tanda nueva (por ejemplo `data/textos/perros-2.js`) con la misma forma y añádela a `data/indice.js`:

```js
MECA.registrar('textos', 'perros', [
  { id: 'per-20', titulo: 'Un título corto', longitud: 'medio', texto: 'El texto en una sola línea…' }
]);
```

- `id`: único en toda la web (prefijo del tema + número).
- `longitud`: `corto` (menos de ~400 caracteres), `medio` (~400-1000) o `largo` (más de ~1000).
- Usa comillas rectas `"` dentro del texto y evita guiones largos: la web los convierte, pero así se ve igual que lo que hay que teclear.

## Añadir un tema nuevo

1. Añade una línea en `data/temas.js`: `{ id: 'cocina', nombre: 'Cocina', grupo: 'Vida diaria', icono: '🍳', prioridad: 3 }`.
2. Crea `data/textos/cocina.js` con `MECA.registrar('textos', 'cocina', [ … ])`.
3. Añade `'data/textos/cocina.js'` a `data/indice.js`.

El tema aparece solo en los gustos del perfil, en Práctica, Examen, Avanzado y Fallos.

## Añadir una historia ramificada

Crea `data/historias/<id>.js` (copia una existente como plantilla) y añádela a `data/indice.js`:

```js
MECA.registrar('historia', 'mi-historia', {
  titulo: 'Título', temas: ['perros'], resumen: 'Una frase que la presente.',
  inicio: 'a',
  nodos: {
    a: { texto: '…unos 400-600 caracteres (unos 2 minutos)…', opciones: [ { etiqueta: 'Ir al parque', va: 'b' }, { etiqueta: 'Quedarse en casa', va: 'c' } ] },
    b: { texto: '…', fin: true, final: 'Nombre del final' },
    c: { texto: '…', fin: true, final: 'Otro final' }
  }
});
```

Cada nodo debe tener `opciones` (2 o 3) o `fin: true`.

## Añadir lecciones de Iniciación

El plan completo de lecciones está en `data/lecciones/iniciacion.js` (`curso`). Las lecciones que no tienen pantallas escritas a mano se generan solas a partir de sus teclas nuevas. Para escribir una a mano, crea `data/lecciones/ini-XX.js` siguiendo el formato de `ini-01.js` y añádela al índice.

## Intermedio y Avanzado

Los niveles están en `data/lecciones/intermedio.js` y `data/lecciones/avanzado.js`. Cada nivel indica qué se practica (letras, modo o longitud de texto), cuántos ejercicios hay que aprobar y la precisión (y velocidad) necesarias. Añadir un nivel es añadir un objeto a la lista. Avanzado usa automáticamente los textos de los temas del perfil.

## Ajustar umbrales

`data/config.js` reúne los números ajustables: márgenes del semáforo, avisos de metas poco realistas, minutos diarios, duraciones de examen y precisión para las estrellas de las lecciones.

## Minijuegos dentro de una lección

En una lección escrita a mano se puede poner cualquier minijuego como pantalla, con sus letras:

```js
{ tipo: 'burbujas', letras: 'fj', n: 12, velocidad: 0.7 },   // burbujas que suben
{ tipo: 'memoria', letras: 'asdfjklñ', n: 10 },              // ¿Qué tecla es? (teclado sin letras)
{ tipo: 'eco', letras: 'slfjdk', n: 6 },                     // repetir series de memoria
{ tipo: 'ritmo', letras: 'fj', n: 12, bpm: 44 },             // al compás
{ tipo: 'pesca', letras: 'asdfjklñ', n: 8, palabras: ['sala', 'falda'] }, // pesca de palabras
{ tipo: 'sprint', letras: 'dkfj', segundos: 30 },            // contrarreloj
```

Las lecciones generadas ya incluyen uno de estos juegos en rotación. Cada juego vive en su archivo de `js/juegos/`.

## Objetos para el pulpo

Los colores, gorros, gafas y complementos que se desbloquean, los títulos por nivel y la experiencia que da cada cosa están en `data/avatar.js`. Para un objeto nuevo de un tipo que ya existe hay que añadir su dibujo en `js/avatar.js` (lista `DIBUJO`, con el mismo id); para un color nuevo basta con `data/avatar.js`.
