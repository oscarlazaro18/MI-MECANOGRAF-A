/* Mi mecanografía · apartado social · FASE 3: competir (lógica)
   Billetes, envío a la Edge Function «validar-intento», liga, duelos, marcadores de
   minijuegos y medallas. Todo lo que compite se guarda también en local como siempre:
   si un intento no se valida, solo deja de contar para la competición. */
(function () {
  const S = MECA.social, U = MECA.util;

  /* Ajustes estándar de los minijuegos en las partidas que compiten (iguales para todos) */
  const LETRAS = 'abcdefghijklmnñopqrstuvwxyz';
  const EXTRA = {
    rocas: { variado: true, tildes: false }, burbujas: { n: 24 }, cangrejos: { n: 24 }, pesca: { letras: LETRAS + ' ', n: 12 }, memoria: { n: 14 },
    eco: { n: 10 }, ritmo: { n: 28 }, sprint: { segundos: 30 }, carriles: { n: 30 }, escalada: { nuevas: LETRAS, conocidas: '', plataformas: 8 }
  };
  const MOTIVOS = {
    texto_pegado: 'parece texto pegado', ritmo_imposible: 'el ritmo no parece humano', ritmo_de_programa: 'el ritmo es demasiado regular',
    cifras_no_coinciden: 'las cifras no cuadran', tiempo_no_cuadra: 'el tiempo no cuadra', muy_corto: 'es demasiado corto',
    puntos_imposibles: 'la puntuación no cuadra', registro_no_valido: 'faltan datos'
  };

  const K = S.competir = {
    JUEGOS: Object.keys(EXTRA),
    opcionesJuego: id => Object.assign({ letras: LETRAS, velocidad: 1, bpm: 56 }, EXTRA[id] || {}),
    motivo: m => MOTIVOS[m] || 'no se ha podido comprobar',
    activo: () => S.amigos && S.amigos.activos() && !!S.datos().compite,

    semana: () => S.rpc('semana_actual'),
    billete: (tipo, ref) => S.rpc('pedir_billete', { p_tipo: tipo, p_ref: ref || null }),
    /* Envía un intento de texto a validar. Si no hay red, queda en la cola (el billete vale 2 h). */
    async validarTexto(billete, registro, res) {
      const r = await S.cola.enviar('funcion', 'validar-intento', { billete, registro, declarado: { ppm: res.ppm, precision: res.prec } }, { despues: 'intento' });
      return r ? Object.assign({ subido: true }, r) : { subido: false };
    },
    async validarPartida(billete, registro, puntos) {
      const r = await S.cola.enviar('funcion', 'validar-intento', { billete, registro, puntos }, { despues: 'intento' });
      return r ? Object.assign({ subido: true }, r) : { subido: false };
    },

    liga: tipo => S.rpc('liga', { p_tipo: tipo || 'esfuerzo' }),
    medallas: marcar => S.rpc('mis_medallas', { p_marcar_vistas: !!marcar }),
    duelos: () => S.rpc('mis_duelos'),
    crearDuelo: (amistad, texto, textoId, modo, horas) => S.rpc('crear_duelo', { p_amistad: amistad, p_texto: texto, p_texto_id: textoId || null, p_modo: modo, p_segundos: modo === 'tiempo' ? 60 : null, p_horas: horas }),
    responderDuelo: (id, si) => S.rpc('responder_duelo', { p_id: id, p_aceptar: !!si }),
    marcadorJuego: (juego, ambito) => S.rpc('marcador_juego', { p_juego: juego, p_ambito: ambito || 'semana' }),

    /* Texto de la web al azar para un duelo (corto o medio) */
    textoAzar() {
      const todos = Object.values(MECA.datos.textos).flat().filter(t => { const n = U.limpiarTexto(t.texto).length; return n >= 120 && n <= 600; });
      const t = U.pick(todos.length ? todos : Object.values(MECA.datos.textos).flat());
      return t ? { id: t.id, texto: U.limpiarTexto(t.texto).slice(0, 600), titulo: t.titulo } : null;
    },
    /* Medallas nuevas → aviso de Octavio (una vez) */
    htmlMedallas(m) {
      if (!m || !m.nuevas || !m.nuevas.length) return '';
      const n = { esfuerzo: 'la liga del esfuerzo', velocidad: 'la liga de velocidad' };
      return `<div class="saludo so-medallas">${MECA.avatar ? MECA.avatar.miPulpo({ animo: 'animo', clase: 'bota' }) : MECA.pulpo({ animo: 'animo' })}<div>
        <h3>¡Tienes medallas nuevas!</h3><ul>${m.nuevas.map(x => x.liga === 'participacion' ? `<li>🐚 Participación en la semana ${U.esc(x.semana)}: ¡gracias por practicar!</li>`
          : `<li>${S.ui.puesto(x.puesto)} ${x.puesto}.º de ${x.grupo} en ${n[x.liga]} (${U.esc(x.semana)})</li>`).join('')}</ul></div></div>`;
    }
  };

  S.cola.alTerminar.intento = (it, r) => {
    if (r && r.validado) U.aviso('Tu intento pendiente ya cuenta para la competición. 🏆');
  };
})();
