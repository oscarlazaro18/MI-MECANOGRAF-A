/* Mi mecanografía · apartado social · enganches con la web
   Este es el ÚNICO punto de contacto entre lo social y el resto de la web, y no modifica
   ningún archivo existente: cuando la web arranca, añade (en memoria) estas piezas:
     · una pestaña «Amigos» (o «Retos») en el menú, antes de «Perfil y ajustes»;
     · el botón «🏁 Retar a alguien» en la pantalla de resultados de Práctica, Examen, Fallos,
       Historias, Intermedio y Avanzado;
     · un acceso a «Social» al final de Perfil y ajustes;
     · una línea de novedades de amigos en Inicio (se puede apagar en social/config.js);
     · el panel «Partidas de la semana» en la sala de Minijuegos (si compites);
     · subir la cola pendiente y el resumen cada 10 minutos;
     · borrar las claves sociales locales al borrar un perfil;
     · llevar al reto/duelo del enlace después de crear el perfil.
   Si algo de la web cambia y un enganche deja de encajar, ese enganche simplemente no
   hace nada (todo va en try/catch) y la web sigue funcionando. */
(function () {
  const S = MECA.social, U = MECA.util, C = S.cfg;
  const RUTAS = ['retos', 'reto', 'amigos', 'liga', 'duelos', 'semana', 'social', 'privacidad', 'normas', 'muro', 'grupos', 'carrera'];
  const CON_RETO = ['practica', 'examen', 'fallos', 'historias', 'intermedio', 'avanzado'];
  const ruta = () => (location.hash.replace(/^#\/?/, '') || 'inicio').split('/')[0];
  const seguro = (nombre, f) => { try { f(); } catch (e) { console.warn('Social: enganche «' + nombre + '» no aplicado:', e); } };

  /* MECA.arrancar lo define js/app.js, que se carga DESPUÉS de lo social: se intercepta la
     asignación para ejecutar los enganches justo antes de que arranque la web. */
  let arrancarOriginal = null;
  Object.defineProperty(MECA, 'arrancar', {
    configurable: true, enumerable: true,
    get() { return arrancarOriginal && function () { instalar(); return arrancarOriginal.apply(this, arguments); }; },
    set(f) { arrancarOriginal = f; }
  });

  function instalar() {
    seguro('menú', menu);
    seguro('resultados', resultados);
    seguro('perfil', perfil);
    seguro('inicio', inicio);
    seguro('minijuegos', minijuegos);
    seguro('borrar perfil', borrarPerfil);
    window.addEventListener('hashchange', alNavegar);
    setTimeout(alNavegar, 0);
    setTimeout(sincronizar, 3000);
    setInterval(sincronizar, 10 * 60 * 1000);
  }

  function sincronizar() {
    if (!MECA.alm.activo() || document.hidden) return;
    S.cola.procesar().catch(() => { });
    if (S.resumen) S.resumen.subir().catch(() => { });
  }

  function menu() {
    const perfilLi = U.$('#navLinks a[data-r="perfil"]')?.parentElement;
    if (!perfilLi || U.$('#navLinks [data-r="so"]')) return;
    const li = document.createElement('li');
    li.innerHTML = `<a href="#/${C.amigos ? 'amigos' : 'retos'}" data-r="so">${C.amigos ? 'Amigos' : 'Retos'}</a>`;
    perfilLi.before(li);
  }

  function alNavegar() {
    const r = ruta();
    const a = U.$('#navLinks [data-r="so"]'); if (a) a.classList.toggle('on', RUTAS.includes(r));
    /* Enlace de reto o duelo abierto sin perfil: tras crear el perfil (y la prueba de nivel), ir allí */
    let destino = null; try { destino = sessionStorage.getItem('meca2.social.destino'); } catch (e) { }
    if (destino && MECA.alm.activo() && ['inicio', 'hola'].includes(r) && !(MECA.alta && MECA.alta.pendiente())) {
      try { sessionStorage.removeItem('meca2.social.destino'); } catch (e) { }
      location.replace(destino);
    }
  }

  /* Botón «Retar a alguien» al terminar un texto */
  function resultados() {
    if (!C.retos || !S.retos || !MECA.vistaUtil) return;
    const orig = MECA.vistaUtil.mostrarResultado;
    MECA.vistaUtil.mostrarResultado = function (esc, res, extra) {
      const out = orig.apply(this, arguments);
      seguro('botón retar', () => {
        if (!CON_RETO.includes(ruta()) || !esc || !esc.motor || !res || res.ks < 10) return;
        const T = esc.motor.estado(); if (!T || !T.text) return;
        /* El texto escrito (si era un texto largo, hasta donde llegó, cortado en una palabra) */
        let t = T.text.slice(0, Math.min(600, Math.max(res.chars, 120)));
        if (t.length < T.text.length) t = t.slice(0, t.lastIndexOf(' ') > 20 ? t.lastIndexOf(' ') : t.length);
        if (t.length < 20) return;
        const acts = esc.res.querySelector('.acts'); if (!acts) return;
        const b = document.createElement('button'); b.className = 'btn alt'; b.type = 'button'; b.textContent = '🏁 Retar a alguien';
        b.onclick = () => S.retos.dialogoCrear({ texto: t, marca: Object.assign({}, res, { completo: res.completo && t.length === T.text.length }) });
        acts.appendChild(b);
      });
      return out;
    };
  }

  /* Acceso a «Social» en Perfil y ajustes */
  function perfil() {
    const v = MECA.vistas.perfil; if (!v) return;
    const orig = v.render;
    v.render = function (main, params) {
      const out = orig.apply(this, arguments);
      seguro('perfil social', () => {
        if (params && params.length) return;   /* solo en la portada del perfil */
        const wrap = main.querySelector('.wrap'); if (!wrap) return;
        const d = S.datos();
        const p = document.createElement('div'); p.className = 'panel so-acceso';
        p.innerHTML = `<h3>🌐 Social <small>opcional</small></h3><p class="mute">${d.amigosActivos ? `Amigos activado con el alias <b>${U.esc(d.alias)}</b>.` : 'Retos con enlace, amigos y liga semanal. Sin cuenta, todo sigue como siempre.'}</p>
          <div class="acts"><a class="btn alt" href="#/social">Ajustes de social</a><a class="btn alt" href="#/privacidad">Privacidad</a></div>`;
        wrap.appendChild(p);
      });
      return out;
    };
  }

  /* Una línea de novedades en Inicio (de la copia local; se refresca en segundo plano) */
  let ultimaNovedad = 0;
  function inicio() {
    const v = MECA.vistas.inicio; if (!v || !C.avisoNovedades || !S.amigos) return;
    const orig = v.render;
    v.render = function (main) {
      const out = orig.apply(this, arguments);
      seguro('novedad', () => {
        if (!S.amigos.activos()) return;
        const pintar = () => {
          const d = S.datos(), txt = [];
          if (d.duelosTeToca) txt.push(`<a href="#/duelos">⚔️ Tienes ${d.duelosTeToca} ${d.duelosTeToca === 1 ? 'duelo' : 'duelos'} esperando</a>`);
          const n = d.amigos && S.amigos.novedad(d.amigos.lista); if (n) txt.push(`<a href="#/amigos">🐙 ${U.esc(n)}</a>`);
          let el = main.querySelector('.so-linea');
          if (!txt.length) { if (el) el.remove(); return; }
          if (!el) { el = document.createElement('p'); el.className = 'so-linea'; const ancla = main.querySelector('.saludo') || main.querySelector('.wrap > *'); if (!ancla) return; ancla.after(el); }
          el.innerHTML = txt.join(' · ');
        };
        pintar();
        if (Date.now() - ultimaNovedad > 10 * 60 * 1000 && S.disponible()) {
          ultimaNovedad = Date.now();
          (async () => {
            try { await S.amigos.lista(); } catch (e) { }
            if (S.competir && S.competir.activo()) try { const L = await S.competir.duelos(); S.cambiar(d => { d.duelosTeToca = L.filter(x => x.puedo_jugar || x.puedo_responder).length; }); } catch (e) { }
            if (main.isConnected && ruta() === 'inicio') pintar();
          })();
        }
      });
      return out;
    };
  }

  /* Partidas de la semana en la sala de minijuegos */
  function minijuegos() {
    const v = MECA.vistas.juegos; if (!v || !S.competir) return;
    const orig = v.render;
    v.render = function (main, params) {
      const out = orig.apply(this, arguments);
      seguro('partidas de la semana', () => {
        if ((params && params.length) || !S.competir.activo()) return;
        const J = MECA.juegos, wrap = main.querySelector('.wrap'); if (!wrap || !J || !J.info) return;
        const ids = S.competir.JUEGOS.filter(id => J[id] && J.info[id]);
        const p = document.createElement('div'); p.className = 'panel so-semana-juegos';
        p.innerHTML = `<h3>🏆 Partidas de la semana <small>cuentan para el marcador de amigos</small></h3>
          <p class="mute">Misma partida para todos (todas las letras, velocidad normal). Cambia cada lunes.</p>
          <div class="chips">${ids.map(id => `<a class="chip" href="#/semana/${id}">${J.info[id].icono} ${U.esc(J.info[id].nombre)}</a>`).join('')}</div>`;
        wrap.appendChild(p);
      });
      return out;
    };
  }

  /* Al borrar un perfil local, borrar también sus claves sociales locales (no toca la nube) */
  function borrarPerfil() {
    const A = MECA.alm, orig = A.borrar;
    A.borrar = function (id) {
      try { localStorage.removeItem(A.clave('social', id)); localStorage.removeItem(A.clave('social.cola', id)); } catch (e) { }
      return orig.apply(this, arguments);
    };
  }
})();
