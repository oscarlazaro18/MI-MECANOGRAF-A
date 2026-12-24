/* Reto del día: cada día toca un reto distinto (el mismo para todo el día), se comprueba con
   lo que ya se guarda (sesiones de hoy) y al superarlo da experiencia extra a tu pulpo.
   Para quitarlo: borra este archivo, su línea en js/datos.js y las llamadas a MECA.retos
   (todas comprueban que exista). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const XP_RETO = 50;
  const JUEGOS = ['burbujas', 'cangrejos', 'memoria', 'eco', 'pesca', 'sprint'];

  /* número estable a partir de la fecha (mismo reto todo el día) */
  const semilla = dia => [...dia].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

  function reto(dia = U.hoy()) {
    const ses = A.sesiones(), hoy = ses.filter(s => s.dia === dia), n = semilla(dia);
    const largas = MECA.validez.filtrar(ses, 'marca').filter(s => s.dia !== dia).slice(-20);
    const media = largas.length >= 5 ? Math.round(U.media(largas.map(s => s.ppm))) : 0;
    const tipos = ['juego', 'minutos', 'examen', 'ppm', 'historia', 'leccion', 'textos'];
    let t = tipos[n % tipos.length];
    if (t === 'ppm' && !media) t = 'minutos';
    switch (t) {
      case 'juego': {
        /* quien empieza solo recibe retos de minijuegos fáciles */
        const I = MECA.iniciacion, lista = I && I.principiante && I.principiante() ? JUEGOS.filter(x => I.nivelJuego(x) <= 1) : JUEGOS;
        const j = lista[(n >>> 3) % lista.length], inf = (MECA.juegos && MECA.juegos.info && MECA.juegos.info[j]) || { nombre: j };
        const v = hoy.filter(s => s.seccion === 'juegos' && s.modo === j).length;
        return { t, txt: `Juega 2 partidas de ${inf.nombre}`, v, meta: 2, href: '#/juegos/' + j };
      }
      case 'minutos': { const v = Math.floor(MECA.estad.segundosDia(dia, ses) / 60); return { t, txt: 'Practica 10 minutos hoy', v, meta: 10, href: '#/practica', unidad: 'min' }; }
      case 'examen': { const v = hoy.some(s => s.seccion === 'examen' && s.prec >= 95) ? 1 : 0; return { t, txt: 'Haz un examen con un 95% de precisión o más', v, meta: 1, href: '#/practica/examen' }; }
      case 'ppm': { const obj = media + 2; const v = MECA.validez.mejor(hoy).ppm || 0; return { t, txt: `Supera tu media: una sesión de 1 minuto o más a ${obj} ppm`, v: Math.min(v, obj), meta: obj, href: '#/practica/examen', unidad: 'ppm' }; }
      case 'historia': { const v = hoy.filter(s => s.seccion === 'historia').length; return { t, txt: 'Escribe 2 tramos de una historia', v, meta: 2, href: '#/practica/historias' }; }
      case 'leccion': { const v = hoy.filter(s => ['leccion', 'intermedio', 'avanzado'].includes(s.seccion)).length; return { t, txt: 'Haz 3 ejercicios de Aprender (lecciones o niveles)', v, meta: 3, href: '#/iniciacion' }; }
      default: { const v = hoy.filter(s => s.seccion === 'practica').length; return { t: 'textos', txt: 'Haz 3 ejercicios en Práctica', v, meta: 3, href: '#/practica' }; }
    }
  }
  const hechos = () => A.get('retos', { hechos: [] }).hechos || [];

  /* Si el reto de hoy está cumplido y aún no se había apuntado, se apunta y avisa */
  function comprobar() {
    if (!A.activo()) return false;
    const dia = U.hoy(), r = reto(dia), h = hechos();
    if (r.v >= r.meta && !h.includes(dia)) {
      h.push(dia); A.set('retos', { hechos: h.slice(-400) });
      U.aviso(`¡Reto del día superado! +${XP_RETO} XP para tu pulpo.`);
      return true;
    }
    return false;
  }

  function panel() {
    const r = reto(), hecho = hechos().includes(U.hoy()) || r.v >= r.meta;
    const pct = Math.min(1, r.v / r.meta);
    return `<div class="panel reto"><h3>Reto del día ${hecho ? '✅' : ''}</h3><p>${U.esc(r.txt)}</p>
      <div class="xpbar"><i style="width:${(pct * 100).toFixed(0)}%"></i></div>
      <p class="mute">${hecho ? `¡Superado! +${XP_RETO} XP. Mañana habrá otro.` : `${r.v} de ${r.meta}${r.unidad ? ' ' + r.unidad : ''} · premio: ${XP_RETO} XP`}</p>
      ${hecho ? '' : `<a class="btn alt peq" href="${r.href}">Ir al reto</a>`}</div>`;
  }

  MECA.retos = { reto, comprobar, panel, hechos, XP_RETO };
})();
