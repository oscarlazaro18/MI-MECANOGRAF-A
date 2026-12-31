/* Fallos: teclas, combinaciones y palabras que más se fallan, con práctica dirigida. */
(function () {
  const U = MECA.util, A = MECA.alm, E = () => MECA.estad, VU = () => MECA.vistaUtil;
  let durFallos = 60;

  function generador(tipo, items) {
    const G = MECA.gen;
    if (tipo === 'palabras') { let l = []; const out = () => { if (!l.length) l = U.barajar(items); return l.pop(); }; return out; }
    if (tipo === 'pares') { const pool = G.palabrasQueContienen(items); return pool.length >= 5 ? () => U.pick(pool) : () => U.pick(items) + U.pick(items); }
    /* teclas: letras → palabras que las contienen; otros signos → se pegan a palabras */
    const letras = items.filter(c => /[a-zñáéíóúü]/i.test(c));
    const otros = items.filter(c => !/[a-zñáéíóúü]/i.test(c));
    const pool = letras.length ? G.palabrasQueContienen(letras.map(c => c.toLowerCase())) : [];
    const base = MECA.datos.palabras.comunes;
    const mayus = letras.filter(c => c !== c.toLowerCase());
    return () => {
      if (otros.length && (Math.random() < .5 || !pool.length)) { const c = U.pick(otros), w = U.pick(base); return /[¿¡("[{]/.test(c) ? c + w : w + c; }
      let w = U.pick(pool.length ? pool : base);
      if (mayus.length && Math.random() < .5) w = U.cap(w);
      return w;
    };
  }

  MECA.vistas.fallos = {
    titulo: 'Fallos',
    render(main) {
      const deb = E().debiles(10), pares = E().pares(10), pals = E().palabras(20);
      const fila = (etq, r, n, data) => `<button class="wk" style="width:100%;border:0;background:transparent;padding:2px 0;color:inherit;text-align:left" data-p='${U.esc(JSON.stringify(data))}' title="Practicar ${U.esc(etq)}"><b>${U.esc(etq)}</b><div class="bar"><i style="width:${Math.min(100, Math.round(r))}%"></i></div><span>${n}</span></button>`;
      const maxP = pares.length ? pares[0][1] : 1, maxW = pals.length ? pals[0][1] : 1;
      main.innerHTML = `<section class="band"><div class="wrap">
        <div class="vista-hd"><div><h1>Fallos</h1><p>Lo que más se te resiste, con ejercicios hechos a medida. Pulsa una fila para practicar solo eso, o el botón para practicar todo el grupo.</p></div>
        <div class="chips"><span class="mute" style="font-size:14px">Duración:</span>${[[30, '30 s'], [60, '1 min'], [120, '2 min']].map(([d, l]) => `<button class="chip" data-dur="${d}" aria-pressed="${durFallos === d}">${l}</button>`).join('')}</div></div>
        <div class="grid2">
          <div class="panel"><h3>Teclas <small>% de fallo</small></h3><div class="weak">${deb.length ? deb.map(x => fila(x.c === ' ' ? '␣' : x.c, x.r * 300, Math.round(x.r * 100) + '%', { t: 'teclas', i: [x.c] })).join('') : '<div class="empty">Necesito unas cuantas sesiones para saber qué teclas te cuestan.</div>'}</div>${deb.length ? `<button class="btn" data-p='${U.esc(JSON.stringify({ t: 'teclas', i: deb.slice(0, 5).map(x => x.c) }))}'>Practicar mis 5 teclas débiles</button>` : ''}</div>
          <div class="panel"><h3>Combinaciones <small>veces falladas</small></h3><div class="weak">${pares.length ? pares.map(([p, n]) => fila(p, n / maxP * 100, n, { t: 'pares', i: [p] })).join('') : '<div class="empty">Aún no hay combinaciones de dos letras que fallen a menudo.</div>'}</div>${pares.length ? `<button class="btn" data-p='${U.esc(JSON.stringify({ t: 'pares', i: pares.map(x => x[0]) }))}'>Practicar estas combinaciones</button>` : ''}</div>
          <div class="panel"><h3>Palabras <small>veces falladas</small></h3><div class="weak">${pals.length ? pals.slice(0, 10).map(([w, n]) => fila(w, n / maxW * 100, n, { t: 'palabras', i: [w] })).join('') : '<div class="empty">Aún no hay palabras que se te atraganten.</div>'}</div>${pals.length ? `<button class="btn" data-p='${U.esc(JSON.stringify({ t: 'palabras', i: pals.map(x => x[0]) }))}'>Practicar estas palabras</button>` : ''}</div>
          <div class="panel"><h3>Mapa de fallos</h3><p class="mute" style="font-size:14px">Cuanto más rojo, más se falla esa tecla.</p><div class="oscuro" style="padding:12px;border-radius:14px" id="fKb"></div></div>
        </div></div></section>
        <section class="band stage pegado" id="fWrap" hidden><div class="wrap"><div class="titulo-texto"><h3 id="fTit"></h3><button class="btn alt peq" id="fCerrar">Cerrar</button></div><div id="fEsc"></div></div></section>`;
      MECA.Teclado(U.$('#fKb', main), { heat: true, fing: false, barra: false });
      main.querySelectorAll('[data-dur]').forEach(b => b.onclick = () => { durFallos = +b.dataset.dur; main.querySelectorAll('[data-dur]').forEach(c => c.setAttribute('aria-pressed', c === b)); });
      let esc, actual;
      const practicar = d => {
        actual = d;
        U.$('#fWrap', main).hidden = false;
        const tt = U.$('#fWrap .titulo-texto', main); tt.querySelectorAll('.cuenta-sw').forEach(x => x.remove()); tt.insertBefore(MECA.cuenta.interruptor({ seccion: 'fallos', modo: d.t }), U.$('#fCerrar', main));
        U.$('#fTit', main).textContent = 'Práctica dirigida: ' + (d.t === 'palabras' ? d.i.length > 1 ? 'tus palabras difíciles' : d.i[0] : d.i.join(' · '));
        esc = VU().escenario(U.$('#fEsc', main), {
          modo: 'tiempo', duracion: durFallos, generador: generador(d.t, d.i), pausable: false, inactividad: 0,
          onReiniciar: () => practicar(actual),
          onFin: res => {
            MECA.estad.registrar({ seccion: 'fallos', modo: d.t, titulo: 'Fallos: ' + d.i.slice(0, 5).join(' ') }, res);
            VU().mostrarResultado(esc, res, { botones: '<button class="btn" data-a="otra">Otra vez</button><button class="btn alt" data-a="ver">Ver fallos actualizados</button>' });
            esc.res.querySelector('[data-a=otra]').onclick = () => practicar(actual);
            esc.res.querySelector('[data-a=ver]').onclick = () => MECA.ir();
          }
        });
        U.$('#fWrap', main).scrollIntoView({ behavior: 'smooth' });
        esc.motor.foco();
      };
      main.querySelectorAll('[data-p]').forEach(b => b.onclick = () => practicar(JSON.parse(b.dataset.p)));
      U.$('#fCerrar', main).onclick = () => { if (MECA.motorActivo) MECA.motorActivo.destruir(); U.$('#fWrap', main).hidden = true; };
      const tecla = e => { if (MECA.atajo.es(e) && esc && esc.res.innerHTML && !U.$('#fWrap', main).hidden) { e.preventDefault(); practicar(actual); } };
      document.addEventListener('keydown', tecla);
      return () => document.removeEventListener('keydown', tecla);
    }
  };
})();
