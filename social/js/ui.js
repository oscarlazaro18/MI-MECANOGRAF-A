/* Mi mecanografía · apartado social · piezas de interfaz comunes
   Ventana de aviso y edad (la primera vez), pulpos de otras personas, copiar y compartir,
   y pestañas de la zona social (Retos · Amigos · Liga · Duelos). */
(function () {
  const S = MECA.social, U = MECA.util, C = S.cfg;

  const ui = S.ui = {
    /* Pulpo de otra persona a partir de lo que guarda la nube ({color, gorros, gafas, cuello}) */
    pulpoDe(p, op = {}) {
      const base = MECA.avatar && MECA.avatar.opciones ? MECA.avatar.opciones(Object.assign({ color: 'naranja' }, p || {})) : {};
      return MECA.pulpo(Object.assign({ titulo: 'Pulpo' }, base, op));
    },
    /* El pulpo del perfil activo, tal y como se sube a la nube */
    miPulpoJson() {
      const g = MECA.alm.get('avatar', {}) || {};
      const o = { color: g.color || 'naranja' };
      ['gorros', 'gafas', 'cuello'].forEach(k => { if (g[k]) o[k] = g[k]; });
      return o;
    },
    enlace(ruta) { return location.href.split('#')[0] + '#/' + ruta; },
    async copiar(t) {
      try { await navigator.clipboard.writeText(t); U.aviso('Copiado. Ya puedes pegarlo donde quieras.'); return true; }
      catch (e) {
        const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (x) { } ta.remove();
        U.aviso(ok ? 'Copiado.' : 'No se ha podido copiar. Selecciónalo y cópialo a mano.'); return ok;
      }
    },
    async compartir(datos) {
      if (navigator.share) { try { await navigator.share(datos); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } }
      return ui.copiar(datos.url || datos.text);
    },
    error(e) { return e && e.sinNube ? S.htmlAviso(S.mensaje(e)) : `<p class="so-error" role="alert">${U.esc(S.mensaje(e))}</p>`; },

    /* Pestañas de la zona social */
    pestanas(actual) {
      const P = [];
      if (C.retos) P.push(['retos', '🏁 Retos']);
      if (C.amigos) P.push(['amigos', '🐙 Amigos']);
      if (C.amigos && C.competir) P.push(['liga', '🏆 Liga'], ['duelos', '⚔️ Duelos']);
      if (C.amigos && C.red) P.push(['muro', '🌟 Muro'], ['grupos', '👥 Grupos']);
      if (C.amigos && C.carreras) P.push(['carrera', '🏎️ Carrera']);
      P.push(['social', '⚙️ Ajustes']);
      return `<nav class="so-tabs" aria-label="Apartado social">${P.map(([r, t]) => `<a href="#/${r}" class="${r === actual ? 'on' : ''}"${r === actual ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
    },
    marco(main, actual, titulo, sub, cuerpo) {
      main.innerHTML = `<section class="band so"><div class="wrap">${ui.pestanas(actual)}
        <div class="vista-hd"><div><h1>${titulo}</h1>${sub ? `<p class="mute">${sub}</p>` : ''}</div></div>
        <div class="so-estado"></div>${cuerpo}</div></section>`;
      ui.vigilarEstado(main.querySelector('.so-estado'));
    },
    /* Aviso fijo cuando la nube no está (se actualiza solo) */
    vigilarEstado(el) {
      if (!el) return;
      const pintar = () => { if (!el.isConnected) return; el.innerHTML = S.estado === 'ok' ? '' : S.htmlAviso(S.mensaje({ codigo: S.estado })); };
      pintar(); S.alCambiar(pintar);
    },

    /* Primera vez: aviso de datos + edad + alias. Devuelve el alias aceptado o null. */
    consentir(op = {}) {
      return new Promise(resolve => {
        const d = S.datos();
        const dlg = document.createElement('dialog'); dlg.className = 'so-dialogo';
        dlg.innerHTML = `<form method="dialog">
          <div class="so-dlg-hd">${MECA.avatar ? MECA.avatar.miPulpo({ animo: 'animo', clase: 'so-dlg-pulpo' }) : MECA.pulpo({ animo: 'animo', clase: 'so-dlg-pulpo' })}
          <h2>${U.esc(op.titulo || 'Antes de jugar en la nube')}</h2></div>
          <p>${op.texto || 'Para jugar retos se guarda en la nube tu <b>alias</b> y tus <b>resultados</b> de los retos (velocidad, precisión y tiempo). Nada más: ni tu historial, ni tus textos, ni tu nombre real.'}</p>
          <p class="mute peq-txt">Los datos están en servidores de la Unión Europea y puedes borrarlos cuando quieras en Perfil › Social. <a href="#/privacidad" target="_blank" rel="noopener">Leer el aviso de privacidad</a>.</p>
          <label class="so-campo">Tu alias (lo verán los demás)
            <span class="so-fila"><input name="alias" maxlength="20" autocomplete="off" required value="${U.esc(d.alias || '')}"><button type="button" class="btn alt peq" data-azar>🎲 Uno al azar</button></span></label>
          <label class="so-check"><input type="checkbox" name="edad" required> Tengo ${C.edadMinima} años o más</label>
          <p class="so-error" hidden></p>
          <div class="acts"><button class="btn" value="si">Aceptar y seguir</button><button class="btn alt" value="no" formnovalidate>Ahora no</button></div>
        </form>`;
        document.body.appendChild(dlg);
        const f = dlg.querySelector('form'), inp = f.alias, err = f.querySelector('.so-error');
        if (!inp.value) inp.value = S.filtro.aliasAzar();
        f.querySelector('[data-azar]').onclick = () => { inp.value = S.filtro.aliasAzar(); };
        f.addEventListener('submit', ev => {
          if (ev.submitter && ev.submitter.value === 'no') return;
          if (!S.filtro.aliasValido(inp.value)) { ev.preventDefault(); err.hidden = false; err.textContent = S.mensaje({ codigo: 'alias_no_valido' }); inp.focus(); }
        });
        dlg.addEventListener('close', () => {
          const si = dlg.returnValue === 'si' && f.edad.checked && S.filtro.aliasValido(inp.value);
          if (si) S.cambiar(x => { x.alias = inp.value.trim(); x.consentimiento = { edad: true, dia: U.hoy(), version: 1 }; });
          dlg.remove(); resolve(si ? inp.value.trim() : null);
        });
        dlg.showModal(); inp.select();
      });
    },
    /* Pide consentimiento si falta. Devuelve el alias o null si la persona dice que no. */
    async alias(op) { return S.consentido() && S.datos().alias ? S.datos().alias : ui.consentir(op); },

    puesto(n) { return n === 1 ? '🥇' : n === 2 ? '🥈' : n === 3 ? '🥉' : n ? n + '.º' : '·'; }
  };
})();
