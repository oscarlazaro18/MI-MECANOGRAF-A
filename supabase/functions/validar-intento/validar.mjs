/* Mi mecanografía · comprobación de intentos que compiten (fase 3).
   Lo usan la Edge Function (index.ts) y el servidor simulado de pruebas (social/pruebas).
   Sin dependencias: JavaScript puro.

   El registro de pulsaciones es una lista de [t, c]:
     t = milisegundos desde la primera pulsación (entero, no decrece)
     c = el carácter escrito, '\b' = borrar uno, '\u0017' = borrar palabra (Ctrl+Retroceso)
   El servidor tiene el texto (no se fía del que manda la web), reproduce las pulsaciones
   igual que el motor de la web (js/motor.js, sin «parar en el error») y recalcula ppm,
   precisión y tiempo. Si no coinciden con lo que dice la web, o el ritmo es imposible,
   el intento no cuenta (se guarda en local igualmente, sin castigo). */

export const UMBRALES = {
  ppmMax: 250,            // nadie escribe de forma sostenida por encima
  intervaloMin: 15,       // ms; por debajo, de forma sostenida, no es humano
  fraccionRapidas: 0.3,   // si más del 30 % de los intervalos están por debajo de intervaloMin
  variacionMin: 0.08,     // desviación/media de los intervalos: por debajo, ritmo de programa
  pegadoMax: 4,           // más de 4 caracteres en la misma milésima = texto pegado
  toleranciaPpm: 3,
  toleranciaPrec: 2,
  holguraSeg: 5,          // margen entre la hora del billete y la duración del intento
  maxEventos: 20000,
  minTeclas: 10
};

const BORRAR = '\b', BORRAR_PALABRA = '\u0017';

/* Normaliza el texto igual que la web (MECA.util.limpiarTexto en js/nucleo.js) */
export function limpiarTexto(t) {
  return String(t).replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/\s+/g, ' ').trim();
}

/* Reproduce las pulsaciones sobre el texto. Devuelve las cifras como las calcularía el motor. */
export function reproducir(textoOriginal, registro, modo = 'texto', segundos = 60) {
  const texto = limpiarTexto(textoOriginal);
  const ok = [];
  let pos = 0, ks = 0, good = 0, err = 0, ultimoT = 0, completo = false;
  for (const [t, c] of registro) {
    if (modo === 'tiempo' && t > segundos * 1000) break;
    ultimoT = t;
    if (c === BORRAR || c === BORRAR_PALABRA) {
      if (pos === 0) continue;
      do { pos--; ok[pos] = undefined; } while (c === BORRAR_PALABRA && pos > 0 && texto[pos - 1] !== ' ');
      continue;
    }
    ks++;
    if (c === texto[pos]) { good++; ok[pos] = true; } else { err++; ok[pos] = false; }
    pos++;
    if (pos >= texto.length) { completo = true; break; }
  }
  let correctas = 0; for (let i = 0; i < pos; i++) if (ok[i]) correctas++;
  // Igual que el motor: en «tiempo» cuenta la duración entera salvo que se acabe el texto antes
  const e = Math.max(1, modo === 'tiempo' && !completo ? segundos : ultimoT / 1000);
  return {
    ppm: Math.round(correctas / 5 / (e / 60)),
    precision: ks ? Math.round(good / ks * 1000) / 10 : 100,
    segundos: Math.round(e * 10) / 10,
    ks, errores: err, correctas, completo
  };
}

