/* Bienvenida de vuelta: al abrir la web con un perfil ya guardado se saluda según la hora
   («Buenas noches, Nombre») con tu pulpo, y de aquí se pasa a Inicio o se sigue donde lo dejaste.
   Para quitarla: borra este archivo, su línea en js/datos.js y el bloque «hola» de MECA.arrancar. */
(function () {
  const U = MECA.util, A = MECA.alm;

  function saludo(h = new Date().getHours()) {
    return h >= 6 && h < 14 ? 'Buenos días' : h >= 14 && h < 21 ? 'Buenas tardes' : 'Buenas noches';
  }
  /* Qué toca hoy: la siguiente lección, una historia a medias o practicar */
  function sugerencia() {
    const pr = MECA.progreso ? MECA.progreso.get() : { lecciones: {}, historias: {} };
    const S = A.ajustes();
    const lec = MECA.iniciacion ? MECA.iniciacion.lista() : [];
    const sig = lec.find(l => !pr.lecciones[l.id]);
    const hist = Object.entries(pr.historias || {}).find(([id, h]) => h.nodo && MECA.datos.historias[id] && !(MECA.datos.historias[id].nodos[h.nodo] || {}).fin);
    if (sig && (S.sabe === 'no' || Object.keys(pr.lecciones).length)) return { href: '#/iniciacion/' + sig.id, txt: `Seguir con ${sig.titulo}` };
    if (hist) return { href: '#/practica/historias/' + hist[0], txt: `Seguir la historia «${MECA.datos.historias[hist[0]].titulo}»` };
    if (S.sabe === 'algo') return { href: '#/intermedio', txt: 'Seguir en Intermedio' };
    return { href: '#/practica', txt: 'Practicar con un texto' };
  }
  function frase(ses) {
    const hoy = MECA.estad.segundosDia(U.hoy(), ses), racha = MECA.estad.racha(ses);
    if (!ses.length) return 'Tu pulpo está listo para su primera sesión.';
    if (hoy >= 60) return `Hoy ya llevas ${U.minutos(hoy)} de práctica. ¡Vas muy bien!`;
    if (racha >= 2) return `Llevas ${racha} días seguidos practicando. ¡A por uno más!`;
    const ult = ses[ses.length - 1];
    return `La última vez escribiste a ${ult.ppm} ppm con un ${U.num(ult.prec, 0)}% de precisión.`;
  }

  MECA.vistas.hola = {
    titulo: 'Hola',
    render(main) {
      const p = A.activo(), P = A.perfiles(), ses = A.sesiones();
      const sug = sugerencia();
      const otros = P.lista.filter(x => x.id !== p.id);
      main.innerHTML = `<section class="band oscuro mar hola"><div class="wrap">
        <h1 class="hola-tit">${saludo()}, ${U.esc(p.nombre)}</h1>
        <p class="hola-sub">${U.esc((() => { const e = MECA.mascota ? MECA.mascota.estado(ses) : null; return e && ['sucio', 'dormido', 'fiesta', 'triste', 'contento'].includes(e.clave) ? e.frase : frase(ses); })())}</p>
        ${MECA.avatar ? MECA.avatar.tarjeta(p.nombre) : MECA.pulpo({ animo: 'feliz', clase: 'bota' })}
        <div class="acts hola-acts"><a class="btn" href="#/inicio" id="holaEntrar">Entrar (Intro)</a><a class="btn alt" href="${sug.href}">${U.esc(sug.txt)}</a></div>
        ${otros.length ? `<p class="mute hola-otros">¿No eres ${U.esc(p.nombre)}? ${otros.map(x => `<button class="btn alt peq" data-cambiar="${x.id}">Soy ${U.esc(x.nombre)}</button>`).join(' ')} <a class="btn alt peq" href="#/bienvenida/nuevo">＋ Nuevo perfil</a></p>` : `<p class="mute hola-otros">¿Eres otra persona? <a href="#/bienvenida/nuevo">Crea tu propio perfil</a>.</p>`}
      </div></section>`;
      if (MECA.mascota) MECA.mascota.enlazar(main);
      U.$('#holaEntrar', main).focus({ preventScroll: true });
      main.querySelectorAll('[data-cambiar]').forEach(b => b.onclick = () => { A.cambiar(b.dataset.cambiar); MECA.aplicarAjustes(); MECA.ir(); });
    }
  };
  MECA.hola = { saludo, sugerencia };
})();
