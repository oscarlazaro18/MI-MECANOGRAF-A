/* Validez y comparabilidad de las sesiones (fase 0, B02 y B05).
   Es el único sitio que decide qué sesión cuenta para cada propósito:
   - historial: se guarda (≥10 pulsaciones evaluables).
   - entrenamiento: medias, objetivos, guía y gráficas (historial + ≥20 s y sección de práctica/examen).
   - marca: récord principal y premios (entrenamiento + ≥60 s REALES y ≥90 % de precisión).
   Las prácticas válidas más cortas tienen su propia «marca de pruebas cortas».
   Definiciones (v2): palabras/min = caracteres correctos finales ÷ 5 ÷ minutos activos;
   caracteres/min = lo mismo sin dividir entre 5; precisión = aciertos ÷ intentos evaluables.
   Solo se redondea al presentar; la validez usa los segundos reales (sReal). */
(function () {
  const VERSION = 2;
  const SECCIONES = ['practica', 'examen', 'fallos', 'avanzado', 'historia', 'entreno'];
  const REGLAS = { historial: { ks: 10 }, entrenamiento: { ks: 10, s: 20 }, marca: { ks: 10, s: 60, prec: 90 } };
  const RAPIDOS = { palabras: 'palabras', frases: 'frases', acentos: 'tildes', numeros: 'numeros', codigo: 'codigo', inventadas: 'inventadas', cifras: 'cifras' };

  /* segundos reales; en registros antiguos (sin sReal) el valor está redondeado: un texto de 59,6 s
     figura como 60, así que solo se aceptan si son exámenes de duración fija o superan los 60 s */
  function segundos(h, minimo) {
    if (h.sReal != null) return h.sReal;
    if (minimo >= 60 && h.seccion !== 'examen' && h.s <= 60) return h.s - 1;
    return h.s || 0;
  }
  /* Motivo por el que una sesión no vale para un propósito ('' si vale) */
  function motivo(h, prop = 'marca') {
    const R = REGLAS[prop] || REGLAS.marca;
    if (!h) return 'Sin datos.';
    if (!(h.ks >= R.ks)) return 'Demasiado corta (menos de ' + R.ks + ' pulsaciones).';
    if (prop !== 'historial' && !SECCIONES.includes(h.seccion)) return 'Las lecciones y los minijuegos no miden velocidad.';
    if (prop !== 'historial' && MECA.cuenta && !MECA.cuenta.cuenta(h)) return 'Marcada como «no cuenta para mi media».';
    if (R.s && segundos(h, R.s) < R.s) return R.s >= 60 ? 'La marca principal pide al menos 1 minuto real.' : 'Menos de ' + R.s + ' segundos.';
    if (R.prec && !(h.prec >= R.prec)) return 'La marca principal pide al menos un ' + R.prec + ' % de precisión.';
    return '';
  }
  const vale = (h, prop) => !motivo(h, prop);
  const filtrar = (ses, prop) => (ses || MECA.alm.sesiones()).filter(h => vale(h, prop));
  const maximo = l => l.reduce((m, h) => !m || h.ppm > m.ppm ? h : m, null);

  const V = MECA.validez = {
    VERSION, REGLAS, motivo, vale, filtrar,
    /* {ppm, cpm} sin redondear; null si no hay tiempo */
    metricas(correctas, s) { return s > 0 ? { ppm: correctas / 5 / (s / 60), cpm: correctas / (s / 60) } : { ppm: null, cpm: null }; },
    /* Marca principal: {ppm, ses} (ppm null si no hay ninguna válida) */
    /* R02: las marcas van por idioma del texto (de serie, español) */
    mejor(ses, idioma = 'es') { const m = maximo(filtrar(ses, 'marca').filter(h => (h.idioma || 'es') === idioma)); return { ppm: m ? m.ppm : null, ses: m }; },
    /* Marca de pruebas cortas: válidas para entrenamiento pero no para la marca principal */
    mejorCorta(ses, idioma = 'es') { const m = maximo(filtrar(ses, 'entrenamiento').filter(h => !vale(h, 'marca') && (h.idioma || 'es') === idioma)); return { ppm: m ? m.ppm : null, ses: m }; },
    /* Clave de comparación: dos sesiones solo compiten en un récord específico si tienen la misma */
    clave(h) {
      if (!h.v) return 'antigua|' + h.seccion + '|' + (h.modo || '');
      return [h.seccion, h.tipo, h.durConf, h.contenido, h.borrado, h.fallo, h.idioma, h.distribucion, h.v].join('|');
    },
    etiqueta(h) { return h.v ? '' : 'Registro antiguo: faltan datos de reglas (retroceso, modo de fallo…), no se compara con los nuevos.'; },
    /* Datos de comparabilidad que se guardan con cada sesión (B05) */
    ficha(meta, res) {
      const c = res.cfg || {}, S = MECA.alm.ajustes(), ses = MECA.alm.sesiones();
      const contenido = meta.seccion === 'examen' ? 'textos' : meta.textoId ? 'texto' : RAPIDOS[meta.modo] || meta.modo || meta.seccion;
      return {
        v: VERSION, tipo: c.modo || 'texto', durConf: c.modo === 'tiempo' ? c.duracion : null, sReal: res.sReal != null ? res.sReal : res.s,
        idioma: meta.idioma || 'es', distribucion: 'es-ISO', ayudas: { teclado: !!S.kb, manos: S.manos !== 'no' && !!S.manosKb, ciego: !!c.ciego },
        borrado: c.retroceso === false ? 'no' : 'si', fallo: c.fallo || S.modoFallo, contenido,
        rep: meta.textoId ? ses.filter(h => h.textoId === meta.textoId).length + 1 : 1,
        cpm: res.cpm != null ? Math.round(res.cpm) : null, corregidos: res.corregidos, pendientes: res.pendientes, correcciones: res.correcciones
      };
    },
    /* Explicación corta para la interfaz */
    explicacion: 'Mejor marca: pruebas de 1 minuto real o más con al menos un 90 % de precisión. Las prácticas más cortas tienen su propia marca y no la suben.'
  };
})();
