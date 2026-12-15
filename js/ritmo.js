/* Entrenador por teclas (fase 1, K01–K06). Clave por perfil «ritmo»:
   { c: { t: [ms…] últimos 50 intervalos válidos, a: [1|0…] últimos 50 intentos, b: [{m, p}] últimos 2 bloques } }
   y «entreno» (cfg): { itinerario, criterio, abiertas, meta, intensivo }.
   Intervalo válido (lo mide js/motor.js): tiempo entre dos caracteres correctos seguidos, asociado al
   segundo; se excluye el primero de cada arranque o reanudación, pausas de más de 2 s y lo que va
   justo detrás de un error o un borrado. Las mayúsculas y letras con tilde son teclas aparte.
   Valores iniciales (ajustables, propios de Mi Mecanografía): 12 observaciones mínimas para
   diagnosticar; dominio = 2 bloques seguidos con ≥95 % de precisión y mediana bajo la referencia;
   referencia en ms = 12 000 ÷ meta en palabras/min (40 → 300 ms). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const N = 50, MIN = 12, PREC_DOM = 95, MIN_BLOQUE = 5;
  /* Itinerarios (27 letras). Frecuencia: orden aproximado de frecuencia de letras en textos en
     español (e a o s r n i d l c t u m p b g v y q h f z j ñ x k w). Filas: fila central, después
     superior e inferior, del centro hacia fuera. */
  const ITINERARIOS = { frecuencia: 'eaosrnidlctumpbgvyqhfzjñxkw', filas: 'fjdkslañghrueiwoqptyvmbncxz' };
  const NOMBRES = { frecuencia: 'Por frecuencia en español', filas: 'Por filas del teclado' };
  const CFG_DEF = { itinerario: 'frecuencia', criterio: 'flexible', abiertas: 6, meta: null, intensivo: true };

  const mediana = l => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const ref = meta => 12000 / meta;
  const leer = () => A.get('ritmo', {});

  /* Suma las observaciones de una sesión (res.ritmo del motor) */
  function observar(delta) {
    if (!delta || !Object.keys(delta).length) return;
    const R = leer();
    Object.entries(delta).forEach(([c, d]) => {
      const x = R[c] || (R[c] = { t: [], a: [], b: [] });
      x.t = x.t.concat(d.t || []).slice(-N); x.a = x.a.concat(d.a || []).slice(-N);
      /* bloque = una sesión con suficientes muestras de esa tecla */
      if ((d.t || []).length >= MIN_BLOQUE) { x.b = (x.b || []).concat({ m: mediana(d.t), p: Math.round(d.a.filter(Boolean).length / d.a.length * 1000) / 10 }).slice(-2); }
    });
    A.set('ritmo', R);
    try { actualizarApertura(); } catch (e) { console.error(e); }
  }
  /* Estado de una tecla: sin (datos insuficientes), aprende o dominada */
  function info(c, R, rf) {
    const x = (R || leer())[c] || { t: [], a: [], b: [] };
    const n = x.t.length, med = mediana(x.t), prec = x.a.length ? x.a.filter(Boolean).length / x.a.length * 100 : null;
    const b = x.b || [];
    const dominada = n >= MIN && b.length >= 2 && b.slice(-2).every(k => k.p >= PREC_DOM && k.m <= rf);
    return { c, n, med, prec, estado: n < MIN ? 'sin' : dominada ? 'dominada' : 'aprende' };
  }
  const ESTADOS = { sin: 'Datos insuficientes', aprende: 'En aprendizaje', dominada: 'Dominada' };
  const nombreTecla = c => c === ' ' ? 'espacio' : '«' + c + '»';

  /* Tecla prioritaria: la que más se aleja de tu mediana general y de la referencia, penalizando los fallos */
  function prioridad(R, rf, letras) {
    R = R || leer();
    const todas = Object.keys(R).filter(c => c !== ' ' && (!letras || letras.includes(c)));
    const datos = todas.map(c => info(c, R, rf)), con = datos.filter(d => d.estado !== 'sin');
    const pocas = datos.filter(d => d.estado === 'sin' && d.n > 0).map(d => d.c);
    const medGlobal = mediana(con.flatMap(d => R[d.c].t));
    const puntua = d => (d.med / rf) * 0.5 + (d.med / medGlobal) * 0.5 + (100 - d.prec) / 5;
    const flojas = con.filter(d => d.estado !== 'dominada' && (d.med > rf || d.prec < PREC_DOM)).sort((a, b) => puntua(b) - puntua(a));
    if (!flojas.length) {
      return { falta: true, pocas, motivo: pocas.length ? `Necesito más datos de ${pocas.slice(0, 5).map(nombreTecla).join(', ')} (al menos ${MIN} pulsaciones de cada una) para saber qué entrenar.` : con.length ? 'Todas las teclas medidas van bien: abre una letra nueva o sube la meta.' : `Aún no tengo datos de tus teclas: haz una calibración de 1 minuto.` };
    }
    const d = flojas[0], ratio = d.med / medGlobal;
    let motivo;
    if (d.prec < 90) motivo = `Fallas la ${nombreTecla(d.c)} en un ${Math.round(100 - d.prec)} % de los intentos.`;
    else if (ratio >= 1.9) motivo = `La ${nombreTecla(d.c)} tarda el doble que tu mediana (${Math.round(d.med)} ms frente a ${Math.round(medGlobal)} ms).`;
    else if (ratio > 1.05) motivo = `La ${nombreTecla(d.c)} tarda un ${Math.round((ratio - 1) * 100)} % más que tu mediana (${Math.round(d.med)} ms frente a ${Math.round(medGlobal)} ms).`;
    else motivo = `La ${nombreTecla(d.c)} va a ${Math.round(d.med)} ms y tu referencia para la meta es de ${Math.round(rf)} ms.`;
    return { c: d.c, motivo, info: d, alternativas: flojas.slice(1, 6).map(x => x.c), pocas };
  }

  /* ---------- configuración e itinerario ---------- */
  const cfg = () => Object.assign({}, CFG_DEF, A.get('entreno', {}));
  const guardarCfg = c => A.set('entreno', Object.assign(cfg(), c));
  const letras = c => ITINERARIOS[(c || cfg()).itinerario] || ITINERARIOS.frecuencia;
  const abiertas = c => { c = c || cfg(); return letras(c).slice(0, Math.min(27, c.abiertas)); };
  function metaPpm(c) {
    c = c || cfg(); if (c.meta) return c.meta;
    const m = MECA.metas && MECA.metas.activa && MECA.metas.activa('semana') ? MECA.metas.leer().semana : null;
    return m && m.ppm ? m.ppm : 30;
  }
  /* K05: flexible = la última letra abierta está dominada; acumulativo = todas las abiertas lo están */
  function puedeAbrir(c, R, rf) {
    const L = letras(c).slice(0, c.abiertas); if (L.length >= 27) return false;
    const ok = x => info(x, R, rf).estado === 'dominada';
    return c.criterio === 'acumulativo' ? [...L].every(ok) : ok(L[L.length - 1]);
  }
  function actualizarApertura() {
    const c = cfg();
    if (puedeAbrir(c, leer(), ref(metaPpm(c)))) { guardarCfg({ abiertas: c.abiertas + 1 }); return letras(c)[c.abiertas]; }
    return null;
  }
  /* Abrir a mano: no toca los datos ni marca la letra como dominada */
  const abrirMano = () => { const c = cfg(); if (c.abiertas < 27) guardarCfg({ abiertas: c.abiertas + 1 }); };

  /* ---------- K04: series centradas en una letra ---------- */
  function serie(letra, op = {}) {
    const G = MECA.gen, perm = (op.letras || abiertas()) + letra;
    let con = G.palabrasCon(perm, 2).filter(w => w.includes(letra));
    if (con.length < 8) con = G.palabrasQueContienen([letra]).filter(w => w.length <= 9);
    const otras = G.palabrasCon(perm, 2);
    if (!con.length) return () => G.grupos(letra + (op.letras || 'asdf'), 1)[0];
    return () => (op.intensivo !== false || !otras.length || Math.random() < 0.6) ? U.pick(con) : U.pick(otras);
  }
  /* combinaciones: palabras con las parejas más falladas de esa letra o, si no hay, con sílabas de esa letra */
  function combinaciones(letra) {
    const pares = MECA.estad.pares(30).map(([p]) => p).filter(p => p.includes(letra));
    const trozos = pares.length ? pares : [...'aeiou'].flatMap(v => [letra + v, v + letra]);
    const l = MECA.gen.palabrasQueContienen(trozos).filter(w => w.length <= 10);
    return l.length ? () => U.pick(l) : serie(letra);
  }

  MECA.ritmo = { ITINERARIOS, NOMBRES, ESTADOS, MIN, mediana, ref, observar, info, prioridad, cfg, guardarCfg, letras, abiertas, metaPpm, puedeAbrir, actualizarApertura, abrirMano, serie, combinaciones, nombreTecla };
})();
