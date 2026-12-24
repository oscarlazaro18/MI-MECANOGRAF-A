/* Mi mecanografía · apartado social · FASE 3: azar con semilla para los minijuegos
   Para que una partida que compite sea justa, todos juegan con la misma «lluvia» de letras:
   mientras dura la partida, Math.random se sustituye por un generador con la semilla de la
   semana (la da el servidor). Al terminar se devuelve el Math.random normal. Así no hace
   falta tocar el código de ningún minijuego. */
(function () {
  const S = MECA.social;
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const original = Math.random;
  S.semilla = {
    generador: mulberry32,
    /* Activa la semilla y devuelve la función que la quita */
    activar(semilla) {
      Math.random = mulberry32(semilla >>> 0);
      return () => { Math.random = original; };
    },
    quitar() { Math.random = original; }
  };
})();
