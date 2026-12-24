/* Bocadillo de Octavio en Inicio: un único mensaje que propone qué hacer.
   1) «Seguimos donde lo dejaste»: recuerda la última actividad del perfil (clave «ultima», se guarda
      al entrar en una lección, historia, nivel, texto o minijuego) y lleva directo allí.
   2) Un solo mini reto (una línea pequeña al pie) según tus estadísticas (clave «miniReto»). Cuando hay una sesión nueva que
      lo cumple, se marca hecho y sale otro distinto. «↻» lo cambia por otro.
   El objetivo de hoy va aparte, en la rueda de la derecha (MECA.metas.tarjetaHoy, js/vistas/inicio.js).
   Se desactiva en Perfil y ajustes (S.guia = false).
   Para quitarla: borra este archivo, su línea en js/datos.js y las llamadas a MECA.guia en
   js/vistas/inicio.js; borra también .g-* en css/app.css. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos;

  function datos() {
    const ses = A.sesiones(), S = A.ajustes();
    const med = MECA.estad.medibles(ses, 20);
    const ppm = med.length ? U.media(med.slice(-5).map(h => h.ppm)) : null;
    const prec = med.length ? U.media(med.slice(-10).map(h => h.prec)) : null;
    const L = MECA.iniciacion ? MECA.iniciacion.lista() : [];
    const pr = MECA.progreso ? MECA.progreso.get() : { lecciones: {}, historias: {}, intermedio: {}, avanzado: {} };
    const hechas = L.filter(l => pr.lecciones[l.id]).length;
    const tecnica = S.sabe === 'si' || (L.length && hechas >= L.length) || (ppm !== null && ppm >= 25 && S.sabe !== 'no');
    return { ses, S, med, ppm, prec, L, pr, hechas, tecnica };
  }

  /* ---------- 1) dónde lo dejaste ---------- */
  const lecNombre = l => l.repaso ? 'el ' + l.titulo.charAt(0).toLowerCase() + l.titulo.slice(1)
    : 'la lección de ' + (/^[A-ZÑ] [ye] /.test(l.titulo) || /^[¿¡]/.test(l.titulo) ? l.titulo.split(':')[0] : l.titulo.charAt(0).toLowerCase() + l.titulo.slice(1));
  const histAMedias = (pr, id) => { const h = (pr.historias || {})[id], H = D.historias[id]; return h && h.nodo && H && !(H.nodos[h.nodo] || {}).fin; };

  /* Al entrar en una actividad, se guarda como «última» del perfil */
  function anotar() {
    if (!A.activo()) return;
    const [r, id, x] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    let u = null;
    if (r === 'iniciacion' && id) u = { r, id };
    else if (r === 'practica' && id === 'historias' && x && D.historias[x]) u = { r: 'historias', id: x };
    else if ((r === 'intermedio' || r === 'avanzado') && id) u = { r, id };
    else if (r === 'practica' && id === 'texto' && D.textos) { const t = Object.values(D.textos).flat().find(t => t.id === x); if (t) u = { r, tema: t.tema }; }
    else if (r === 'juegos' && id && MECA.juegos && MECA.juegos.info[id] && id !== 'ritmo') u = { r, id };
    else if (['entrenar', 'fallos', 'libros'].includes(r)) u = { r };
    if (u) A.set('ultima', Object.assign(u, { f: Date.now(), dia: U.hoy() }));
  }
  window.addEventListener('hashchange', anotar);

  function cuando(dia) {
    const n = U.diasEntre(dia, U.hoy());
    return n <= 0 ? 'hace un rato' : n === 1 ? 'ayer' : n < 7 ? 'el ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date(dia + 'T12:00').getDay()] : `hace ${n} días`;
  }

  /* Sin «última» guardada (perfiles de antes de este cambio): se deduce de la lección a medias
     más reciente o de la última sesión del historial, lo que sea más nuevo */
  function deducir(d, EC) {
    const dia = t => { const x = new Date(t); return new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
    let u = null;
    for (let i = d.ses.length - 1; i >= 0 && !u; i--) {
      const h = d.ses[i];
      if (h.seccion === 'leccion' && h.modo === 'iniciacion' && h.textoId) u = { r: 'iniciacion', id: h.textoId };
      else if (h.seccion === 'historia' && D.historias[h.modo]) u = { r: 'historias', id: h.modo };
      else if (h.seccion === 'intermedio' || h.seccion === 'avanzado') u = { r: h.seccion, id: h.modo };
      else if (h.seccion === 'practica' && h.tema && D.textos[h.tema]) u = { r: 'practica', tema: h.tema };
      else if (h.seccion === 'juegos' && MECA.juegos && MECA.juegos.info[h.modo] && h.modo !== 'ritmo') u = { r: 'juegos', id: h.modo };
      else if (h.seccion === 'entreno') u = { r: 'entrenar' };
      else if (h.seccion === 'fallos') u = { r: 'fallos' };
      if (u) u.f = h.t;
    }
    const med = Object.entries(EC).sort((a, b) => (b[1].fecha || 0) - (a[1].fecha || 0))[0];
    if (med && (!u || (med[1].fecha || 0) > u.f)) u = { r: 'iniciacion', id: med[0], f: med[1].fecha || Date.now() };
    if (u) u.dia = dia(u.f);
    return u;
  }

  /* { txt, href, btn, tipo } */
  function seguir(d = datos()) {
    const EC0 = MECA.enCurso ? MECA.enCurso.todas() : {};
    const u = A.get('ultima', null) || deducir(d, EC0), sig = d.L.find(l => !d.pr.lecciones[l.id]);
    const EC = MECA.enCurso ? MECA.enCurso.todas() : {};
    if (u) {
      const c = cuando(u.dia);
      if (u.r === 'iniciacion') {
        const l = d.L.find(x => x.id === u.id);
        if (l && (!d.pr.lecciones[l.id] || EC[l.id])) return { tipo: 'leccion', txt: `Seguimos con ${lecNombre(l)} que dejamos ${c}.`, que: U.cap(lecNombre(l)), nota: `la dejamos ${c}`, href: '#/iniciacion/' + l.id, btn: 'Seguir la lección' };
        if (l && sig) return { tipo: 'leccion', txt: `${c === 'hace un rato' ? 'Acabas de terminar' : U.cap(c) + ' terminaste'} ${lecNombre(l)}. Seguimos con ${lecNombre(sig).replace('la lección de', 'la de')}.`, que: U.cap(lecNombre(sig)), nota: `${c === 'hace un rato' ? 'acabas de terminar' : c + ' terminaste'} ${lecNombre(l).replace('la lección de', 'la de')}`, href: '#/iniciacion/' + sig.id, btn: 'Empezar la lección' };
      }
      if (u.r === 'historias' && histAMedias(d.pr, u.id)) return { tipo: 'historia', txt: `Seguimos con la historia «${D.historias[u.id].titulo}» que dejamos ${c}.`, que: `La historia «${D.historias[u.id].titulo}»`, nota: `la dejamos ${c}`, href: '#/practica/historias/' + u.id, btn: 'Seguir la historia' };
      if (u.r === 'intermedio' || u.r === 'avanzado') {
        const nv = ((D.cursos[u.r] || {}).niveles || []).find(n => n.id === u.id);
        if (nv) return { tipo: u.r, txt: `Seguimos con «${nv.titulo}» de ${u.r === 'intermedio' ? 'Intermedio' : 'Avanzado'}, que dejamos ${c}.`, que: `«${nv.titulo}»`, nota: `${u.r === 'intermedio' ? 'Intermedio' : 'Avanzado'} · lo dejamos ${c}`, href: `#/${u.r}/${nv.id}`, btn: 'Seguir' };
      }
      if (u.r === 'practica' && MECA.gen) {
        const t = MECA.gen.elegirTexto([u.tema], '', []);
        if (t) return { tipo: 'texto', txt: `Seguimos con los textos de ${MECA.gen.nombreTema(u.tema)} que dejamos ${c}.`, que: `Textos de ${MECA.gen.nombreTema(u.tema)}`, nota: `los dejamos ${c}`, href: '#/practica/texto/' + t.id, btn: 'Seguir' };
      }
      if (u.r === 'juegos') { const j = MECA.juegos.info[u.id]; return { tipo: 'juego', txt: `${c === 'hace un rato' ? 'Hace un rato' : U.cap(c)} jugaste a ${j.nombre} ${j.icono || ''}. ¿Otra partida?`, tit: '¿Otra partida?', que: `${j.nombre} ${j.icono || ''}`.trim(), nota: `jugaste ${c}`, href: '#/juegos/' + u.id, btn: 'Jugar' }; }
      if (u.r === 'entrenar') return { tipo: 'entreno', txt: `Seguimos con el entrenamiento que dejamos ${c}.`, que: 'Tu entrenamiento', nota: `lo dejamos ${c}`, href: '#/entrenar', btn: 'Entrenar' };
      if (u.r === 'fallos') return { tipo: 'fallos', txt: `Seguimos repasando tus fallos, como ${c}.`, que: 'El repaso de tus fallos', nota: `lo dejamos ${c}`, href: '#/fallos', btn: 'Repasar' };
      if (u.r === 'libros') return { tipo: 'libro', txt: `Seguimos con tu libro donde lo dejamos ${c}.`, que: 'Tu libro', nota: `lo dejamos ${c}`, href: '#/libros', btn: 'Seguir leyendo' };
    }
    /* sin «última» guardada: lección a medias más reciente, la siguiente lección o una historia */
    const med = Object.entries(EC).sort((a, b) => (b[1].fecha || 0) > (a[1].fecha || 0) ? 1 : -1)[0];
    const lm = med && d.L.find(l => l.id === med[0]);
    if (lm) return { tipo: 'leccion', txt: `Seguimos con ${lecNombre(lm)} que dejamos a medias.`, que: U.cap(lecNombre(lm)), nota: 'la dejamos a medias', href: '#/iniciacion/' + lm.id, btn: 'Seguir la lección' };
    if (sig && !d.tecnica) return { tipo: 'leccion', txt: d.hechas ? `Seguimos con ${lecNombre(sig)}.` : `Empezamos por ${lecNombre(sig).replace(/^la lección de /, '')}: cada dedo a su tecla.`, tit: d.hechas ? '' : '¡Empezamos!', que: d.hechas ? U.cap(lecNombre(sig)) : 'Tu primera lección: ' + lecNombre(sig).replace(/^la lección de /, ''), nota: d.hechas ? 'la siguiente' : 'cada dedo a su tecla', href: '#/iniciacion/' + sig.id, btn: d.hechas ? 'Seguir' : 'Empezar' };
    const h = Object.keys(d.pr.historias || {}).find(id => histAMedias(d.pr, id));
    if (h) return { tipo: 'historia', txt: `Tienes «${D.historias[h].titulo}» a medias. ¿Vemos cómo sigue?`, que: `La historia «${D.historias[h].titulo}»`, nota: 'a medias', href: '#/practica/historias/' + h, btn: 'Seguir la historia' };
    if (d.S.sabe === 'algo') return { tipo: 'intermedio', txt: 'Seguimos en Intermedio, por donde ibas.', que: 'Intermedio', nota: 'por donde ibas', href: '#/intermedio', btn: 'Seguir' };
    return { tipo: 'texto', txt: '¿Empezamos con un texto de tus temas?', tit: '¿Empezamos?', que: 'Un texto de tus temas', nota: '', href: '#/practica', btn: 'Practicar' };
  }

  /* ---------- 2) un mini reto ---------- */
  /* Cada reto: { id, txt, href, btn, sec, modo?, prec?, ppm? }: se cumple con una sesión nueva de esa sección (y ese juego, precisión o ppm) */
  function candidatos(d, tipoSeguir) {
    const out = [], g = MECA.gen;
    const texto = temas => g && g.elegirTexto(temas, '', []);
    if (d.tecnica && g) {
      const temas = g.temasDeGustos(), tema = U.pick(temas), t = texto([tema]);
      if (t && tipoSeguir !== 'texto') out.push({ id: 'tema', txt: `¿Qué tal si probamos un texto de ${g.nombreTema(tema)}?`, href: '#/practica/texto/' + t.id, btn: '¡Vamos!', sec: 'practica' });
      const deb = MECA.estad.debiles(1).filter(x => x.r > .06)[0];
      if (deb) out.push({ id: 'fallos', txt: `La «${deb.c}» se te resiste. ¿La domamos en cinco minutos?`, href: '#/fallos', btn: 'Repasar', sec: 'fallos' });
      if (d.prec !== null && d.prec < 97 && t) out.push({ id: 'precision', txt: 'Sin prisa: ¿un texto con un 97 % de aciertos o más?', href: '#/practica/texto/' + (texto(temas) || t).id, btn: 'Acepto', sec: 'practica', prec: 97 });
      if (d.ppm) { const m = Math.round(d.ppm) + 2; out.push({ id: 'ppm', txt: `¿Superas las ${m} ppm en un examen de 1 minuto?`, href: '#/practica/examen', btn: 'Probar', sec: 'examen', ppm: m }); }
      const ultEx = d.ses.filter(h => h.seccion === 'examen').pop();
      if (!ultEx || U.diasEntre(ultEx.dia, U.hoy()) >= 7) out.push({ id: 'examen', txt: ultEx ? `Hace ${U.diasEntre(ultEx.dia, U.hoy())} días de tu último examen. ¿Vemos cuánto has mejorado?` : '¿Un examen de 1 minuto para saber tu punto de partida?', href: '#/practica/examen', btn: 'Hacer examen', sec: 'examen' });
      const hs = Object.keys(D.historias || {}), hn = hs.find(id => histAMedias(d.pr, id)) || hs.find(id => !(d.pr.historias || {})[id]);
      if (hn && tipoSeguir !== 'historia') out.push({ id: 'historia', txt: `¿Y si escribes la historia «${D.historias[hn].titulo}»? Tú decides cómo sigue.`, href: '#/practica/historias/' + hn, btn: 'Leer y escribir', sec: 'historia' });
      if (MECA.vistas.entrenar && tipoSeguir !== 'entreno') out.push({ id: 'entrenar', txt: '¿15 minutos de entrenamiento con tu tecla más floja?', href: '#/entrenar', btn: 'Entrenar', sec: 'entreno' });
    }
    /* minijuegos: valen para todos y van rotando */
    const J = (MECA.juegos && MECA.juegos.info) || {};
    Object.keys(J).filter(id => MECA.juegos[id] && !['ritmo', 'carriles', 'escalada'].includes(id) && (d.tecnica || id !== 'sprint') && !(MECA.iniciacion && MECA.iniciacion.principiante && MECA.iniciacion.principiante() && MECA.iniciacion.nivelJuego(id) > 1)).forEach(id =>
      out.push({ id: 'j-' + id, txt: `¿Echamos una partida a ${J[id].nombre} ${J[id].icono || ''}?${d.tecnica ? '' : ' Solo con las letras que ya sabes.'}`, href: '#/juegos/' + id, btn: 'Jugar', sec: 'juegos', modo: id }));
    return out;
  }

  /* Devuelve { r: reto, cumplido: id del que acaba de cumplirse o null, reciente: se cumplió uno hace < 5 min } */
  function reto(d = datos(), tipoSeguir = '', cambiar = false) {
    const st = A.get('miniReto', null) || { hechos: {} }; st.hechos = st.hechos || {};
    const lista = candidatos(d, tipoSeguir);
    const cumple = h => h.t > st.desde && h.seccion === st.sec && (!st.modo || h.modo === st.modo) && (!st.prec || h.prec >= st.prec) && (!st.ppm || h.ppm >= st.ppm);
    let actual = st.id && lista.find(c => c.id === st.id), cumplido = null;
    if (st.id && st.sec && d.ses.some(cumple)) { st.hechos[st.id] = U.hoy(); cumplido = st.id; st.okF = Date.now(); actual = null; }
    if (cambiar) st.okF = 0;
    if (cambiar && actual) { st.hechos[actual.id] = U.hoy(); actual = null; }
    if (actual) { actual.href = st.href || actual.href; actual.txt = st.txt || actual.txt; }
    else {
      const libre = c => !st.hechos[c.id] || U.diasEntre(st.hechos[c.id], U.hoy()) >= 3;
      const op = lista.filter(c => libre(c) && c.id !== st.id);
      actual = op[0] || lista.filter(c => c.id !== st.id)[0] || lista[0] || null;
      if (actual) Object.assign(st, { id: actual.id, desde: Date.now(), href: actual.href, txt: actual.txt, sec: actual.sec, modo: actual.modo || null, prec: actual.prec || null, ppm: actual.ppm || null });
    }
    A.set('miniReto', st);
    return { r: actual, cumplido, reciente: Date.now() - (st.okF || 0) < 5 * 6e4 };
  }

  /* ---------- bocadillo ---------- */
  /* El mini reto es una sola línea pequeña al pie del bocadillo: lo importante es «Seguimos donde lo dejamos» */
  function htmlReto(r, cumplido) {
    if (!r) return '';
    return `<p class="g-fila g-reto">${cumplido ? '<b class="g-ok">✓ ¡Reto cumplido!</b> Otro:' : '<span class="g-et">🎯 Mini reto</span>'} <a class="g-rt" href="${r.href}">${U.esc(r.txt)}</a><button type="button" class="g-otro" title="Otro reto" aria-label="Otro reto">↻</button></p>`;
  }
  function bocadillo(frase) {
    const S = A.ajustes();
    if (S.guia === false) return frase ? `<p class="mute">${U.esc(frase)}</p>` : '';
    const d = datos(), s = seguir(d), { r, cumplido, reciente } = reto(d, s.tipo);
    if (cumplido) setTimeout(() => U.aviso('🎯 ¡Mini reto cumplido!'), 300);
    const tit = s.tit || 'Seguimos donde lo dejamos';
    return `<div class="guia-b" data-tipo="${s.tipo}">
      <div class="g-seguir"><div class="g-txt"><h2 class="g-tit">${U.esc(tit)}</h2>
        <p class="g-que" title="${U.esc(s.txt)}"><b>${U.esc(s.que || s.txt)}</b>${s.nota ? ` <span class="g-nota">· ${U.esc(s.nota)}</span>` : ''}</p></div>
        <a class="btn grande g-ir" href="${s.href}">▶ ${/^Empez/.test(s.btn) ? 'Empezar' : /^Jugar/.test(s.btn) ? 'Jugar' : 'Continuar'}</a></div>
      <div class="g-r">${htmlReto(r, reciente)}</div></div>`;
  }
  function enlazar(root) {
    const b = root.querySelector('.guia-b'); if (!b) return;
    b.onclick = e => {
      if (!e.target.closest('.g-otro')) return;
      const { r } = reto(datos(), b.dataset.tipo, true);
      b.querySelector('.g-r').innerHTML = htmlReto(r, null);
    };
  }

  MECA.guia = { seguir, reto, candidatos, bocadillo, enlazar, anotar };
})();
