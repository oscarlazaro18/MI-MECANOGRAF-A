/* Mi mecanografía · apartado social · FASE 2: amigos (lógica)
   Activar amigos (correo con código + alias + edad), código de amigo, solicitudes,
   lista de amigos (con copia local para verla sin conexión), bloquear y borrar la cuenta. */
(function () {
  const S = MECA.social, U = MECA.util;

  const CASILLAS = [
    ['nivel', 'Nivel y experiencia del pulpo'],
    ['racha', 'Racha de días y mejor racha'],
    ['velocidad', 'Velocidad: media de 7 días y mejor marca'],
    ['precision', 'Precisión media de 7 días'],
    ['objetivos', 'Objetivos cumplidos y minutos de la semana'],
    ['actividad', 'Si has practicado hoy o esta semana'],
    ['logros', 'Mis logros en el muro de amigos y grupos']
  ];

  const F = S.amigos = {
    CASILLAS,
    activos: () => S.conCorreo() && !!S.datos().amigosActivos,
    async activar(alias, comparte) {
      const p = await S.rpc('activar_amigos', { p_alias: alias, p_pulpo: S.ui.miPulpoJson(), p_edad_ok: true, p_comparte: comparte || {} });
      S.cambiar(d => { d.amigosActivos = true; d.alias = p.alias; d.comparte = p.comparte; d.codigoAmigo = p.codigo_amigo; d.compite = !!p.compite; });
      S.resumen.subir(true);
      return p;
    },
    async perfil() {
      const p = await S.rpc('mi_perfil');
      if (p) S.cambiar(d => { d.alias = p.alias; d.comparte = p.comparte || {}; d.codigoAmigo = p.codigo_amigo; d.compite = !!p.compite; d.marcadorGeneral = !!p.marcador_general; d.amigosActivos = !!p.codigo_amigo; });
      return p;
    },
    async guardarComparte(c) { const p = await S.rpc('guardar_comparte', { p_comparte: c }); S.cambiar(d => { d.comparte = p.comparte; }); return p; },
    async actualizarPulpo() { const d = S.datos(); if (!d.alias) return; return S.rpc('guardar_alias', { p_alias: d.alias, p_pulpo: S.ui.miPulpoJson(), p_edad_ok: true }); },
    async nuevoCodigo() { const p = await S.rpc('nuevo_codigo_amigo'); S.cambiar(d => { d.codigoAmigo = p.codigo_amigo; }); return p.codigo_amigo; },
    solicitar: codigo => S.rpc('solicitar_amistad', { p_codigo: String(codigo || '').toUpperCase().replace(/\s+/g, '') }),
    solicitudes: () => S.rpc('solicitudes'),
    responder: (id, si) => S.rpc('responder_solicitud', { p_id: id, p_aceptar: !!si }),
    eliminar: id => S.rpc('eliminar_amigo', { p_id: id }),
    bloquear: id => S.rpc('bloquear', { p_id: id }),
    desbloquear: id => S.rpc('desbloquear', { p_id: id }),
    bloqueos: () => S.rpc('mis_bloqueos'),
    /* Lista de amigos; si la nube no está, la última guardada en local con su fecha */
    async lista() {
      try {
        const l = await S.rpc('mis_amigos');
        S.cambiar(d => { d.amigos = { lista: l, t: Date.now() }; });
        return { lista: l, t: Date.now(), local: false };
      } catch (e) {
        const c = S.datos().amigos;
        if (e.sinNube && c) return Object.assign({ local: true, error: e }, c);
        throw e;
      }
    },
    async descargar() {
      const j = await S.rpc('mis_datos');
      const blob = new Blob([JSON.stringify(j, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `mi-mecanografia-nube-${U.hoy()}.json`;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    /* Borra todo en la nube (Edge Function borrar-cuenta). Los datos locales se quedan. */
    async borrarCuenta() {
      try { await S.funcion('borrar-cuenta'); }
      catch (e) { if (e.sinNube) throw e; await S.rpc('borrar_mis_datos'); }   /* si la función no está publicada, al menos las filas */
      S.cambiar(d => { d.sesion = null; d.amigos = null; d.amigosActivos = false; d.codigoAmigo = null; d.compite = false; d.retos = []; d.consentimiento = null; });
      MECA.alm.set('social.cola', []);
    },

    /* Una novedad de amigos para Inicio (una sola línea, sin comparar a la baja) */
    novedad(lista) {
      const l = (lista || []).filter(a => a.racha >= 3 || a.actividad === 'hoy');
      if (!l.length) return null;
      const a = l.sort((x, y) => (y.racha || 0) - (x.racha || 0))[0];
      return a.racha >= 3 ? `${a.alias} lleva ${a.racha} días de racha. ¿Os animáis los dos?` : `${a.alias} ha practicado hoy. ¡Te toca!`;
    },
    tarjeta(a) {
      const dato = (v, t) => v === undefined || v === null ? '' : `<div><b>${v}</b><span>${t}</span></div>`;
      const act = { hoy: 'Ha practicado hoy', semana: 'Ha practicado esta semana', mas: 'Hace tiempo que no practica' }[a.actividad] || '';
      return `<article class="so-amigo">${S.ui.pulpoDe(a.pulpo, { clase: 'so-amigo-pulpo', titulo: 'Pulpo de ' + a.alias })}
        <div class="so-amigo-txt"><h3>${U.esc(a.alias)}</h3>${act ? `<p class="mute">${act}</p>` : ''}
        <div class="so-datos">${dato(a.nivel, 'nivel')}${dato(a.racha !== undefined ? a.racha + (a.racha === 1 ? ' día' : ' días') : undefined, 'racha')}
          ${dato(a.ppm_7d !== undefined ? a.ppm_7d + ' ppm' : undefined, 'media 7 días')}${dato(a.ppm_mejor !== undefined ? a.ppm_mejor + ' ppm' : undefined, 'mejor marca')}
          ${dato(a.prec_7d !== undefined ? U.num(a.prec_7d) + ' %' : undefined, 'precisión')}${dato(a.obj_semana_ok, 'objetivos semanales')}
          ${dato(a.min_semana !== undefined ? a.min_semana + ' min' : undefined, 'esta semana')}</div></div>
        ${a.id ? `<details class="so-mas"><summary aria-label="Opciones de ${U.esc(a.alias)}">⋯</summary><div>
          ${S.cfg.competir && a.compite && S.datos().compite ? `<a class="btn peq" href="#/duelos/nuevo/${a.id}">⚔️ Retar a un duelo</a>` : ''}
          <button class="btn alt peq" data-quitar="${a.id}">Quitar de amigos</button><button class="btn alt peq" data-bloquear="${a.id}">Bloquear</button><button class="btn alt peq" data-avisar="amigo" data-ref="${a.id}">Avisar de algo raro</button></div></details>` : ''}
      </article>`;
    }
  };
})();
