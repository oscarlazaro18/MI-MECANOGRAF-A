/* Catálogo de temas. Para añadir uno: una línea aquí + data/textos/<id>.js + su ruta en data/indice.js.
   prioridad: orden en que se amplía el banco de textos (1 = primero). */
MECA.registrar('temas', null, [
  { id: 'futbol-zaragoza', nombre: 'Real Zaragoza', grupo: 'Fútbol', icono: '⚽', prioridad: 1 },
  { id: 'futbol-liga', nombre: 'Fútbol español y Liga', grupo: 'Fútbol', icono: '🏟️', prioridad: 1 },
  { id: 'futbol-europa', nombre: 'Fútbol europeo', grupo: 'Fútbol', icono: '🌍', prioridad: 1 },
  { id: 'perros', nombre: 'Perros', grupo: 'Animales y mascotas', icono: '🐶', prioridad: 1 },
  { id: 'animales', nombre: 'Animales en general', grupo: 'Animales y mascotas', icono: '🐾', prioridad: 1 },
  { id: 'tenis', nombre: 'Tenis', grupo: 'Raqueta y otros deportes', icono: '🎾', prioridad: 2 },
  { id: 'otros-deportes-padel', nombre: 'Pádel y otros deportes', grupo: 'Raqueta y otros deportes', icono: '🏓', prioridad: 2 },
  { id: 'simbolos-formulas', nombre: 'Símbolos y fórmulas', grupo: 'Teclas especiales', icono: '🧮', prioridad: 2 },
  { id: 'cine-series', nombre: 'Series y cine', grupo: 'Ocio y cultura', icono: '🎬', prioridad: 3 },
  { id: 'musica', nombre: 'Música', grupo: 'Ocio y cultura', icono: '🎵', prioridad: 3 },
  { id: 'viajes', nombre: 'Viajes y ciudades', grupo: 'Ocio y cultura', icono: '✈️', prioridad: 3 },
  { id: 'naturaleza', nombre: 'Naturaleza y senderismo', grupo: 'Ocio y cultura', icono: '🥾', prioridad: 3 },
  { id: 'moda', nombre: 'Moda y estilo', grupo: 'Vida diaria', icono: '👗', prioridad: 3 },
  { id: 'salud-bienestar', nombre: 'Salud, deporte y bienestar', grupo: 'Vida diaria', icono: '💪', prioridad: 3 },
  { id: 'psicologia', nombre: 'Psicología y curiosidades', grupo: 'Vida diaria', icono: '🧠', prioridad: 3 },
  { id: 'humor', nombre: 'Humor y anécdotas', grupo: 'Vida diaria', icono: '😄', prioridad: 3 },
  { id: 'historia', nombre: 'Historia curiosa', grupo: 'Saber', icono: '🏛️', prioridad: 3 },
  { id: 'tecnologia', nombre: 'Tecnología y gadgets', grupo: 'Saber', icono: '💻', prioridad: 3 },
  { id: 'ciencia', nombre: 'Ciencia', grupo: 'Saber', icono: '🔬', prioridad: 3 },
  { id: 'videojuegos', nombre: 'Videojuegos', grupo: 'Ocio y cultura', icono: '🎮', prioridad: 3 }
]);
