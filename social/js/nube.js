/* Mi mecanografía · apartado social · conexión con la nube (Supabase)
   Cliente mínimo hecho a mano (sin librerías): inicio de sesión anónimo, correo con
   código de 6 cifras, llamadas a funciones del servidor (rpc) y a Edge Functions.

   Reglas:
   · Solo se carga si social/config.js tiene activado:true (ver social/LEEME.md).
   · Si la nube falla, está pausada o no hay red, NO se rompe nada: se marca «sin nube»
     durante 5 minutos (para no reintentar a cada tecla) y se enseña un aviso amable.
   · Cada perfil local puede vincularse a una cuenta distinta (o a ninguna). Todo lo de
     la cuenta se guarda en la clave local meca2.p.<perfil>.social. */
(function () {
  const C = window.MECA_SOCIAL, U = MECA.util;
  const ESPERA_CAIDA = 5 * 60 * 1000;
  let caidoHasta = 0, refrescando = null;

  class ErrorNube extends Error {
    constructor(codigo, estado) { super(codigo); this.codigo = codigo; this.estado = estado || 0; }
    get sinNube() { return ['sin_nube', 'sin_red'].includes(this.codigo); }
  }

  const S = MECA.social = {
    cfg: C, ErrorNube, estado: 'ok', oyentes: [],

    /* ---------- datos locales de la cuenta (por perfil) ---------- */
    datos(id) { return Object.assign({ sesion: null, alias: '', consentimiento: null, comparte: {}, retos: [], amigos: null }, MECA.alm.get('social', {}, id)); },
    guardar(d, id) { MECA.alm.set('social', d, id); },
    cambiar(f) { const d = S.datos(); f(d); S.guardar(d); return d; },
    sesion: () => S.datos().sesion,
    usuario: () => S.sesion()?.user || null,
    conCorreo: () => !!(S.usuario() && !S.usuario().is_anonymous && S.usuario().email),
    consentido: () => !!S.datos().consentimiento,
    disponible: () => navigator.onLine !== false && Date.now() > caidoHasta,

    /* Cambios de estado (para repintar avisos) */
    alCambiar(f) { S.oyentes.push(f); },
    marcar(estado) {
      if (estado !== 'ok') caidoHasta = Date.now() + ESPERA_CAIDA;
      if (S.estado !== estado) { S.estado = estado; S.oyentes.forEach(f => { try { f(estado); } catch (e) { console.error(e); } }); }
    },
    reintentarYa() { caidoHasta = 0; },

    /* ---------- peticiones ---------- */
    async pedir(ruta, { metodo = 'POST', cuerpo, conSesion = true, reintentar = true } = {}) {
      if (!S.disponible()) throw new ErrorNube(navigator.onLine === false ? 'sin_red' : 'sin_nube');
      const h = { apikey: C.clave, 'Content-Type': 'application/json' };
      if (conSesion) {
        let ses = S.sesion();
        if (ses && ses.expires_at && ses.expires_at * 1000 < Date.now() + 60000) ses = await S.refrescar();
        if (ses) h.Authorization = 'Bearer ' + ses.access_token;
      }
      const ctrl = new AbortController(), tm = setTimeout(() => ctrl.abort(), 12000);
      let r;
      try {
        r = await fetch(C.url.replace(/\/+$/, '') + ruta, { method: metodo, headers: h, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo), signal: ctrl.signal });
      } catch (e) {
        const cod = navigator.onLine === false ? 'sin_red' : 'sin_nube';
        S.marcar(cod); throw new ErrorNube(cod);
      } finally { clearTimeout(tm); }
      let j = null; const txt = await r.text();
      try { j = txt ? JSON.parse(txt) : null; } catch (e) { j = null; }
      if (r.status === 401 && conSesion && reintentar && S.sesion()) {
        const n = await S.refrescar(true);
        if (n) return S.pedir(ruta, { metodo, cuerpo, conSesion, reintentar: false });
      }
      /* 5xx, 540 (proyecto pausado) o respuesta que no es JSON = la nube no está */
      if (r.status >= 500 || (!r.ok && j === null && r.status !== 204)) { S.marcar('sin_nube'); throw new ErrorNube('sin_nube', r.status); }
      if (!r.ok) throw new ErrorNube(codigoDe(j, r.status), r.status);
      S.marcar('ok');
      return j;
    },
    rpc: (nombre, args) => S.pedir('/rest/v1/rpc/' + nombre, { cuerpo: args || {} }),
    funcion: (nombre, cuerpo) => S.pedir('/functions/v1/' + nombre, { cuerpo: cuerpo || {} }),

    /* ---------- sesión ---------- */
    guardarSesion(s) {
      if (s && s.access_token) {
        const ses = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
          user: s.user ? { id: s.user.id, email: s.user.email || '', is_anonymous: !!s.user.is_anonymous } : (S.usuario() || null) };
        S.cambiar(d => { d.sesion = ses; });
        return ses;
      }
      S.cambiar(d => { d.sesion = null; });
      return null;
    },
    async refrescar(forzar) {
      const ses = S.sesion(); if (!ses || !ses.refresh_token) return null;
      if (refrescando) return refrescando;
      refrescando = (async () => {
        try {
          const r = await S.pedir('/auth/v1/token?grant_type=refresh_token', { cuerpo: { refresh_token: ses.refresh_token }, conSesion: false });
          return S.guardarSesion(r);
        } catch (e) {
          if (!e.sinNube) S.guardarSesion(null);   /* sesión ya no válida: se pedirá otra */
          return forzar ? null : S.sesion();
        } finally { refrescando = null; }
      })();
      return refrescando;
    },
    /* Usuario anónimo (retos): solo tras aceptar el aviso y la edad */
    async asegurarSesion() {
      if (S.sesion()) return S.sesion();
      if (!S.consentido()) throw new ErrorNube('sin_consentimiento');
      const r = await S.pedir('/auth/v1/signup', { cuerpo: { data: {} }, conSesion: false });
      return S.guardarSesion(r);
    },
    /* Correo con código de 6 cifras.
       Si ya hay una cuenta anónima, se le vincula el correo (no se pierde nada).
       Si no, o si ese correo ya tenía cuenta, se entra en esa cuenta. Devuelve el tipo de verificación. */
    async pedirCodigo(correo) {
      correo = String(correo || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) throw new ErrorNube('correo_no_valido');
      const u = S.usuario();
      if (u && u.is_anonymous) {
        try { await S.pedir('/auth/v1/user', { metodo: 'PUT', cuerpo: { email: correo } }); return 'email_change'; }
        catch (e) { if (e.sinNube || !['email_exists', 'user_already_exists', 'email_address_already_exists'].includes(e.codigo)) throw e; }
      }
      await S.pedir('/auth/v1/otp', { cuerpo: { email: correo, create_user: true }, conSesion: false });
      return 'email';
    },
    async verificarCodigo(correo, codigo, tipo) {
      correo = String(correo || '').trim().toLowerCase();
      const r = await S.pedir('/auth/v1/verify', { cuerpo: { type: tipo || 'email', email: correo, token: String(codigo || '').replace(/\D/g, '') }, conSesion: tipo === 'email_change' });
      if (r && r.access_token) return S.guardarSesion(r);
      /* Al vincular, algunas versiones no devuelven sesión: se refresca para tener el correo en el token */
      const ses = await S.refrescar(true);
      if (ses && ses.user) S.cambiar(d => { d.sesion.user.email = correo; d.sesion.user.is_anonymous = false; });
      return S.sesion();
    },
    async salir() {
      try { if (S.sesion()) await S.pedir('/auth/v1/logout', { cuerpo: {} }); } catch (e) { }
      S.cambiar(d => { d.sesion = null; d.amigos = null; });
    },

    /* ---------- textos para la persona ---------- */
    mensaje(e) {
      const c = e && (e.codigo || e.message) || 'error';
      return MENSAJES[c] || MENSAJES.error;
    },
    /* Aviso amable de Octavio cuando la nube no responde */
    htmlAviso(texto) {
      return `<div class="so-aviso" role="status">${MECA.pulpo({ animo: 'dormido', clase: 'so-aviso-pulpo' })}<p>${U.esc(texto || MENSAJES.sin_nube)}</p></div>`;
    }
  };

  function codigoDe(j, estado) {
    if (!j) return estado === 429 ? 'limite' : 'error';
    /* PostgREST: {code, message}; Auth: {error_code, msg} o {error, error_description} */
    const m = j.message || j.error_code || j.code || j.error || j.msg;
    if (estado === 429 || /rate limit|over_.*rate/i.test(String(m))) return 'limite';
    if (j.error_code === 'otp_expired' || /expired|invalid.*(otp|token)/i.test(j.msg || j.message || '')) return 'codigo_no_valido';
    if (j.error_code === 'anonymous_provider_disabled') return 'anonimos_apagados';
    return typeof m === 'string' ? m : 'error';
  }

  const MENSAJES = {
    sin_nube: 'Ahora mismo no llego a la nube. Tus resultados se guardan aquí y los subo luego.',
    sin_red: 'No hay conexión a internet. Tus resultados se guardan aquí y los subo cuando vuelva.',
    sin_consentimiento: 'Antes de usar la nube tienes que leer y aceptar el aviso.',
    sin_sesion: 'Tu sesión ha caducado. Vuelve a entrar.',
    limite: 'Has hecho muchas cosas seguidas. Espera un rato y vuelve a probar.',
    alias_no_valido: 'Ese alias no vale: usa de 2 a 20 letras o números, sin palabras feas.',
    edad: 'Lo social es solo a partir de 14 años.',
    texto_largo: 'El texto del reto debe tener entre 20 y 600 caracteres.',
    texto_no_valido: 'El texto tiene alguna palabra que no se permite.',
    datos_no_validos: 'Esos datos no son válidos.',
    reto_no_existe: 'Ese reto no existe, ya ha caducado o se ha retirado.',
    necesita_correo: 'Para esto hace falta vincular un correo (Perfil › Social).',
    sin_perfil: 'Primero activa amigos en Perfil › Social.',
    limite_amigos: 'Has llegado al máximo de 100 amigos.',
    no_compite: 'Activa «Participar en competiciones» en Perfil › Social.',
    no_amigo: 'Esa persona ya no está en tus amigos.',
    amigo_no_compite: 'Tu amigo no participa en competiciones.',
    limite_duelos: 'Ya tienes muchos duelos abiertos. Espera a que terminen.',
    duelo_no_disponible: 'Ese duelo ya no se puede jugar.',
    correo_no_valido: 'Ese correo no parece válido.',
    codigo_no_valido: 'El código no es correcto o ha caducado. Pide otro.',
    anonimos_apagados: 'La nube no está preparada todavía (falta activar los usuarios anónimos).',
    cuenta_suspendida: 'Tu cuenta está en pausa por un aviso. Lo de este navegador sigue funcionando. Si crees que es un error, escribe al correo de contacto de la web.',
    nombre_no_valido: 'Ese nombre no vale: de 2 a 30 caracteres y sin palabras feas.',
    grupo_no_existe: 'Ese grupo no existe. Revisa el código.', grupo_lleno: 'El grupo ya tiene 40 personas.', limite_grupos: 'Ya estás en 10 grupos, el máximo.',
    no_en_grupo: 'No estás en ese grupo.', no_admin: 'Solo quien administra el grupo puede hacer eso.', logro_no_existe: 'Ese logro ya no está.',
    carrera_no_existe: 'Esa carrera no existe o ya ha terminado.', carrera_llena: 'La carrera ya tiene 5 jugadores.', carrera_empezada: 'La carrera ya ha empezado.',
    faltan_jugadores: 'Hacen falta al menos 2 personas para salir.',
    error: 'Algo no ha ido bien. Prueba otra vez dentro de un rato.'
  };

  window.addEventListener('online', () => { caidoHasta = 0; S.marcar('ok'); });
  window.addEventListener('offline', () => S.marcar('sin_red'));
})();
