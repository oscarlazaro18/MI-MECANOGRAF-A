/* Tu pulpo: niveles de experiencia, títulos y objetos que se desbloquean.
   Para añadir un objeto: ponlo en su lista con un id nuevo, un nombre y su requisito.
   Requisitos posibles (uno por objeto):
     nivel: N        → llegar al nivel N de experiencia
     lecciones: N    → completar N lecciones de Iniciación
     estrellas3: N   → sacar 3 estrellas en N lecciones
     niveles: N      → superar N niveles de Intermedio o Avanzado
     finales: N      → descubrir N finales de Historias
     racha: N        → llegar a una racha de N días seguidos (la mejor racha cuenta: si se corta no se pierde)
                       Los objetos con racha salen también juntos en «Premios de racha».
     ppm: N          → una sesión de al menos 1 minuto a N ppm con un 90% de precisión o más
     juegos: N       → jugar N partidas en la sala de minijuegos
     retos: N        → superar N retos del día
     paseFacil / paseMedio / paseDificil: N → superar N retos de esa pista del Pase de retos (js/pase.js)
   El dibujo de cada gorro, gafas, complemento, fondo, espalda, estampado, objeto de mano o compañero
   está en js/avatar.js (mismo id). Las listas «fondos», «espalda», «estampados», «mano» y «mascotas»
   son de la ampliación del 17/12 (PLAN.md §28): para quitar una, basta con vaciar o borrar su lista. */
