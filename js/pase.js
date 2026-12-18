/* Pase de retos (18/12/2026, PLAN.md §31): tres pistas (Fácil, Medio, Difícil) de 15 retos cada una.
   Cada reto pide escribir un tiempo mínimo a una velocidad (ppm) y una precisión (%) mínimas, y se
   superan en orden. Cada reto superado da XP a tu pulpo; los retos 5, 10 y 15 de cada pista dan además
   un objeto del armario (data/avatar.js, requisitos paseFacil / paseMedio / paseDificil).
   Cuenta el botón «¡A por él!» de #/pase y también cualquier práctica, examen, historia… que dure lo
   que pide el reto (un reto como mucho por sesión, en la pista elegida). Empieza de cero: lo practicado
   antes no cuenta. Se guarda en la clave «pase» del perfil (entra en exportar/restaurar).
   Para quitarlo: borra este archivo, su línea en js/datos.js, la línea #/pase del menú en index.html y
   el bloque «Pase de retos» de css/app.css. Todas las llamadas a MECA.pase comprueban que exista
   (avatar.js, evolucion.js); los objetos del pase quedarían bloqueados: bórralos de data/avatar.js. */
(function () {
  const U = MECA.util, A = MECA.alm;
  const N = 15;
  /* de = reto 1, a = reto 15 (en medio se reparte); seg = duración mínima; xp por reto */
  const PISTAS = {
    facil: { nombre: 'Fácil', icono: '🌱', seg: 30, xp: 20, ppm: [10, 30], prec: [88, 94], para: 'Para quien está empezando.' },
    medio: { nombre: 'Medio', icono: '⚡', seg: 45, xp: 35, ppm: [25, 50], prec: [92, 96], para: 'Si ya escribes sin mirar mucho el teclado.' },
    dificil: { nombre: 'Difícil', icono: '🔥', seg: 60, xp: 60, ppm: [45, 80], prec: [95, 98], para: 'Para quien ya escribe rápido.' }
  };
  const ORDEN = ['facil', 'medio', 'dificil'];
  const REQ = { facil: 'paseFacil', medio: 'paseMedio', dificil: 'paseDificil' };

  function reto(pista, n) { /* n = 1..15 */
    const P = PISTAS[pista], f = (n - 1) / (N - 1), m = ([a, b]) => Math.round(a + (b - a) * f);
    return { pista, n, seg: P.seg, ppm: m(P.ppm), prec: m(P.prec), xp: P.xp };
  }
  function leer() {
    const g = A.get('pase', null);
    return Object.assign({ pista: null, pasos: { facil: 0, medio: 0, dificil: 0 }, hechos: [] }, g || {});
  }
  const pasos = p => Math.min(N, leer().pasos[p] || 0);
  const xpGanada = () => ORDEN.reduce((s, p) => s + pasos(p) * PISTAS[p].xp, 0);

  /* Pista recomendada según cómo escribe ahora (media de sus últimas sesiones con velocidad) */
  function recomendada() {
    const I = MECA.iniciacion;
    if (I && I.principiante && I.principiante()) return 'facil';
    const l = A.sesiones().filter(s => s.ppm && s.s >= 20 && !['juegos', 'leccion'].includes(s.seccion)).slice(-10);
    if (l.length < 2) return 'facil';
    const m = U.media(l.map(s => s.ppm));
    return m < 24 ? 'facil' : m < 45 ? 'medio' : 'dificil';
  }
  const activa = () => leer().pista || recomendada();
  function elegir(p) { const g = leer(); g.pista = p; A.set('pase', g); }

  /* Premio de objeto de un reto (o null) */
  function premio(pista, n) {
    const Av = MECA.avatar; if (!Av || !Av.todos) return null;
    return Av.todos().find(o => o.req && o.req[REQ[pista]] === n) || null;
  }

  /* ¿Qué le faltó? Lista de frases cortas */
  function faltas(r, ses) {
    const f = [], s = ses.sReal != null ? ses.sReal : ses.s;
    if (s < r.seg - 0.5) f.push(`aguantar ${r.seg} s (llegaste a ${Math.floor(s)} s)`);
    if (ses.ppm < r.ppm) f.push(`${r.ppm - Math.floor(ses.ppm)} ppm más (hiciste ${Math.floor(ses.ppm)})`);
    if (ses.prec < r.prec) { const d = r.prec - ses.prec, k = x => U.num(x, Math.round(x * 10) % 10 ? 1 : 0); f.push(`${k(d)} ${d === 1 ? 'punto' : 'puntos'} más de precisión (hiciste ${k(ses.prec)} %)`); };
    return f;
  }

  /* Se llama con cada sesión guardada. Devuelve {ok, r, faltas} o null si no aplica. */
  function evaluar(ses, pista) {
    if (!A.activo() || !ses) return null;
    const delPase = ses.modo === 'pase';
    if (!delPase && !MECA.validez.vale(ses, 'entrenamiento')) return null;
    pista = pista || activa();
    const g = leer(), n = (g.pasos[pista] || 0) + 1;
    if (n > N) return null;
    const r = reto(pista, n), fl = faltas(r, ses);
    const res = { ok: !fl.length, r, faltas: fl };
    if (res.ok) {
      g.pasos[pista] = n; g.hechos = (g.hechos || []).concat({ p: pista, n, t: Date.now(), ppm: Math.round(ses.ppm), prec: ses.prec }).slice(-100);
      A.set('pase', g);
      if (!delPase) U.aviso(`🏁 ¡Reto ${n} del pase (${PISTAS[pista].nombre}) superado mientras practicabas! +${r.xp} XP`);
    } else if (!delPase) return null; /* las prácticas normales que no llegan no dicen nada */
    E.ultimo = res;
    return res;
  }

  /* Engancharse al guardado de sesiones (js/estadisticas.js) */
  const Es = MECA.estad, orig = Es.registrar;
  Es.registrar = function (meta, res) {
    const ses = orig.apply(this, arguments);
    try { evaluar(ses, meta && meta.pistaPase); } catch (e) { console.error(e); }
    return ses;
  };

  /* Texto para el reto: Fácil = palabras comunes en minúscula; Medio y Difícil = textos de tus temas */
  function texto(pista, seg) {
    const necesario = Math.ceil(seg / 60 * 700);
    if (pista === 'facil') {
      const P = (MECA.datos.palabras && MECA.datos.palabras.comunes) || [];
      let l = P.map(w => w.toLowerCase()).filter(w => /^[a-zñáéíóú]{2,7}$/.test(w));
      if (l.length < 20) l = ['casa', 'mesa', 'sol', 'mar', 'pan', 'dedo', 'tecla', 'gato', 'luna', 'agua', 'río', 'pie', 'mano', 'flor', 'día', 'paso', 'nube', 'rosa', 'lado', 'uno'];
      const out = []; while (out.join(' ').length < necesario) out.push(...U.barajar(l.slice()));
      return out.join(' ');
    }
    const lista = U.barajar(MECA.gen.textos(A.get('gustos', []).length ? A.get('gustos', []) : null));
    let txt = ''; for (const t of lista) { if (txt.length >= necesario) break; txt += (txt ? ' ' : '') + U.limpiarTexto(t.texto); }
    return txt || 'el pulpo escribe con calma y sin mirar el teclado';
  }

  const fichas = r => `<span class="ps-ficha">⏱ <b>${r.seg} s</b></span><span class="ps-ficha">🚀 <b>${r.ppm} ppm</b></span><span class="ps-ficha">🎯 <b>${r.prec} %</b></span>`;

  /* ---------- vista #/pase ---------- */
  function vistaPista(main) {
    const p = activa(), rec = recomendada(), P = PISTAS[p], hechos = pasos(p);
    const Av = MECA.avatar;
    const nodo = n => {
      const pr = n % 5 === 0 ? premio(p, n) : null, est = n <= hechos ? 'hecho' : n === hechos + 1 ? 'actual' : 'bloq';
      const r = reto(p, n);
      const dentro = est === 'hecho' ? '✓' : pr ? '🎁' : n;
      return `<li class="ps-nodo ${est}${pr ? ' premio' : ''}" title="Reto ${n}: ${r.seg} s a ${r.ppm} ppm con ${r.prec} %${pr ? ' · premio: ' + U.esc(pr.nombre) : ''}"><span class="ps-bola">${dentro}</span><small>${r.ppm} ppm</small></li>`;
    };
    const sig = hechos < N ? reto(p, hechos + 1) : null;
    const prox = sig ? [5, 10, 15].map(n => n > hechos ? premio(p, n) && { n, o: premio(p, n) } : null).find(Boolean) : null;
    main.innerHTML = `<section class="band"><div class="wrap pase">
      <div class="vista-hd compacta"><div><h1>🏁 Pase de retos</h1><p>Supera retos de velocidad y precisión, uno detrás de otro. Cada reto da experiencia a tu pulpo y cada 5, un premio para su armario.</p></div></div>
      <div class="chips ps-pistas" role="tablist" aria-label="Dificultad">${ORDEN.map(k => `<button type="button" class="chip" role="tab" data-p="${k}" aria-pressed="${k === p}" aria-selected="${k === p}">${PISTAS[k].icono} ${PISTAS[k].nombre} <small>${pasos(k)}/${N}</small>${k === rec ? ' <em class="ps-rec">para ti</em>' : ''}</button>`).join('')}</div>
      <p class="mute peq-txt ps-para">${P.para} Retos de ${P.seg} s, de ${P.ppm[0]} a ${P.ppm[1]} ppm y de ${P.prec[0]} a ${P.prec[1]} % de precisión · +${P.xp} XP cada uno.</p>
      <ol class="ps-camino">${Array.from({ length: N }, (_, i) => nodo(i + 1)).join('')}</ol>
      ${sig ? `<div class="panel ps-actual"><div><h2>Reto ${sig.n} de ${N}</h2>
          <div class="ps-fichas">${fichas(sig)}</div>
          <p class="mute peq-txt">Escribe al menos ${sig.seg} segundos a ${sig.ppm} palabras por minuto o más, con un ${sig.prec} % de precisión o más. También vale cualquier práctica o examen de ${sig.seg} s o más que lo cumpla.</p></div>
          <div class="ps-ir"><a class="btn" href="#/pase/jugar">¡A por él!</a><small class="mute">Premio: +${sig.xp} XP</small></div>
          ${prox && Av ? `<div class="ps-prox">${Av.miniatura(prox.o.tipo, prox.o.id)}<small>🎁 En el reto ${prox.n}:<br><b>${U.esc(prox.o.nombre)}</b></small></div>` : ''}</div>`
        : `<div class="panel ps-actual fin"><h2>¡Pista ${P.nombre} completada! 🏆</h2><p>Has superado los ${N} retos. ${p !== 'dificil' ? `¿Te atreves con la pista ${PISTAS[ORDEN[ORDEN.indexOf(p) + 1]].nombre}?` : 'Eres de lo más rápido del océano.'}</p></div>`}
    </div></section>`;
    main.querySelectorAll('.ps-pistas .chip').forEach(b => b.onclick = () => { elegir(b.dataset.p); vistaPista(main); });
  }

  function vistaJugar(main) {
    const p = activa(), n = pasos(p) + 1;
    if (n > N) { location.replace('#/pase'); return; }
    const r = reto(p, n), P = PISTAS[p];
    main.innerHTML = `<section class="band stage pegado"><div class="wrap"><p><a href="#/pase" class="mute">← Pase de retos</a></p>
      <div class="titulo-texto ps-titulo"><b>${P.icono} Reto ${n} · ${P.nombre}</b><span class="ps-fichas">${fichas(r)}</span></div><div id="psEsc"></div></div></section>`;
    let esc;
    const empezar = () => {
      esc = MECA.vistaUtil.escenario(U.$('#psEsc', main), {
        modo: 'tiempo', duracion: r.seg, texto: texto(p, r.seg), onReiniciar: empezar,
        fallo: A.ajustes().modoFallo === 'parar' ? 'segundo' : A.ajustes().modoFallo,
        onFin: res => {
          E.ultimo = null;
          const ses = MECA.estad.registrar({ seccion: 'practica', modo: 'pase', pistaPase: p, titulo: `Pase de retos: reto ${n} (${P.nombre})`, longitud: 'corto' }, res);
          const ev = E.ultimo || (ses ? null : { ok: false, faltas: ['escribir un poco más: la sesión ha sido demasiado corta'] });
          const ok = ev && ev.ok, fl = ev ? ev.faltas : [];
          const pr = ok && n % 5 === 0 ? premio(p, n) : null;
          MECA.vistaUtil.mostrarResultado(esc, res, {
            nota: ok ? `✅ ¡Reto ${n} superado! +${r.xp} XP. ` + (pr ? `🎁 Has ganado «${pr.nombre}» para tu pulpo.` : n < N ? 'El siguiente pide un poco más.' : `¡Has completado la pista ${P.nombre}!`)
              : `❌ Esta vez no. Para superarlo te faltó: ${fl.join(' y ')}.`,
            botones: (ok && n < N ? '<button class="btn" data-a="sig">Siguiente reto</button>' : '') + `<button class="btn${ok ? ' alt' : ''}" data-a="otra">${ok ? 'Volver al pase' : 'Intentarlo otra vez'}</button>` + (ok ? '' : '<a class="btn alt" href="#/pase">Volver al pase</a>')
          });
          const s = esc.res.querySelector('[data-a=sig]'); if (s) s.onclick = () => vistaJugar(main);
          esc.res.querySelector('[data-a=otra]').onclick = ok ? () => { location.hash = '#/pase'; } : empezar;
          if (ok && MECA.sonido && MECA.sonido.pulpo) MECA.sonido.pulpo('regalo');
        }
      });
    };
    empezar();
  }

  /* Línea corta para otras vistas (Objetivos) */
  function linea() {
    const p = activa(), h = pasos(p), P = PISTAS[p];
    return `<a class="ps-linea panel" href="#/pase"><span>🏁</span><span><b>Pase de retos · ${P.icono} ${P.nombre}</b><small>${h < N ? `Vas por el reto ${h + 1} de ${N}: ${reto(p, h + 1).ppm} ppm con ${reto(p, h + 1).prec} %` : '¡Pista completada!'}</small></span><span class="ps-flecha">→</span></a>`;
  }

  MECA.vistas.pase = {
    titulo: 'Pase de retos',
    render(main, params) { return params[0] === 'jugar' ? vistaJugar(main) : vistaPista(main); }
  };
  const E = MECA.pase = { PISTAS, N, reto, pasos, xpGanada, recomendada, activa, elegir, evaluar, premio, linea, leer, ultimo: null };
})();
