/* Umbrales ajustables. Cambiar aquí no requiere tocar el código. */
MECA.registrar('config', null, {
  objetivos: {
    k: 2,                 // curvatura de la trayectoria (más alto = más mejora al principio)
    margen: 3,            // % de margen del semáforo (por delante / en ruta / por detrás)
    minutosMin: 10,       // minutos diarios mínimos recomendados con una meta activa
    minutosMax: 45,       // minutos diarios máximos recomendados
    maxPpmSemana: 3,      // mejora razonable de ppm por semana…
    maxPctSemana: 8,      // …o como % del punto de partida (se usa el menor)
    maxPrec: 99.5,        // precisión media por encima de esto = poco realista
    semanasMitadError: 4, // semanas que suele costar reducir el error a la mitad
    maxPpm: 130,          // meta de ppm por encima de esto = poco realista
    sesionesBase: 5,      // sesiones que se promedian para el punto de partida y el nivel actual
    minSesiones: 2,       // sesiones necesarias para poder crear una meta (las 2 pruebas de nivel bastan)
    diasReajuste: 7       // días por detrás antes de reajustar la curva
  },
  examen: { duraciones: [1, 3, 5] },
  lecciones: { estrellas: [90, 95, 98] } // precisión para 1, 2 y 3 estrellas
});
