/* Mi mecanografía · apartado social · FASE 1: pantallas de retos
   #/retos          Mis retos (creados y jugados), escribir un código y crear un reto con texto propio
   #/reto/<código>  Portada del reto, jugarlo con el motor normal y marcador */
(function () {
  const S = MECA.social, U = MECA.util, R = S.retos;
  const V = { escenario: (...a) => MECA.vistaUtil.escenario(...a) };   /* js/app.js se carga después */

  function filaMarcador(f, propio) {
    return `<tr class="${f.mio ? 'yo' : ''}${propio ? ' nuevo' : ''}"><td>${S.ui.puesto(f.puesto)}</td><td>${U.esc(f.alias)}${f.mio ? ' <span class="etq">tú</span>' : ''}</td><td><b>${U.num(f.ppm)}</b> ppm</td><td>${U.num(f.precision, f.precision % 1 ? 1 : 0)} %</td></tr>`;
  }
  function htmlMarcador(filas, pendiente) {
    if (!filas || !filas.length) return `<p class="mute">Todavía no hay nadie en el marcador${pendiente ? '' : '. ¡Sé la primera persona!'}.</p>`;
    return `<table class="so-tabla"><thead><tr><th>Puesto</th><th>Alias</th><th>Velocidad</th><th>Precisión</th></tr></thead><tbody>${filas.map(f => filaMarcador(f)).join('')}</tbody></table>
      <p class="mute peq-txt">Cuenta el mejor intento de cada persona con al menos un 90 % de precisión.</p>`;
  }
  const quedaTiempo = c => { const h = Math.round((new Date(c) - Date.now()) / 36e5); return h <= 0 ? 'caducado' : h < 48 ? `quedan ${h} h` : `quedan ${Math.round(h / 24)} días`; };

  /* ---------- #/retos ---------- */
  MECA.vistas.retos = {
    titulo: 'Retos',
    render(main) {
      const L = R.locales();
      const creados = L.filter(r => r.mio), jugados = L.filter(r => !r.mio);
      const item = r => `<li><a href="#/reto/${r.codigo}"><b class="so-codigo">${r.codigo}</b> ${r.mio ? 'Tu reto' : 'de ' + U.esc(r.alias_creador || '?')}</a>
        <span class="mute">${r.mejor ? `tu mejor: ${r.mejor.ppm} ppm · ` : ''}${r.caduca ? quedaTiempo(r.caduca) : ''}</span>
        ${r.mio ? `<button class="btn alt peq" data-copiar="${r.codigo}">Copiar enlace</button>` : ''}</li>`;
      S.ui.marco(main, 'retos', '🏁 Retos', 'Reta a quien quieras con un enlace. No hace falta cuenta: solo un alias.', `
        <div class="so-rejilla">
          <div class="panel"><h3>¿Te han pasado un código?</h3>
            <form class="so-fila" id="rCod"><input name="c" maxlength="7" placeholder="K7PQ2M" aria-label="Código del reto" autocomplete="off" class="so-codigo-inp"><button class="btn">Ir al reto</button></form>
            <p class="so-error" hidden></p></div>
          <div class="panel"><h3>Crear un reto</h3>
            <p class="mute">Termina un texto en Práctica o Examen y pulsa <b>«Retar a alguien»</b>. O escribe aquí tu propio texto:</p>
            <form id="rNuevo"><textarea name="t" rows="3" maxlength="600" placeholder="Escribe o pega un texto de 20 a 600 caracteres"></textarea>
            <div class="acts"><button class="btn alt">Retar con este texto</button></div></form></div>
        </div>
        <div class="panel"><h3>Mis retos</h3>
          ${L.length ? `${creados.length ? `<h4>Creados por ti</h4><ul class="so-lista">${creados.map(item).join('')}</ul>` : ''}
          ${jugados.length ? `<h4>Jugados</h4><ul class="so-lista">${jugados.map(item).join('')}</ul>` : ''}`
          : '<p class="mute">Aún no has creado ni jugado ningún reto.</p>'}
          ${S.cola.pendientes() ? `<p class="mute">⏳ ${S.cola.pendientes()} resultado(s) esperando a subir a la nube.</p>` : ''}
        </div>`);
      U.$('#rCod', main).onsubmit = e => {
        e.preventDefault(); const c = R.normalizar(e.target.c.value);
        if (R.valido(c)) location.hash = '#/reto/' + c;
        else { const er = main.querySelector('#rCod + .so-error'); er.hidden = false; er.textContent = 'El código tiene 6 letras y números, por ejemplo K7PQ2M.'; }
      };
      U.$('#rNuevo', main).onsubmit = e => {
        e.preventDefault(); const t = U.limpiarTexto(e.target.t.value);
        if (t.length < 20) { U.aviso('El texto necesita al menos 20 caracteres.'); return; }
        if (!S.filtro.limpio(t)) { U.aviso(S.mensaje({ codigo: 'texto_no_valido' })); return; }
        R.dialogoCrear({ texto: t });
      };
      main.querySelectorAll('[data-copiar]').forEach(b => b.onclick = () => S.ui.copiar(R.enlace(b.dataset.copiar)));
    }
  };

  /* ---------- #/reto/<código> ---------- */
  MECA.vistas.reto = {
    titulo: 'Reto',
    render(main, params) {
      const codigo = R.normalizar(params[0]);
      try { sessionStorage.removeItem('meca2.social.destino'); } catch (e) { }
      if (!R.valido(codigo)) { location.replace('#/retos'); return; }
      let vivo = true, esc = null;
      main.innerHTML = `<section class="band so"><div class="wrap">${S.ui.pestanas('retos')}<div class="so-estado"></div><div class="so-reto"><p class="cargando">Buscando el reto ${codigo}…</p></div></div></section>`;
      S.ui.vigilarEstado(main.querySelector('.so-estado'));
      const zona = main.querySelector('.so-reto');

      async function cargar() {
        if (!S.consentido()) {
          zona.innerHTML = `<div class="saludo">${MECA.pulpo({ animo: 'animo', clase: 'bota' })}<div><h1>¡Te han retado!</h1>
            <p>Alguien te reta a escribir un texto lo más rápido posible. Código <b class="so-codigo">${codigo}</b>.</p>
            <div class="acts"><button class="btn grande" data-entrar>Ver el reto</button><a class="btn alt" href="#/inicio">Ahora no</a></div></div></div>`;
          zona.querySelector('[data-entrar]').onclick = async () => { if (await S.ui.consentir()) cargar(); };
          return;
        }
        let reto, desdeLocal = false;
        try { reto = await R.ver(codigo); }
        catch (e) {
          if (!vivo) return;
          const loc = R.local(codigo);
          if (e.sinNube && loc && loc.texto) { reto = Object.assign({ codigo }, loc); desdeLocal = true; }
          else {
            zona.innerHTML = `${S.ui.error(e)}<div class="acts"><a class="btn" href="#/retos">Ir a Mis retos</a>${e.sinNube ? '<button class="btn alt" data-otra>Reintentar</button>' : ''}</div>`;
            const b = zona.querySelector('[data-otra]'); if (b) b.onclick = () => { S.reintentarYa(); cargar(); };
            return;
          }
        }
        if (!vivo) return;
        portada(reto, desdeLocal);
      }

      async function pintarMarcador(el, reto, resaltar) {
        el.innerHTML = '<p class="mute">Cargando marcador…</p>';
        try { const m = await R.marcador(reto.codigo); if (vivo) el.innerHTML = htmlMarcador(m, false); }
        catch (e) { if (vivo) el.innerHTML = e.sinNube ? '<p class="mute">El marcador se verá cuando vuelva la conexión.</p>' : S.ui.error(e); }
      }

      function portada(reto, desdeLocal) {
        const marca = reto.marca_creador;
        const modo = reto.modo === 'tiempo' ? `${reto.segundos || 60} segundos` : 'texto completo';
        zona.innerHTML = `<div class="vista-hd"><div><h1>🏁 Reto ${U.esc(reto.codigo)}</h1>
            <p class="mute">${reto.mio ? 'Tu reto' : `Te reta <b>${U.esc(reto.alias_creador || 'alguien')}</b>`} · ${modo}${reto.caduca ? ' · ' + quedaTiempo(reto.caduca) : ''}${reto.jugadores ? ` · ${reto.jugadores} ${reto.jugadores === 1 ? 'persona' : 'personas'}` : ''}</p>
            ${marca && !reto.mio ? `<p>Marca a batir: <b>${U.num(marca.ppm)} ppm</b> con un ${U.num(marca.precision)} % de precisión.</p>` : ''}
            ${desdeLocal ? '<p class="mute">Sin conexión: puedes jugarlo y tu resultado se subirá después.</p>' : ''}</div></div>
          <blockquote class="so-cita">${U.esc(reto.texto)}</blockquote>
          <div class="acts"><button class="btn grande" data-jugar>Jugar</button>
            <button class="btn alt" data-copiar>Copiar enlace</button><button class="btn alt" data-compartir>Compartir</button></div>
          <div class="panel"><h3>Marcador</h3><div class="so-marcador"></div></div>
          <p class="peq-txt">${reto.mio ? '<button class="enlace" data-borrar>Borrar este reto</button>' : '<button class="enlace" data-denunciar>Avisar de algo raro en este reto</button>'}</p>`;
        if (!desdeLocal) pintarMarcador(zona.querySelector('.so-marcador'), reto);
        else zona.querySelector('.so-marcador').innerHTML = '<p class="mute">El marcador se verá cuando vuelva la conexión.</p>';
        zona.querySelector('[data-jugar]').onclick = () => jugar(reto);
        zona.querySelector('[data-copiar]').onclick = () => S.ui.copiar(R.enlace(reto.codigo));
        zona.querySelector('[data-compartir]').onclick = () => S.ui.compartir({ title: 'Mi mecanografía', text: '¿Me ganas escribiendo este texto?', url: R.enlace(reto.codigo) });
        const bd = zona.querySelector('[data-denunciar]');
        if (bd) U.confirmarDoble(bd, async () => { try { await R.denunciar(reto.codigo, 'aviso desde la web'); U.aviso('Gracias. Lo revisaremos.'); } catch (e) { U.aviso(S.mensaje(e)); } }, '¿Seguro? Pulsa otra vez para avisar');
        const bb = zona.querySelector('[data-borrar]');
        if (bb) U.confirmarDoble(bb, async () => { try { await R.borrar(reto.codigo); location.hash = '#/retos'; } catch (e) { U.aviso(S.mensaje(e)); } });
      }

      function jugar(reto) {
        zona.innerHTML = `<p><button class="enlace" data-volver>← Volver al reto</button></p><h2 class="titulo-texto">Reto ${U.esc(reto.codigo)}${reto.alias_creador && !reto.mio ? ' de ' + U.esc(reto.alias_creador) : ''}</h2><div class="so-escena"></div>`;
        zona.querySelector('[data-volver]').onclick = () => portada(reto, false);
        const tiempo = reto.modo === 'tiempo';
        esc = V.escenario(zona.querySelector('.so-escena'), {
          modo: tiempo ? 'tiempo' : 'texto', duracion: reto.segundos || 60, texto: reto.texto,
          onFin: res => terminar(reto, res), onReiniciar: () => jugar(reto)
        });
        esc.motor.foco();
      }

      async function terminar(reto, res) {
        esc.zona.hidden = true;
        esc.res.innerHTML = MECA.motorUI.htmlResultado(res, { botones: '<button class="btn" data-otra>Otra vez</button><button class="btn alt" data-portada>Ver el marcador</button>' }) + '<div class="panel so-tras"><p class="mute">Subiendo tu resultado…</p></div>';
        MECA.motorUI.dibujarSpark(esc.res.querySelector('.spark'), res.secs);
        esc.teclado.calor();
        esc.res.querySelector('[data-otra]').onclick = () => jugar(reto);
        esc.res.querySelector('[data-portada]').onclick = () => cargar();
        const tras = esc.res.querySelector('.so-tras');
        MECA.refrescarCabecera();
        if (res.ks < 10) { tras.innerHTML = '<p class="mute">Intento demasiado corto: no se ha guardado.</p>'; return; }
        try {
          const r = await R.enviar(reto, res);
          if (!vivo) return;
          if (!r.subido) { tras.innerHTML = S.htmlAviso(S.mensaje({ codigo: 'sin_nube' })); return; }
          const primero = r.puesto === 1 && r.total > 1;
          tras.innerHTML = `${primero ? `<div class="saludo">${MECA.avatar ? MECA.avatar.miPulpo({ animo: 'animo', clase: 'bota' }) : MECA.pulpo({ animo: 'animo' })}<p><b>¡Vas primero!</b> Nadie ha escrito este texto más rápido.</p></div>` : ''}
            ${r.en_marcador ? `<p>Tu puesto: <b>${S.ui.puesto(r.puesto)}</b> de ${r.total}.</p>` : `<p>Este intento queda <b>fuera del marcador</b>: hace falta al menos un 90 % de precisión. Consejo: ve un poco más despacio y fíjate en la letra marcada.</p>`}
            <h3>Marcador</h3><div class="so-marcador"></div>`;
          pintarMarcador(tras.querySelector('.so-marcador'), reto);
        } catch (e) { if (vivo) tras.innerHTML = S.ui.error(e); }
      }

      cargar();
      return () => { vivo = false; };
    }
  };
})();
