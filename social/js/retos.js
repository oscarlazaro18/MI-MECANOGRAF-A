/* Mi mecanografía · apartado social · FASE 1: retos por enlace (lógica)
   Crear un reto con un texto, abrirlo por código, enviar el resultado (con cola si no hay red)
   y leer el marcador. Lo que se crea y se juega se apunta también en local (Mis retos). */
(function () {
  const S = MECA.social, U = MECA.util;
  const MAX_LOCAL = 60;

  const R = S.retos = {
    normalizar: c => String(c || '').toUpperCase().replace(/[^2-9A-HJKMNP-Z]/g, '').slice(0, 6),
    valido: c => /^[2-9A-HJKMNP-Z]{6}$/.test(c),
    enlace: c => S.ui.enlace('reto/' + c),

    /* ---------- local: Mis retos ---------- */
    locales: () => (S.datos().retos || []).filter(r => !r.caduca || new Date(r.caduca) > Date.now() - 864e5 * 30),
    apuntar(r) {
      S.cambiar(d => {
        const l = (d.retos || []).filter(x => x.codigo !== r.codigo);
        const prev = (d.retos || []).find(x => x.codigo === r.codigo) || {};
        l.unshift(Object.assign({}, prev, r, { visto: Date.now() }));
        d.retos = l.slice(0, MAX_LOCAL);
      });
    },
    local: c => (S.datos().retos || []).find(x => x.codigo === c) || null,

    /* ---------- nube ---------- */
    async crear({ texto, textoId = null, modo = 'texto', segundos = null, dias = 7, marca = null }) {
      const alias = await S.ui.alias(); if (!alias) return null;
      await S.asegurarSesion();
      const t = U.limpiarTexto(texto).slice(0, 600);
      const m = marca && marca.ks >= 10 ? { ppm: marca.ppm, precision: marca.prec, segundos: Math.max(5, marca.s), errores: marca.err } : null;
      const r = await S.rpc('crear_reto', { p_alias: alias, p_texto: t, p_texto_id: textoId, p_modo: modo, p_segundos: modo === 'tiempo' ? segundos : null, p_dias: dias, p_marca: m });
      R.apuntar({ codigo: r.codigo, caduca: r.caduca, creado: new Date().toISOString(), mio: true, alias_creador: alias, texto: t, modo, segundos, mejor: m ? { ppm: m.ppm, prec: m.precision } : null });
      return r;
    },
    async ver(codigo) {
      await S.asegurarSesion();
      const r = await S.rpc('reto_por_codigo', { p_codigo: codigo });
      R.apuntar({ codigo: r.codigo, caduca: r.caduca, creado: r.creado, mio: r.mio, alias_creador: r.alias_creador, texto: r.texto, modo: r.modo, segundos: r.segundos });
      return r;
    },
    async marcador(codigo) { await S.asegurarSesion(); return S.rpc('marcador', { p_codigo: codigo }); },
    /* Guarda el intento en local (como sesión normal, cuenta para racha y evolución) y lo sube.
       Devuelve { subido, puesto, total, en_marcador } o { subido:false } si quedó en la cola. */
    async enviar(reto, res) {
      MECA.estad.registrar({ seccion: 'reto', modo: reto.modo || 'texto', titulo: `Reto ${reto.codigo} de ${reto.alias_creador || 'alguien'}`, textoId: reto.texto_id || null }, res);
      const loc = R.local(reto.codigo) || {};
      const mejor = !loc.mejor || res.ppm > loc.mejor.ppm ? { ppm: res.ppm, prec: res.prec } : loc.mejor;
      R.apuntar({ codigo: reto.codigo, jugado: true, mejor, intentos: (loc.intentos || 0) + 1 });
      const alias = S.datos().alias;
      const r = await S.cola.enviar('rpc', 'enviar_resultado',
        { p_codigo: reto.codigo, p_alias: alias, p_ppm: res.ppm, p_precision: res.prec, p_segundos: Math.max(5, res.s), p_errores: res.err },
        { despues: 'reto' });
      return r ? Object.assign({ subido: true }, r) : { subido: false };
    },
    async denunciar(codigo, motivo) { await S.asegurarSesion(); return S.rpc('denunciar_reto', { p_codigo: codigo, p_motivo: motivo || null }); },
    async borrar(codigo) {
      await S.asegurarSesion(); const r = await S.rpc('borrar_reto', { p_codigo: codigo });
      S.cambiar(d => { d.retos = (d.retos || []).filter(x => x.codigo !== codigo); });
      return r;
    },

    /* ---------- ventana «Retar a alguien» ---------- */
    async dialogoCrear(op) {
      const alias = await S.ui.alias(); if (!alias) return;
      const texto = U.limpiarTexto(op.texto || '');
      const largo = texto.length > 600;
      const dlg = document.createElement('dialog'); dlg.className = 'so-dialogo';
      dlg.innerHTML = `<form method="dialog">
        <h2>🏁 Retar a alguien</h2>
        <p class="mute">Se crea un enlace con este texto. Quien lo abra podrá escribirlo y veréis quién va más rápido.</p>
        <blockquote class="so-cita">${U.esc(texto.slice(0, 600))}${largo ? '…' : ''}</blockquote>
        ${largo ? '<p class="mute peq-txt">El texto es largo: el reto usa los primeros 600 caracteres.</p>' : ''}
        <fieldset class="so-opciones"><legend>Cómo se juega</legend>
          <label><input type="radio" name="modo" value="texto" checked> Texto completo</label>
          <label><input type="radio" name="modo" value="tiempo"> 1 minuto</label></fieldset>
        <fieldset class="so-opciones"><legend>Caduca en</legend>
          <label><input type="radio" name="dias" value="1"> 1 día</label>
          <label><input type="radio" name="dias" value="7" checked> 7 días</label>
          <label><input type="radio" name="dias" value="30"> 30 días</label></fieldset>
        <p class="so-error" hidden></p>
        <div class="so-hecho" hidden></div>
        <div class="acts"><button class="btn" value="crear">Crear el reto</button><button class="btn alt" value="no" formnovalidate>Cancelar</button></div>
      </form>`;
      document.body.appendChild(dlg);
      const f = dlg.querySelector('form'), err = f.querySelector('.so-error'), hecho = f.querySelector('.so-hecho');
      f.addEventListener('submit', async ev => {
        if (!ev.submitter || ev.submitter.value !== 'crear') return;
        ev.preventDefault();
        const b = ev.submitter; b.disabled = true; b.textContent = 'Creando…'; err.hidden = true;
        try {
          const modo = f.modo.value;
          const marca = op.marca && (modo === 'texto' ? op.marca.completo : op.marca.s >= 55) ? op.marca : null;
          const r = await R.crear({ texto: texto.slice(0, 600), textoId: largo ? null : op.textoId, modo, segundos: modo === 'tiempo' ? 60 : null, dias: +f.dias.value, marca });
          if (!r) { dlg.close(); return; }
          const url = R.enlace(r.codigo);
          f.querySelectorAll('fieldset, blockquote, .acts').forEach(x => x.hidden = true);
          hecho.hidden = false;
          hecho.innerHTML = `<p>¡Reto creado! Código: <b class="so-codigo">${r.codigo}</b></p>
            <p class="so-enlace"><input readonly value="${U.esc(url)}" aria-label="Enlace del reto"></p>
            <div class="acts"><button type="button" class="btn" data-copiar>Copiar enlace</button><button type="button" class="btn alt" data-compartir>Compartir</button>
            <a class="btn alt" href="#/reto/${r.codigo}" data-ver>Ver el reto</a><button class="btn alt" value="no">Cerrar</button></div>`;
          hecho.querySelector('[data-copiar]').onclick = () => S.ui.copiar(url);
          hecho.querySelector('[data-compartir]').onclick = () => S.ui.compartir({ title: 'Mi mecanografía', text: `${alias} te reta a escribir un texto. ¿Me ganas?`, url });
          hecho.querySelector('[data-ver]').onclick = () => dlg.close();
          hecho.querySelector('input').select();
        } catch (e) {
          err.hidden = false; err.textContent = S.mensaje(e); b.disabled = false; b.textContent = 'Crear el reto';
        }
      });
      dlg.addEventListener('close', () => dlg.remove());
      dlg.showModal();
    }
  };

  /* Cuando un resultado que estaba en la cola por fin sube */
  S.cola.alTerminar.reto = (it, r) => { if (r && r.puesto === 1) U.aviso(`Tu resultado del reto ${it.args.p_codigo} ya está en la nube: ¡vas primero! 🥇`); };
})();