/* Comprobaciones de ritmo comunes a textos y minijuegos */
function revisarRitmo(registro, U) {
  if (!Array.isArray(registro) || registro.length > U.maxEventos) return 'registro_no_valido';
  let prev = -1, mismo = 0, maxMismo = 0;
  const intervalos = [];
  for (const ev of registro) {
    if (!Array.isArray(ev) || ev.length !== 2 || !Number.isInteger(ev[0]) || typeof ev[1] !== 'string' || ev[1].length !== 1) return 'registro_no_valido';
    const [t, c] = ev;
    if (t < prev) return 'registro_no_valido';
    if (c !== BORRAR && c !== BORRAR_PALABRA) {
      if (t === prev) { mismo++; maxMismo = Math.max(maxMismo, mismo + 1); } else mismo = 0;
      if (prev >= 0 && t - prev < 2000) intervalos.push(t - prev);
    }
    prev = t;
  }
  if (maxMismo > U.pegadoMax) return 'texto_pegado';
  if (intervalos.length >= 30) {
    const rapidas = intervalos.filter(x => x < U.intervaloMin).length / intervalos.length;
    if (rapidas > U.fraccionRapidas) return 'ritmo_imposible';
    const media = intervalos.reduce((a, b) => a + b, 0) / intervalos.length;
    const desv = Math.sqrt(intervalos.reduce((a, b) => a + (b - media) ** 2, 0) / intervalos.length);
    if (media > 0 && desv / media < U.variacionMin) return 'ritmo_de_programa';
  }
  return null;
}

/* Intento de texto (texto de la semana o duelo).
   datos: { texto, modo, segundos, registro, declarado: {ppm, precision}, emitido, ahora } (fechas ISO o Date) */
export function validarIntento(datos, U = UMBRALES) {
  const { texto, modo = 'texto', segundos = 60, registro, declarado = {} } = datos;
  const base = { ppm: 0, precision: 0, segundos: 0 };
  const mal = revisarRitmo(registro, U);
  if (mal) return { ok: false, motivo: mal, ...base };
  const r = reproducir(texto, registro, modo, segundos);
  const res = { ppm: r.ppm, precision: r.precision, segundos: r.segundos };
  if (r.ks < U.minTeclas) return { ok: false, motivo: 'muy_corto', ...res };
  const ultimo = registro.length ? registro[registro.length - 1][0] / 1000 : 0;
  const disponible = (new Date(datos.ahora) - new Date(datos.emitido)) / 1000;
  if (!(ultimo <= disponible + U.holguraSeg)) return { ok: false, motivo: 'tiempo_no_cuadra', ...res };
  if (r.ppm > U.ppmMax) return { ok: false, motivo: 'ritmo_imposible', ...res };
  if (Math.abs((+declarado.ppm || 0) - r.ppm) > U.toleranciaPpm || Math.abs((+declarado.precision || 0) - r.precision) > U.toleranciaPrec) {
    return { ok: false, motivo: 'cifras_no_coinciden', ...res };
  }
  return { ok: true, motivo: null, ...res };
}

/* Máximo de puntos por tecla de cada minijuego (con margen) y tope por partida */
export const JUEGOS = {
  burbujas: [32, 2000], cangrejos: [32, 2000], pesca: [12, 2000], memoria: [45, 2000], eco: [12, 2000],
  ritmo: [52, 3000], sprint: [30, 5000], rocas: [40, 20000], carriles: [6, 1000], escalada: [6, 1000]
};

/* Partida de minijuego con semilla compartida.
   datos: { juego, puntos, registro (teclas pulsadas), emitido, ahora } */
export function validarPartida(datos, U = UMBRALES) {
  const { juego, registro } = datos;
  const puntos = Math.round(+datos.puntos || 0);
  const lim = JUEGOS[juego];
  if (!lim) return { ok: false, motivo: 'juego_no_valido', puntos };
  const mal = revisarRitmo(registro, U);
  if (mal) return { ok: false, motivo: mal, puntos };
  const teclas = registro.filter(([, c]) => c !== BORRAR && c !== BORRAR_PALABRA).length;
  const ultimo = registro.length ? registro[registro.length - 1][0] / 1000 : 0;
  const disponible = (new Date(datos.ahora) - new Date(datos.emitido)) / 1000;
  if (!(ultimo <= disponible + U.holguraSeg)) return { ok: false, motivo: 'tiempo_no_cuadra', puntos };
  if (ultimo > 1 && teclas / 5 / (ultimo / 60) > U.ppmMax) return { ok: false, motivo: 'ritmo_imposible', puntos };
  if (puntos < 0 || puntos > lim[1] || puntos > teclas * lim[0]) return { ok: false, motivo: 'puntos_imposibles', puntos };
  return { ok: true, motivo: null, puntos, duracion: Math.round(ultimo * 10) / 10 };
}
