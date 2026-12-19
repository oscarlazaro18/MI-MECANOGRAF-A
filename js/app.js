/* Arranque, enrutador por almohadilla (#/practica, #/evolucion…), cabecera y menú. */
(function () {
  const U = MECA.util, A = MECA.alm, $ = U.$;
  let limpiar = null;

  const PROXIMAMENTE = {
    iniciacion: 'Iniciación', intermedio: 'Intermedio', avanzado: 'Avanzado'
  };

  /* B04: versión del acento que da al menos 4,5:1 con texto blanco (#f0532d → #c43c18 aprox.) */
  function fondoAcento(hex) {
    let c = (hex || '#f0532d').replace('#', '').match(/../g).map(x => parseInt(x, 16));
    const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    for (let i = 0; i < 30 && 1.05 / (lum(c) + 0.05) < 4.6; i++) c = c.map(v => Math.round(v * 0.96));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function aplicarAjustes() {
    const S = A.ajustes(), r = document.documentElement;
    r.style.setProperty('--acc', S.acc); r.style.setProperty('--acc-f', fondoAcento(S.acc)); r.style.setProperty('--size', S.size + 'px');
    if (MECA.aspecto) MECA.aspecto.aplicar(S);
    /* Modo claro/oscuro (js/tema.js): manda el ajuste del perfil activo; sin perfil, el del navegador */
    if (window.MecaTema) { if (A.activo()) MecaTema.guardar(S.tema); else MecaTema.aplicar(); }
  }
  function alternarTema() {
    const pref = MecaTema.alternar();
    if (A.activo()) { const S = A.ajustes(); S.tema = pref; A.guardarAjustes(S); }
    const sel = document.getElementById('sTema'); if (sel) sel.value = pref;
    U.aviso(`Modo ${pref}. Para que siga al sistema, elige «Automático» en Perfil y ajustes.`);
  }
  MECA.aplicarAjustes = aplicarAjustes;

  /* Cabecera: saludo, minutos de hoy (solo si hay meta o minutos elegidos), racha y perfil */
  function refrescarCabecera() {
    const p = A.activo(); const S = A.ajustes(); const ses = A.sesiones();
    $('#hello').textContent = p ? `Hola, ${p.nombre}` : 'Octavio';
    $('#sub').textContent = p ? 'Octavio · teclado español' : 'Teclado español · tildes, ñ y signos incluidos';
    if (p && MECA.retos) MECA.retos.comprobar();
    if (p && MECA.avatar) { MECA.avatar.comprobar(); const nv = MECA.avatar.estado().nv; $('#sub').textContent = `Nivel ${nv.n}${nv.titulo ? ' · ' + nv.titulo : ''}`; }
    $('#avatar').textContent = p ? p.nombre.charAt(0).toUpperCase() : '?';
    $('#avatar').style.setProperty('--pc', p?.color || 'var(--acc)');
    $('#pnom').textContent = p ? p.nombre : 'Perfil';
    /* el anillo muestra lo hecho hoy frente al objetivo diario (js/metas.js: semanal ÷ 7 o el que elijas) */
    if (p && MECA.metas) MECA.metas.comprobar(ses);
    if (p && MECA.mascota) MECA.mascota.comprobar(ses);
    const d = p && MECA.metas ? MECA.metas.diario(ses) : null;
    /* en Inicio el objetivo de hoy va junto al bocadillo de Octavio (js/vistas/inicio.js), no arriba */
    const enInicio = (location.hash.replace(/^#\/?/, '').split('/')[0] || 'inicio') === 'inicio';
    $('#hoyBox').hidden = !d || enInicio;
    if (d) {
      $('#todayMin').textContent = `${Math.floor(d.hecho)} / ${d.min} min`;
      $('#todayLbl').textContent = d.hecho >= d.min ? '¡hoy cumplido!' : 'objetivo de hoy';
      $('#ringv').setAttribute('stroke-dasharray', `${(d.pct * 169.6).toFixed(1)} 170`);
      $('#ringv').setAttribute('stroke', d.hecho >= d.min ? 'var(--good)' : 'var(--acc)');
    }
    const st2 = MECA.estad.racha(ses);
    $('#streak').textContent = st2 + (st2 === 1 ? ' día' : ' días');
  }
  MECA.refrescarCabecera = refrescarCabecera;

  function menuPerfiles(abrir) {
    const m = $('#menuPerfiles'), b = $('#perfilBtn');
    const ab = abrir ?? m.hidden;
    if (ab) {
      const P = A.perfiles();
      m.innerHTML = P.lista.map(p => `<button data-id="${p.id}" class="${p.id === P.activo ? 'act' : ''}"><span class="avatar" style="--pc:${p.color}">${U.esc(p.nombre.charAt(0).toUpperCase())}</span>${U.esc(p.nombre)}</button>`).join('') +
        '<hr><button data-nuevo="1">＋ Nuevo perfil</button><a href="#/perfil">Perfil y ajustes</a>';
      m.querySelectorAll('[data-id]').forEach(x => x.onclick = () => { A.cambiar(x.dataset.id); menuPerfiles(false); aplicarAjustes(); ir(); });
      m.querySelector('[data-nuevo]').onclick = () => { menuPerfiles(false); location.hash = '#/bienvenida/nuevo'; };
      m.querySelector('a').onclick = () => menuPerfiles(false);
    }
    m.hidden = !ab; b.setAttribute('aria-expanded', ab);
  }

  function marcarMenu(r) {
    U.$$('#navLinks [data-r]').forEach(a => a.classList.toggle('on', a.dataset.r === r || (a.dataset.r === 'aprender' && ['iniciacion', 'intermedio', 'avanzado'].includes(r))));
  }

  function ir() {
    if (limpiar) { try { limpiar(); } catch (e) { console.error(e); } limpiar = null; }
    if (MECA.motorActivo) { MECA.motorActivo.destruir(); MECA.motorActivo = null; }
    MECA.teclaJuego = null;
    const partes = (location.hash.replace(/^#\/?/, '') || 'inicio').split('/').map(decodeURIComponent);
    let r = partes[0];
    /* 18/12/2026: «Crea historias» vive dentro de Práctica; las direcciones viejas siguen valiendo */
    /* 19/12/2026: lo mismo con el Examen (#/examen → #/practica/examen) */
    if (r === 'historias' || r === 'examen') { location.replace('#/practica/' + r + partes.slice(1).map(x => '/' + encodeURIComponent(x)).join('')); return; }
    if (!A.activo() && r !== 'bienvenida' && r !== 'invitado') { location.replace('#/bienvenida'); return; }
    /* Con un perfil ya creado, la bienvenida no vuelve a pedir el nombre (salvo «nuevo perfil») */
    if (r === 'bienvenida' && A.activo() && partes[1] !== 'nuevo') { location.replace('#/inicio'); return; }
    /* perfil nuevo: primero las 2 pruebas de nivel y los objetivos (js/vistas/prueba.js) */
    /* Desde el 16/12/2026 son obligatorias: mientras falten, cualquier sección (menú o URL) vuelve a #/prueba.
       Solo se deja crear otro perfil (#/bienvenida/nuevo). Para volver a lo de antes: deja solo ['inicio', 'hola']. */
    const enAlta = !!(A.activo() && MECA.alta && MECA.alta.pendiente());
    document.body.classList.toggle('en-alta', enAlta);
    if (enAlta && r !== 'prueba' && !(r === 'bienvenida' && partes[1] === 'nuevo')) { location.replace('#/prueba'); return; }
    const main = $('#app');
    $('#aprMenu').hidden = true; $('#aprBtn').setAttribute('aria-expanded', 'false');
    $('#nav').classList.remove('abierto'); $('#navToggle').setAttribute('aria-expanded', 'false');
    marcarMenu(r);
    const v = MECA.vistas[r];
    try {
      if (v) {
        limpiar = v.render(main, partes.slice(1)) || null; document.title = (v.titulo ? v.titulo + ' · ' : '') + 'Octavio';
        if (MECA.consejoAprender) MECA.consejoAprender.tras(main, r, partes.slice(1));
        /* mini tutorial de 4 tarjetas, una sola vez al terminar el alta (js/tutorial.js) */
        if (MECA.tutorial) MECA.tutorial.tras(r);
      }
      else if (PROXIMAMENTE[r]) {
        main.innerHTML = `<section class="band"><div class="wrap"><div class="prox">${MECA.pulpo({ animo: 'animo' })}<div><h1>${PROXIMAMENTE[r]}</h1><p class="mute">Esta sección llega en la próxima fase. Mientras tanto, puedes practicar con textos de tus temas o hacer un examen.</p><div class="acts"><a class="btn" href="#/practica">Ir a Práctica</a><a class="btn alt" href="#/inicio">Volver al inicio</a></div></div></div></div></section>`;
      } else { location.replace('#/inicio'); return; }
    } catch (e) {
      console.error(e);
      main.innerHTML = `<section class="band"><div class="wrap"><h1>Algo ha fallado</h1><p class="mute">No se ha podido mostrar esta sección. Prueba a recargar la página.</p><pre class="mute">${U.esc(e.message)}</pre></div></div></section>`;
    }
    refrescarCabecera();
    window.scrollTo(0, 0);
  }
  MECA.ir = ir;

  MECA.arrancar = function () {
    A.migrarV1();
    aplicarAjustes();
    $('#perfilBtn').onclick = e => { e.stopPropagation(); menuPerfiles(); };
    $('#temaBtn').onclick = alternarTema;
    document.addEventListener('click', e => {
      if (!$('#menuPerfiles').hidden && !e.target.closest('#menuPerfiles')) menuPerfiles(false);
      if (!$('#aprMenu').hidden && !e.target.closest('.desp')) { $('#aprMenu').hidden = true; $('#aprBtn').setAttribute('aria-expanded', 'false'); }
    });
    $('#aprBtn').onclick = () => { const m = $('#aprMenu'); m.hidden = !m.hidden; $('#aprBtn').setAttribute('aria-expanded', !m.hidden); };
    $('#navToggle').onclick = () => { const n = $('#nav'); n.classList.toggle('abierto'); $('#navToggle').setAttribute('aria-expanded', n.classList.contains('abierto')); };
    /* El espacio nunca pulsa botones ni enlaces (resúmenes, «Siguiente»…): mucha gente lo da sin querer al
       acabar la última palabra y se saltaba el resumen. Para avanzar: clic o Intro. Las teclas siguen
       llegando a juegos y motor; solo se anula la acción por defecto del navegador. */
    const espacioEnBoton = e => (e.key === ' ' || e.key === 'Spacebar') && e.target.closest &&
      e.target.closest('button,a[href],[role=button],input[type=button],input[type=submit],summary');
    ['keydown', 'keyup', 'keypress'].forEach(t => document.addEventListener(t, e => { if (espacioEnBoton(e)) e.preventDefault(); }, true));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { menuPerfiles(false); $('#aprMenu').hidden = true; }
      if (MECA.teclaJuego) { MECA.teclaJuego(e); return; }
      const M = MECA.motorActivo; const t = e.target;
      if (!M || !M.activo() || t.classList.contains('hid')) return;
      if (t.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=range]),textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (t.matches('button,a') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key.length === 1 || e.key === 'Dead') M.foco();
    });
    window.addEventListener('hashchange', ir);
    window.addEventListener('storage', () => { aplicarAjustes(); refrescarCabecera(); });
    if (MECA.fallosCarga) console.warn('Archivos no cargados:', MECA.fallosCarga);
    /* hola: al abrir la web con perfil, saludo según la hora antes de Inicio */
    const r0 = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (A.activo() && MECA.vistas.hola && ['', 'inicio', 'bienvenida', 'hola'].includes(r0) && !location.hash.includes('nuevo')) history.replaceState(null, '', '#/hola');
    ir();
  };

  /* Utilidades compartidas por las vistas */
  MECA.vistaUtil = {
    /* Escenario de escritura estándar: motor + teclado. Devuelve {motor, teclado, zona, res} */
    escenario(cont, opMotor, opTeclado = {}) {
      const S = A.ajustes();
      cont.innerHTML = `<div class="zona"></div><div class="resz"></div><div class="kbwrap${S.kb ? '' : ' nokb'}"><div class="kbz"></div></div>`;
      const teclado = MECA.Teclado(cont.querySelector('.kbz'), opTeclado);
      const zona = cont.querySelector('.zona');
      /* ancla del encaje: el título que va justo encima (si lo hay) o la zona del texto */
      let ant = cont.previousElementSibling;
      while (ant && !ant.offsetHeight) ant = ant.previousElementSibling;
      teclado.ponerAncla(() => ant && ant.classList.contains('titulo-texto') && ant.isConnected ? ant : (zona.offsetHeight ? zona : cont.querySelector('.resz')));
      if (window.ResizeObserver) new ResizeObserver(() => teclado.reencajar()).observe(zona);
      const motor = MECA.Motor(zona, Object.assign({ teclado }, opMotor));
      return { motor, teclado, zona: cont.querySelector('.zona'), res: cont.querySelector('.resz') };
    },
    mostrarResultado(esc, res, extra) {
      esc.zona.hidden = true;
      esc.res.innerHTML = MECA.motorUI.htmlResultado(res, extra);
      /* reacción del pulpo (js/mascota.js) */
      const reac = MECA.mascota ? MECA.mascota.reaccion(res) : '';
      if (reac) { const r = esc.res.querySelector('.res'); if (r) r.insertAdjacentHTML('afterbegin', reac); }
      MECA.motorUI.dibujarSpark(esc.res.querySelector('.spark'), res.secs);
      MECA.motorUI.enlazarResultado(esc.res, res);
      esc.teclado.calor();
      const b = esc.res.querySelector('.acts .btn'); b && b.focus();
      MECA.refrescarCabecera();
    },
    ocultarResultado(esc) { esc.zona.hidden = false; esc.res.innerHTML = ''; },
    chipsTemas(seleccion, conTodos = true) {
      const D = MECA.datos;
      return (conTodos ? `<button class="chip" data-tema="*" aria-pressed="${seleccion.length === 0}">Todos mezclados</button>` : '') +
        D.temas.filter(t => D.textos[t.id]).map(t => `<button class="chip" data-tema="${t.id}" aria-pressed="${seleccion.includes(t.id)}">${t.icono} ${U.esc(t.nombre)}</button>`).join('');
    }
  };
})();