MECA.registrar('config', 'avatar', {
  avatar: {
    /* Experiencia: XP para pasar del nivel N al N+1 = paso × N */
    paso: 150,
    xp: { cadaCaracteres: 10, leccion: 25, estrella: 25, ejercicioAprobado: 30, nivelSuperado: 100, final: 60, partida: 8 },
    titulos: [
      [1, 'Larva curiosa'], [3, 'Pulpito'], [5, 'Pulpo de arrecife'], [8, 'Pulpo explorador'],
      [12, 'Pulpo veloz'], [16, 'Pulpo sabio'], [20, 'Gran pulpo de las teclas'], [25, 'Leyenda de las profundidades'],
      [30, 'Kraken de las teclas'], [35, 'Mito del océano']
    ],
    colores: [
      { id: 'naranja', nombre: 'Naranja Octavio', cab: '#f47a52', ten: '#e4633d', man: '#d9532f' },
      { id: 'coral', nombre: 'Rosa coral', cab: '#f2789a', ten: '#dc5a80', man: '#c94770', req: { nivel: 2 } },
      { id: 'marino', nombre: 'Azul marino', cab: '#5b8def', ten: '#4373d6', man: '#3560bd', req: { nivel: 3 } },
      { id: 'alga', nombre: 'Verde alga', cab: '#5cc28a', ten: '#43a873', man: '#348f5f', req: { nivel: 4 } },
      { id: 'lavanda', nombre: 'Lavanda', cab: '#a98ae8', ten: '#8f6fd6', man: '#7a5bc4', req: { lecciones: 8 } },
      { id: 'morado', nombre: 'Morado profundo', cab: '#8a5cc9', ten: '#7146b0', man: '#5e3896', req: { nivel: 6 } },
      { id: 'sol', nombre: 'Amarillo sol', cab: '#f4c24f', ten: '#e0a92f', man: '#c99420', req: { nivel: 8 } },
      { id: 'turquesa', nombre: 'Turquesa', cab: '#3cc4c0', ten: '#25a8a4', man: '#1d8f8b', req: { racha: 5 } },
      { id: 'granate', nombre: 'Rojo granate', cab: '#c94a4a', ten: '#ad3636', man: '#932a2a', req: { nivel: 12 } },
      { id: 'tinta', nombre: 'Tinta de calamar', cab: '#4a4d57', ten: '#35373f', man: '#25272d', req: { finales: 6 } },
      { id: 'oro', nombre: 'Dorado', cab: '#e8b730', ten: '#c99a1c', man: '#fff3b0', req: { nivel: 18 } },
      { id: 'menta', nombre: 'Menta', cab: '#7fdcc0', ten: '#5fc4a6', man: '#47a98c', req: { lecciones: 3 } },
      { id: 'cielo', nombre: 'Azul cielo', cab: '#7cc7f5', ten: '#58aee6', man: '#3d94cf', req: { retos: 1 } },
      { id: 'lima', nombre: 'Verde lima', cab: '#b7dd4f', ten: '#9cc533', man: '#80a925', req: { estrellas3: 3 } },
      { id: 'chicle', nombre: 'Rosa chicle', cab: '#ff8fc8', ten: '#ec6fb0', man: '#d35597', req: { juegos: 10 } },
      { id: 'plata', nombre: 'Plateado', cab: '#c4cad4', ten: '#a7aebb', man: '#8a92a2', req: { nivel: 15 } },
      { id: 'medianoche', nombre: 'Azul medianoche', cab: '#3b4a8c', ten: '#2c3870', man: '#8fa3ff', req: { nivel: 22 } },
      { id: 'neon', nombre: 'Verde neón', cab: '#3df5a0', ten: '#1fd987', man: '#0f9e60', req: { ppm: 75 } },
      { id: 'rubi', nombre: 'Rubí', cab: '#e0245e', ten: '#b81a4b', man: '#ffb3c9', req: { nivel: 27 } },
      { id: 'diamante', nombre: 'Diamante', cab: '#bff0ff', ten: '#94dcf2', man: '#ffffff', req: { nivel: 30 } }
    ],
    gorros: [
      { id: 'brote', nombre: 'Brote nuevo', req: { paseFacil: 10 } },
      { id: 'casco', nombre: 'Casco de carreras', req: { paseDificil: 5 } },
      { id: 'gorra', nombre: 'Gorra', req: { nivel: 3 } },
      { id: 'lana', nombre: 'Gorro de lana', req: { lecciones: 4 } },
      { id: 'auriculares', nombre: 'Auriculares', req: { nivel: 5 } },
      { id: 'boina', nombre: 'Boina', req: { nivel: 7 } },
      { id: 'explorador', nombre: 'Sombrero de explorador', req: { finales: 1 } },
      { id: 'fiesta', nombre: 'Gorro de fiesta', req: { racha: 3 } },
      { id: 'visera', nombre: 'Visera deportiva', req: { niveles: 2 } },
      { id: 'flor', nombre: 'Diadema con flor', req: { estrellas3: 5 } },
      { id: 'cocinero', nombre: 'Gorro de cocinero', req: { juegos: 15 } },
      { id: 'corona', nombre: 'Corona', req: { nivel: 20 } },
      { id: 'navidad', nombre: 'Gorro de Navidad', req: { lecciones: 10 } },
      { id: 'copa', nombre: 'Sombrero de copa', req: { nivel: 10 } },
      { id: 'mago', nombre: 'Sombrero de mago', req: { finales: 5 } },
      { id: 'vaquero', nombre: 'Sombrero vaquero', req: { juegos: 30 } },
      { id: 'punk', nombre: 'Cresta punk', req: { ppm: 45 } },
      { id: 'vikingo', nombre: 'Casco vikingo', req: { nivel: 16 } },
      { id: 'halo', nombre: 'Aureola', req: { nivel: 26 } },
      /* Premios de racha (se ven juntos en Perfil › Tu pulpo › Premios de racha) */
      { id: 'marinero', nombre: 'Gorro de marinero', req: { racha: 3 } },
      { id: 'pirata', nombre: 'Sombrero pirata', req: { racha: 10 } },
      { id: 'coral', nombre: 'Corona de coral', req: { racha: 30 } }
    ],
    gafas: [
      { id: 'deportivas', nombre: 'Gafas deportivas', req: { paseMedio: 5 } },
      { id: 'redondas', nombre: 'Gafas redondas', req: { nivel: 4 } },
      { id: 'sol', nombre: 'Gafas de sol', req: { nivel: 9 } },
      { id: 'corazon', nombre: 'Gafas de corazón', req: { juegos: 5 } },
      { id: 'bucear', nombre: 'Gafas de bucear', req: { nivel: 14 } },
      { id: 'monoculo', nombre: 'Monóculo', req: { ppm: 40 } },
      { id: 'aviador', nombre: 'Gafas de aviador', req: { racha: 5 } },
      { id: 'estrellas', nombre: 'Gafas de estrella', req: { racha: 14 } },
      { id: 'pasta', nombre: 'Gafas de pasta', req: { lecciones: 14 } },
      { id: 'tresd', nombre: 'Gafas 3D', req: { juegos: 50 } },
      { id: 'antifaz', nombre: 'Antifaz', req: { finales: 7 } },
      { id: 'pixel', nombre: 'Gafas pixeladas', req: { ppm: 65 } },
      { id: 'visor', nombre: 'Visor del futuro', req: { nivel: 21 } }
    ],
    cuello: [
      { id: 'hoja', nombre: 'Insignia de hoja', req: { paseFacil: 5 } },
      { id: 'panuelo', nombre: 'Pañuelo', req: { nivel: 2 } },
      { id: 'pajarita', nombre: 'Pajarita', req: { nivel: 6 } },
      { id: 'bufanda', nombre: 'Bufanda', req: { finales: 3 } },
      { id: 'medalla', nombre: 'Medalla', req: { estrellas3: 10 } },
      { id: 'perlas', nombre: 'Collar de perlas', req: { nivel: 11 } },
      { id: 'estrella', nombre: 'Estrella de mar', req: { retos: 5 } },
      { id: 'cohete', nombre: 'Insignia de cohete', req: { ppm: 60 } },
      { id: 'caracola', nombre: 'Collar de caracola', req: { racha: 1 } },
      { id: 'ancla', nombre: 'Ancla dorada', req: { racha: 7 } },
      { id: 'salvavidas', nombre: 'Salvavidas', req: { racha: 21 } },
      { id: 'corbata', nombre: 'Corbata', req: { nivel: 8 } },
      { id: 'cascabel', nombre: 'Collar con cascabel', req: { juegos: 20 } },
      { id: 'blanquiazul', nombre: 'Bufanda blanquiazul', req: { niveles: 3 } },
      { id: 'hawai', nombre: 'Collar de flores', req: { retos: 10 } },
      { id: 'medallon', nombre: 'Medallón de oro', req: { nivel: 24 } }
    ],
    /* Fondo redondo detrás del pulpo */
    fondos: [
      { id: 'pradera', nombre: 'Pradera', req: { paseFacil: 15 } },
      { id: 'campeon', nombre: 'Fondo de campeón', req: { paseDificil: 15 } },
      { id: 'burbujas', nombre: 'Burbujas', req: { nivel: 3 } },
      { id: 'atardecer', nombre: 'Atardecer en el mar', req: { nivel: 7 } },
      { id: 'noche', nombre: 'Noche estrellada', req: { retos: 3 } },
      { id: 'arrecife', nombre: 'Arrecife de coral', req: { lecciones: 12 } },
      { id: 'algas', nombre: 'Bosque de algas', req: { juegos: 25 } },
      { id: 'biblioteca', nombre: 'Biblioteca', req: { finales: 10 } },
      { id: 'arcoiris', nombre: 'Arcoíris', req: { estrellas3: 15 } },
      { id: 'confeti', nombre: 'Fiesta de confeti', req: { ppm: 50 } },
      { id: 'galaxia', nombre: 'Galaxia', req: { nivel: 25 } }
    ],
    /* Lo que lleva a la espalda (se ve por detrás de la cabeza y los tentáculos) */
    espalda: [
      { id: 'rayos', nombre: 'Alas de rayo', req: { paseMedio: 15 } },
      { id: 'capa', nombre: 'Capa de superhéroe', req: { nivel: 10 } },
      { id: 'mariposa', nombre: 'Alas de mariposa', req: { lecciones: 20 } },
      { id: 'globos', nombre: 'Ramo de globos', req: { juegos: 60 } },
      { id: 'angel', nombre: 'Alas de plumas', req: { estrellas3: 20 } },
      { id: 'cohete', nombre: 'Mochila cohete', req: { ppm: 70 } },
      { id: 'dragon', nombre: 'Alas de dragón', req: { nivel: 23 } },
      { id: 'aura', nombre: 'Aura dorada', req: { nivel: 30 } }
    ],
    /* Dibujos sobre la piel de la cabeza (combinan con cualquier color) */
    estampados: [
      { id: 'llamas', nombre: 'Llamas', req: { paseDificil: 10 } },
      { id: 'lunares', nombre: 'Lunares', req: { nivel: 5 } },
      { id: 'rayas', nombre: 'Rayas de tigre', req: { niveles: 4 } },
      { id: 'corazones', nombre: 'Corazones', req: { juegos: 40 } },
      { id: 'brillos', nombre: 'Pecas brillantes', req: { retos: 8 } },
      { id: 'rayo', nombre: 'Rayo veloz', req: { ppm: 55 } },
      { id: 'escamas', nombre: 'Escamas', req: { nivel: 15 } },
      { id: 'constelacion', nombre: 'Constelación', req: { nivel: 22 } }
    ],
    /* Objeto que sujeta con el último tentáculo */
    mano: [
      { id: 'cronometro', nombre: 'Cronómetro', req: { paseMedio: 10 } },
      { id: 'lapiz', nombre: 'Lápiz', req: { nivel: 4 } },
      { id: 'helado', nombre: 'Helado', req: { lecciones: 6 } },
      { id: 'taza', nombre: 'Taza de cacao', req: { nivel: 6 } },
      { id: 'balon', nombre: 'Balón de fútbol', req: { juegos: 10 } },
      { id: 'globo', nombre: 'Globo', req: { retos: 2 } },
      { id: 'varita', nombre: 'Varita mágica', req: { finales: 4 } },
      { id: 'libro', nombre: 'Libro', req: { finales: 8 } },
      { id: 'trofeo', nombre: 'Trofeo', req: { niveles: 6 } },
      { id: 'bandera', nombre: 'Bandera de Octavio', req: { nivel: 13 } },
      { id: 'tridente', nombre: 'Tridente', req: { nivel: 19 } }
    ],
    /* Compañero que nada a su lado */
    mascotas: [
      { id: 'pez', nombre: 'Pececito', req: { lecciones: 2 } },
      { id: 'cangrejo', nombre: 'Cangrejito', req: { juegos: 20 } },
      { id: 'perrito', nombre: 'Perrito buzo', req: { estrellas3: 8 } },
      { id: 'tortuga', nombre: 'Tortuguita', req: { racha: 4 } },
      { id: 'medusa', nombre: 'Medusa', req: { retos: 4 } },
      { id: 'caballito', nombre: 'Caballito de mar', req: { nivel: 9 } },
      { id: 'patito', nombre: 'Patito de goma', req: { nivel: 12 } },
      { id: 'ballena', nombre: 'Ballenita', req: { nivel: 18 } },
      { id: 'dragoncito', nombre: 'Dragoncito', req: { nivel: 28 } }
    ]
  }
});
