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
   El dibujo de cada gorro, gafas o complemento está en js/avatar.js (mismo id). */
MECA.registrar('config', 'avatar', {
  avatar: {
    /* Experiencia: XP para pasar del nivel N al N+1 = paso × N */
    paso: 150,
    xp: { cadaCaracteres: 10, leccion: 25, estrella: 25, ejercicioAprobado: 30, nivelSuperado: 100, final: 60, partida: 8 },
    titulos: [
      [1, 'Larva curiosa'], [3, 'Pulpito'], [5, 'Pulpo de arrecife'], [8, 'Pulpo explorador'],
      [12, 'Pulpo veloz'], [16, 'Pulpo sabio'], [20, 'Gran pulpo de las teclas'], [25, 'Leyenda de las profundidades']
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
      { id: 'oro', nombre: 'Dorado', cab: '#e8b730', ten: '#c99a1c', man: '#fff3b0', req: { nivel: 18 } }
    ],
    gorros: [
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
      /* Premios de racha (se ven juntos en Perfil › Tu pulpo › Premios de racha) */
      { id: 'marinero', nombre: 'Gorro de marinero', req: { racha: 3 } },
      { id: 'pirata', nombre: 'Sombrero pirata', req: { racha: 10 } },
      { id: 'coral', nombre: 'Corona de coral', req: { racha: 30 } }
    ],
    gafas: [
      { id: 'redondas', nombre: 'Gafas redondas', req: { nivel: 4 } },
      { id: 'sol', nombre: 'Gafas de sol', req: { nivel: 9 } },
      { id: 'corazon', nombre: 'Gafas de corazón', req: { juegos: 5 } },
      { id: 'bucear', nombre: 'Gafas de bucear', req: { nivel: 14 } },
      { id: 'monoculo', nombre: 'Monóculo', req: { ppm: 40 } },
      { id: 'aviador', nombre: 'Gafas de aviador', req: { racha: 5 } },
      { id: 'estrellas', nombre: 'Gafas de estrella', req: { racha: 14 } }
    ],
    cuello: [
      { id: 'panuelo', nombre: 'Pañuelo', req: { nivel: 2 } },
      { id: 'pajarita', nombre: 'Pajarita', req: { nivel: 6 } },
      { id: 'bufanda', nombre: 'Bufanda', req: { finales: 3 } },
      { id: 'medalla', nombre: 'Medalla', req: { estrellas3: 10 } },
      { id: 'perlas', nombre: 'Collar de perlas', req: { nivel: 11 } },
      { id: 'estrella', nombre: 'Estrella de mar', req: { retos: 5 } },
      { id: 'cohete', nombre: 'Insignia de cohete', req: { ppm: 60 } },
      { id: 'caracola', nombre: 'Collar de caracola', req: { racha: 1 } },
      { id: 'ancla', nombre: 'Ancla dorada', req: { racha: 7 } },
      { id: 'salvavidas', nombre: 'Salvavidas', req: { racha: 21 } }
    ]
  }
});
