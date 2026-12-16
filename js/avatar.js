/* Tu pulpo: experiencia (XP), nivel, título y objetos desbloqueables para personalizarlo.
   La experiencia se calcula a partir de lo que ya está guardado (sesiones, lecciones, niveles,
   finales de historias y partidas), así que cuenta también lo practicado antes de existir.
   Lo que se guarda aparte (clave «avatar» del perfil): lo que lleva puesto y lo ya desbloqueado.
   Para quitar esta función: borra este archivo, data/avatar.js y sus líneas en js/datos.js,
   data/indice.js y las llamadas a MECA.avatar (todas comprueban que exista). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const cfg = () => MECA.datos.config.avatar || { paso: 150, xp: {}, titulos: [[1, '']], colores: [], gorros: [], gafas: [], cuello: [] };
  const TIPOS = { colores: 'Color', gorros: 'Gorro', gafas: 'Gafas', cuello: 'Complemento' };

  /* ---------- dibujos (coordenadas del SVG del pulpo: 200 × 196, cabeza centrada en 100,76) ---------- */
  const DIBUJO = {
    gorros: {
      gorra: c => `<path d="M48 52 C48 6 152 6 152 52 Z" fill="${c}"/><path d="M144 46 C166 38 188 44 192 54 C172 58 154 57 142 54 Z" fill="${c}" opacity=".85"/><circle cx="100" cy="13" r="5" fill="#fff" opacity=".7"/><path d="M48 52 h104" stroke="#000" stroke-opacity=".18" stroke-width="4"/>`,
      lana: () => `<path d="M46 54 C46 0 154 0 154 54 Z" fill="#3c7bd9"/><rect x="42" y="44" width="116" height="16" rx="8" fill="#2a5fae"/>${[54, 70, 86, 102, 118, 134, 150].map(x => `<path d="M${x} 46 v12" stroke="#4d8de8" stroke-width="3"/>`).join('')}<circle cx="100" cy="2" r="12" fill="#f4f1ea"/>`,
      auriculares: () => `<path d="M36 80 C36 -4 164 -4 164 80" fill="none" stroke="#2b2e36" stroke-width="9" stroke-linecap="round"/><rect x="24" y="62" width="22" height="36" rx="10" fill="#f0532d"/><rect x="154" y="62" width="22" height="36" rx="10" fill="#f0532d"/>`,
      boina: () => `<ellipse cx="94" cy="28" rx="60" ry="18" fill="#2f3340" transform="rotate(-8 94 28)"/><rect x="92" y="4" width="6" height="10" rx="3" fill="#2f3340"/>`,
      explorador: () => `<ellipse cx="100" cy="42" rx="82" ry="13" fill="#c9a26b"/><path d="M62 42 C62 2 138 2 138 42 Z" fill="#d8b47c"/><rect x="62" y="30" width="76" height="9" fill="#7a5a32"/>`,
      fiesta: () => `<path d="M74 30 L100 -36 L126 30 Z" fill="#7bd389"/><path d="M84 6 L116 10 M80 18 L121 22 M92 -14 L109 -11" stroke="#f4c24f" stroke-width="5"/><circle cx="100" cy="-38" r="8" fill="#e85d75"/>`,
      visera: () => `<path d="M44 40 Q100 22 156 40 L156 52 Q100 36 44 52 Z" fill="#fff"/><path d="M118 46 C150 40 182 46 188 56 C164 60 138 58 118 52 Z" fill="#4fb3e8"/>`,
      flor: () => `<path d="M42 56 C46 6 154 6 158 56" fill="none" stroke="#e85d75" stroke-width="6"/><g transform="translate(140 22)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-11" rx="7" ry="11" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#f4c24f"/></g>`,
      cocinero: () => `<rect x="58" y="22" width="84" height="22" rx="4" fill="#fff"/><circle cx="72" cy="12" r="18" fill="#fff"/><circle cx="100" cy="2" r="22" fill="#fff"/><circle cx="128" cy="12" r="18" fill="#fff"/><path d="M58 38 h84" stroke="#ddd" stroke-width="3"/>`,
      marinero: () => `<path d="M52 46 C56 14 144 14 148 46 Z" fill="#fbfaf6"/><rect x="48" y="40" width="104" height="12" rx="6" fill="#2d5fb8"/><path d="M146 46 l16 10 l-4 -14 Z" fill="#2d5fb8"/><circle cx="100" cy="16" r="6" fill="#e85d75"/>`,
      pirata: () => `<path d="M34 50 Q100 -16 166 50 Q100 30 34 50 Z" fill="#26282f"/><path d="M40 48 Q100 32 160 48" fill="none" stroke="#f4c24f" stroke-width="4"/><circle cx="100" cy="22" r="8" fill="#fbfaf6"/><path d="M93 32 l14 6 M107 32 l-14 6" stroke="#fbfaf6" stroke-width="3"/>`,
      coral: () => `<g fill="#f0607a">${[[64, 40, -18], [82, 30, -8], [100, 24, 0], [118, 30, 8], [136, 40, 18]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-4" y="-22" width="8" height="26" rx="4"/><rect x="-14" y="-16" width="7" height="14" rx="3.5"/><rect x="7" y="-12" width="7" height="12" rx="3.5"/></g>`).join('')}</g><path d="M56 46 Q100 30 144 46" fill="none" stroke="#c94770" stroke-width="7" stroke-linecap="round"/>`,
      corona: () => `<path d="M60 36 L66 -2 L84 20 L100 -10 L116 20 L134 -2 L140 36 Z" fill="#f4c24f" stroke="#c99420" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="22" r="6" fill="#e85d75"/><circle cx="78" cy="26" r="4" fill="#4fb3e8"/><circle cx="122" cy="26" r="4" fill="#7bd389"/>`
    },
    gafas: {
      redondas: () => `<g fill="none" stroke="#2b2e36" stroke-width="4"><circle cx="80" cy="83" r="17"/><circle cx="120" cy="83" r="17"/><path d="M97 81 q3 -4 6 0"/><path d="M63 80 l-18 -6 M137 80 l18 -6"/></g>`,
      sol: () => `<g><rect x="60" y="70" width="36" height="26" rx="10" fill="#1c1f26" opacity=".9"/><rect x="104" y="70" width="36" height="26" rx="10" fill="#1c1f26" opacity=".9"/><path d="M96 78 h8 M60 76 l-16 -4 M140 76 l16 -4" stroke="#1c1f26" stroke-width="4"/><path d="M66 76 l8 -2" stroke="#fff" stroke-width="3" opacity=".6"/></g>`,
      corazon: () => `<g fill="#e85d75" opacity=".9">${[80, 120].map(x => `<path d="M${x} 98 C${x - 26} 82 ${x - 16} 64 ${x} 74 C${x + 16} 64 ${x + 26} 82 ${x} 98 Z"/>`).join('')}</g><path d="M96 80 h8" stroke="#e85d75" stroke-width="4"/>`,
      bucear: () => `<path d="M40 80 h120" stroke="#2b2e36" stroke-width="7"/><rect x="58" y="64" width="84" height="38" rx="16" fill="#9fe0f5" fill-opacity=".45" stroke="#f0532d" stroke-width="6"/>`,
      aviador: () => `<path d="M40 78 h120" stroke="#7a5a32" stroke-width="7"/><g fill="#9fd3f0" fill-opacity=".55" stroke="#c99420" stroke-width="5"><circle cx="80" cy="82" r="16"/><circle cx="120" cy="82" r="16"/></g><path d="M74 76 l6 -3 M114 76 l6 -3" stroke="#fff" stroke-width="3"/>`,
      estrellas: () => `${[80, 120].map(x => `<path d="M${x} 64 l5.5 11 l12 1.5 l-9 8.5 l2.5 12 l-11 -6 l-11 6 l2.5 -12 l-9 -8.5 l12 -1.5 Z" fill="#f4c24f" fill-opacity=".85" stroke="#d6246e" stroke-width="3" stroke-linejoin="round"/>`).join('')}<path d="M96 82 h8" stroke="#d6246e" stroke-width="4"/>`,
      monoculo: () => `<circle cx="120" cy="83" r="17" fill="none" stroke="#c99420" stroke-width="4"/><path d="M134 94 C140 120 130 130 124 140" fill="none" stroke="#c99420" stroke-width="2"/>`
    },
    cuello: {
      panuelo: () => `<path d="M64 118 Q100 134 136 118 L100 150 Z" fill="#e85d75"/><circle cx="92" cy="128" r="2.5" fill="#fff"/><circle cx="106" cy="134" r="2.5" fill="#fff"/>`,
      pajarita: () => `<path d="M100 128 L78 116 L78 140 Z M100 128 L122 116 L122 140 Z" fill="#2b2e36"/><circle cx="100" cy="128" r="6" fill="#3d414c"/>`,
      bufanda: () => `<path d="M50 112 Q100 136 150 112 L150 126 Q100 150 50 126 Z" fill="#d6246e"/><path d="M118 128 l8 34 l16 -4 l-8 -34 Z" fill="#b81d5c"/><path d="M70 122 v12 M90 126 v14 M110 126 v14 M130 122 v12" stroke="#fff" stroke-opacity=".35" stroke-width="4"/>`,
      medalla: () => `<path d="M84 116 L100 140 L116 116" fill="none" stroke="#2d6cf0" stroke-width="7"/><circle cx="100" cy="146" r="11" fill="#f4c24f" stroke="#c99420" stroke-width="3"/><path d="M100 140 l2 5 h5 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 h5 Z" fill="#c99420"/>`,
      perlas: () => `<g fill="#fbf8f0" stroke="#d9d3c3" stroke-width="1">${Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.15 + 0.7 * i / 10); return `<circle cx="${(100 - 46 * Math.cos(a)).toFixed(1)}" cy="${(110 + 18 * Math.sin(a)).toFixed(1)}" r="5"/>`; }).join('')}</g>`,
      estrella: () => `<path d="M100 118 l5 11 l12 1 l-9 8 l3 12 l-11 -6 l-11 6 l3 -12 l-9 -8 l12 -1 Z" fill="#f2789a" stroke="#c94770" stroke-width="2" stroke-linejoin="round"/><circle cx="97" cy="133" r="1.6" fill="#fff"/><circle cx="104" cy="131" r="1.6" fill="#fff"/>`,
      caracola: () => `<path d="M70 114 Q100 132 130 114" fill="none" stroke="#7a5a32" stroke-width="3"/><path d="M100 128 C88 130 86 146 100 152 C114 146 112 130 100 128 Z" fill="#f6d7b8" stroke="#d29b6a" stroke-width="2"/><path d="M100 131 v18 M94 134 l3 14 M106 134 l-3 14" stroke="#d29b6a" stroke-width="1.5"/>`,
      ancla: () => `<path d="M76 114 Q100 130 124 114" fill="none" stroke="#c99420" stroke-width="3"/><g fill="none" stroke="#e8b730" stroke-width="4" stroke-linecap="round"><circle cx="100" cy="130" r="4"/><path d="M100 134 v20 M92 140 h16 M88 148 q12 10 24 0"/></g>`,
      salvavidas: () => `<ellipse cx="100" cy="128" rx="44" ry="14" fill="none" stroke="#fbfaf6" stroke-width="12"/><ellipse cx="100" cy="128" rx="44" ry="14" fill="none" stroke="#f0532d" stroke-width="12" stroke-dasharray="17 26"/>`,
      cohete: () => `<g transform="translate(100 130) rotate(-30)"><path d="M0 -16 C8 -8 8 6 5 12 h-10 C-8 6 -8 -8 0 -16 Z" fill="#f4f1ea"/><circle cy="-3" r="3.5" fill="#4fb3e8"/><path d="M-5 12 l-6 6 l2 -10 M5 12 l6 6 l-2 -10" fill="#f0532d"/><path d="M-3 13 l3 8 l3 -8" fill="#f4c24f"/></g>`
    }
  };

  /* ---------- experiencia ---------- */
  function rachaMaxima(ses) {
    const dias = [...new Set(ses.map(s => s.dia))].sort();
    let max = 0, cur = 0, prev = null;
    dias.forEach(d => { cur = prev && U.sumarDias(prev, 1) === d ? cur + 1 : 1; max = Math.max(max, cur); prev = d; });
    return max;
  }
  function hechos() {
    const ses = A.sesiones(), pr = MECA.progreso ? MECA.progreso.get() : { lecciones: {}, intermedio: {}, avanzado: {}, historias: {} };
    const C = MECA.datos.cursos;
    const lecs = Object.values(pr.lecciones || {});
    let aprobados = 0, niveles = 0;
    ['intermedio', 'avanzado'].forEach(cid => Object.entries(pr[cid] || {}).forEach(([nid, e]) => {
      aprobados += e.aprobados || 0;
      const nv = (C[cid]?.niveles || []).find(n => n.id === nid);
      if (nv && e.aprobados >= nv.ejercicios) niveles++;
    }));
    const finales = Object.values(pr.historias || {}).reduce((s, h) => s + (h.finales || []).length, 0);
    const juegos = A.get('juegos', { partidas: 0 });
    return {
      chars: ses.reduce((s, x) => s + (x.chars || 0), 0),
      lecciones: lecs.length, estrellas: lecs.reduce((s, l) => s + (l.estrellas || 0), 0), estrellas3: lecs.filter(l => l.estrellas >= 3).length,
      aprobados, niveles, finales, partidas: juegos.partidas || 0,
      racha: rachaMaxima(ses),
      ppm: MECA.validez.mejor(ses).ppm || 0,
      retos: MECA.retos ? MECA.retos.hechos().length : 0
    };
  }
  function xpDe(h) {
    const X = Object.assign({ cadaCaracteres: 10, leccion: 25, estrella: 25, ejercicioAprobado: 30, nivelSuperado: 100, final: 60, partida: 8 }, cfg().xp);
    return Math.floor(h.chars / X.cadaCaracteres) + h.lecciones * X.leccion + h.estrellas * X.estrella +
      h.aprobados * X.ejercicioAprobado + h.niveles * X.nivelSuperado + h.finales * X.final + h.partidas * X.partida + (h.retos || 0) * (MECA.retos ? MECA.retos.XP_RETO : 0) +
      (MECA.metas ? MECA.metas.xpGanada() : 0) + (MECA.mascota ? MECA.mascota.xpGanada() : 0);
  }
  /* XP acumulada para llegar al nivel n (nivel 1 = 0) */
  const umbral = n => cfg().paso * n * (n - 1) / 2;
  function nivelDe(xp) {
    let n = 1; while (umbral(n + 1) <= xp) n++;
    const desde = umbral(n), hasta = umbral(n + 1);
    const titulo = cfg().titulos.filter(t => t[0] <= n).pop()?.[1] || '';
    return { n, xp, desde, hasta, falta: hasta - xp, pct: (xp - desde) / (hasta - desde), titulo };
  }

  /* ---------- objetos ---------- */
  const REQ_TXT = {
    nivel: n => `Llega al nivel ${n}`, lecciones: n => `Completa ${n} lecciones de Iniciación`, estrellas3: n => `Saca 3 estrellas en ${n} lecciones`,
    niveles: n => `Supera ${n} niveles de Intermedio o Avanzado`, finales: n => `Descubre ${n} ${n === 1 ? 'final' : 'finales'} de Historias`,
    racha: n => `Practica ${n} días seguidos`, ppm: n => `Escribe 1 minuto a ${n} ppm con 90% de precisión`, juegos: n => `Juega ${n} partidas en Minijuegos`, retos: n => `Supera ${n} retos del día`
  };
  function cumple(req, h, nv) {
    if (!req) return true;
    const [k, v] = Object.entries(req)[0];
    const val = k === 'nivel' ? nv.n : k === 'juegos' ? h.partidas : h[k];
    return (val || 0) >= v;
  }
  function todos() { const c = cfg(); return Object.keys(TIPOS).flatMap(t => (c[t] || []).map(o => Object.assign({ tipo: t }, o))); }
  const clave = o => o.tipo + ':' + o.id;

  /* ---------- premios de racha ---------- */
  const deRacha = () => todos().filter(o => o.req && o.req.racha).sort((a, b) => a.req.racha - b.req.racha);
  function infoRacha(h) {
    const actual = MECA.estad ? MECA.estad.racha() : 0, mejor = h.racha;
    const sig = deRacha().find(o => o.req.racha > mejor);
    return { actual, mejor, sig, falta: sig ? sig.req.racha - Math.max(actual, 0) : 0 };
  }

  function estado() {
    const h = hechos(), xp = xpDe(h), nv = nivelDe(xp);
    const guard = Object.assign({ color: 'naranja', gorros: null, gafas: null, cuello: null, desbloq: [], nivelVisto: 1 }, A.get('avatar', {}));
    const libres = new Set(guard.desbloq);
    todos().forEach(o => { if (cumple(o.req, h, nv)) libres.add(clave(o)); });
    return { h, nv, guard, libres };
  }
  /* Comprueba si hay nivel u objetos nuevos y avisa. Se llama al refrescar la cabecera. */
  function comprobar() {
    if (!A.activo()) return;
    const { nv, guard, libres } = estado();
    const nuevos = todos().filter(o => o.req && libres.has(clave(o)) && !guard.desbloq.includes(clave(o)));
    const primeraVez = !A.get('avatar', null);
    const subio = nv.n > guard.nivelVisto;
    guard.desbloq = [...libres]; guard.nivelVisto = Math.max(guard.nivelVisto, nv.n);
    A.set('avatar', guard);
    if (primeraVez) return; /* al estrenar la función no se avisa de lo ya conseguido */
    if (!subio && !nuevos.length) return;
    const rach = nuevos.filter(o => o.req.racha), otros = nuevos.filter(o => !o.req.racha);
    const lineas = [];
    if (rach.length) lineas.push(`🔥 Premio de racha: ${rach.map(o => o.nombre).join(', ')}.`);
    if (otros.length) lineas.push(`Nuevo para tu pulpo: ${otros.map(o => o.nombre).join(', ')}.`);
    celebrar({
      titulo: subio ? `¡Subes al nivel ${nv.n}!` : nuevos.length > 1 ? '¡Has desbloqueado cosas nuevas!' : '¡Has desbloqueado algo nuevo!',
      sub: subio && nv.titulo ? nv.titulo : '',
      lineas, objeto: nuevos[0] || null, verlo: nuevos.length > 0
    });
    MECA.sonido && MECA.sonido.pulpo && MECA.sonido.pulpo(subio ? 'nivel' : 'regalo');
  }

  /* ---------- aviso grande de nivel y desbloqueos ----------
     Una tarjeta arriba en el centro con el pulpo (llevando lo nuevo), que se va sola a los 8 s
     (se para si pasas el ratón por encima). Si llegan varias, salen una detrás de otra.
     Para volver al aviso pequeño de abajo: en comprobar() cambia celebrar({...}) por U.aviso(texto). */
  const colaPremios = [];
  celebrar.cola = colaPremios;
  function celebrar(d) {
    let el = document.getElementById('premio');
    if (!el) { el = document.createElement('div'); el.id = 'premio'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    if (el.classList.contains('on')) { if (colaPremios.length < 4) colaPremios.push(d); return; }
    const g = Object.assign({ color: 'naranja' }, A.get('avatar', {}));
    if (d.objeto) { if (d.objeto.tipo === 'colores') g.color = d.objeto.id; else g[d.objeto.tipo] = d.objeto.id; }
    const dib = MECA.pulpo(Object.assign({ titulo: 'Tu pulpo', animo: 'animo' }, opciones(g)));
    el.innerHTML = `<div class="pr-pulpo">${dib}</div><div class="pr-txt"><b class="pr-tit">${U.esc(d.titulo)}</b>${d.sub ? `<span class="pr-sub">${U.esc(d.sub)}</span>` : ''}
      ${d.lineas.map(l => `<p>${U.esc(l)}</p>`).join('')}
      <div class="pr-acts">${d.verlo ? '<a class="btn" href="#/perfil/pulpo" data-sin-arrastre>Ponérselo</a>' : ''}<button type="button" class="btn alt pr-x">Vale</button></div></div>`;
    const cerrar = () => {
      clearTimeout(celebrar.t); el.classList.remove('on');
      const sig = colaPremios.shift(); if (sig) setTimeout(() => celebrar(sig), 350);
    };
    const temporizar = () => { clearTimeout(celebrar.t); celebrar.t = setTimeout(cerrar, 8000); };
    el.querySelector('.pr-x').onclick = cerrar;
    const ver = el.querySelector('a.btn'); if (ver) ver.onclick = () => setTimeout(cerrar, 50);
    el.onmouseenter = () => clearTimeout(celebrar.t); el.onmouseleave = temporizar;
    void el.offsetWidth; el.classList.add('on'); temporizar();
  }

  /* Comprobar también justo después de guardar algo que da XP (sesiones, lecciones, partidas, retos,
     objetivos, regalos), por si esa vía no refresca la cabecera: así ningún nivel se queda sin aviso. */
  const CLAVES_XP = ['sesiones', 'progreso', 'juegos', 'retos', 'metas', 'mascota'];
  const setOriginal = A.set;
  A.set = function (k, v, id) {
    const r = setOriginal.apply(A, arguments);
    if (!id && CLAVES_XP.includes(k)) { clearTimeout(A.set.tAv); A.set.tAv = setTimeout(() => MECA.refrescarCabecera ? MECA.refrescarCabecera() : comprobar(), 300); }
    return r;
  };

  /* Opciones de dibujo del pulpo del perfil activo (para MECA.pulpo) */
  function opciones(guard) {
    guard = guard || Object.assign({ color: 'naranja' }, A.get('avatar', {}));
    const c = cfg().colores.find(x => x.id === guard.color) || cfg().colores[0];
    const capa = (t, id, col) => id && DIBUJO[t][id] ? DIBUJO[t][id](col) : '';
    return {
      colores: c,
      encima: capa('cuello', guard.cuello) + capa('gafas', guard.gafas) + capa('gorros', guard.gorros, c ? c.ten : '#f0532d')
    };
  }
  /* El pulpo del perfil activo, con su ropa y su color */
  function miPulpo(op = {}) { return MECA.pulpo(Object.assign({ titulo: 'Tu pulpo' }, opciones(), op)); }

  function equipar(tipo, id) {
    const g = Object.assign({ color: 'naranja', desbloq: [] }, A.get('avatar', {}));
    if (tipo === 'colores') g.color = id; else g[tipo] = g[tipo] === id ? null : id;
    A.set('avatar', g);
  }

  function lineaRacha(h) {
    const r = infoRacha(h); if (!r.sig) return '';
    return `<small class="mp-racha">🔥 ${r.actual ? `Racha: ${r.actual} ${r.actual === 1 ? 'día' : 'días'}` : 'Practica hoy para empezar racha'} · ${U.esc(r.sig.nombre)} a los ${r.sig.req.racha} ${r.sig.req.racha === 1 ? 'día' : 'días'}</small>`;
  }

  /* Tarjeta para Inicio y Bienvenida: pulpo, nombre, nivel y barra de XP */
  function tarjeta(nombre) {
    const { nv } = estado();
    const M = MECA.mascota, est = M ? M.estado() : null;
    const dib = M ? `<button type="button" class="m-toque" aria-label="Tu pulpo: púlsalo para darle un mimo">${M.dibujo({ clase: 'bota' }, est)}</button><div class="m-dice" role="status" hidden></div>` : miPulpo({ animo: 'feliz', clase: 'bota' });
    return `<div class="mi-pulpo">${dib}<div class="mp-info"><b class="mp-nombre">${U.esc(nombre)}</b>
      <span class="mp-nivel">Nivel ${nv.n}${nv.titulo ? ' · ' + U.esc(nv.titulo) : ''}</span>
      <div class="xpbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(nv.pct * 100)}" aria-label="Experiencia hacia el siguiente nivel"><i style="width:${(nv.pct * 100).toFixed(1)}%"></i></div>
      <small class="mute">${U.num(nv.xp, 0)} XP · faltan ${U.num(nv.falta, 0)} para el nivel ${nv.n + 1}</small>${lineaRacha(estado().h)}${M && M.activa() && A.ajustes().pulpoBarras ? M.necesidadesHtml(est) : ''}</div></div>`;
  }

  /* Sección «Tu pulpo» del perfil: vista previa, experiencia y armario */
  function armario(cont) {
    function pintar() {
      const { h, nv, guard, libres } = estado();
      const c = cfg();
      const boton = (o, tipo) => {
        const ok = libres.has(tipo + ':' + o.id); const puesto = tipo === 'colores' ? guard.color === o.id : guard[tipo] === o.id;
        const req = o.req ? Object.entries(o.req)[0] : null;
        const prev = tipo === 'colores' ? `<span class="muestra" style="background:${o.cab}"></span>`
          : `<svg viewBox="${tipo === 'gorros' ? '30 -40 170 110' : tipo === 'gafas' ? '36 56 128 56' : '40 100 120 70'}" class="mini-obj">${DIBUJO[tipo][o.id] ? DIBUJO[tipo][o.id]('#f0532d') : ''}</svg>`;
        return `<button class="obj${puesto ? ' puesto' : ''}" ${ok ? '' : 'disabled'} data-t="${tipo}" data-id="${o.id}" aria-pressed="${puesto}" title="${ok ? U.esc(o.nombre) : U.esc(REQ_TXT[req[0]](req[1]))}">${prev}<span>${U.esc(o.nombre)}</span>${ok ? '' : `<small>🔒 ${U.esc(REQ_TXT[req[0]](req[1]))}</small>`}</button>`;
      };
      const fila = tipo => `<h4>${TIPOS[tipo]}${tipo === 'colores' ? '' : ' <small class="mute">(pulsa otra vez para quitarlo)</small>'}</h4><div class="armario">${(c[tipo] || []).map(o => boton(o, tipo)).join('')}</div>`;
      const ri = infoRacha(h);
      const racha = `<h4>🔥 Premios de racha <small class="mute">(un accesorio nuevo por cada meta de días seguidos)</small></h4>
        <p class="mute peq-txt" id="racha-info">Racha actual: ${ri.actual} ${ri.actual === 1 ? 'día' : 'días'} · mejor racha: ${ri.mejor} ${ri.mejor === 1 ? 'día' : 'días'}${ri.sig ? ` · siguiente premio: ${U.esc(ri.sig.nombre)} a los ${ri.sig.req.racha} días` : ' · ¡tienes todos los premios!'}${ri.sig ? '.' : ''} Si la racha se corta, lo ganado no se pierde.</p>
        <div class="armario armario-racha">${deRacha().map(o => boton(o, o.tipo).replace('<span>', `<b class="dias">${o.req.racha} ${o.req.racha === 1 ? 'día' : 'días'}</b><span>`)).join('')}</div>`;
      cont.innerHTML = `<div class="armario-cab"><div class="armario-prev">${miPulpo({ animo: 'animo' })}</div><div>
        <p class="mp-nivel" style="font-size:20px">Nivel ${nv.n}${nv.titulo ? ' · ' + U.esc(nv.titulo) : ''}</p>
        <div class="xpbar grande"><i style="width:${(nv.pct * 100).toFixed(1)}%"></i></div>
        <p class="mute">${U.num(nv.xp, 0)} XP. Te faltan ${U.num(nv.falta, 0)} XP para el nivel ${nv.n + 1}.</p>
        <p class="mute peq-txt">Ganas experiencia escribiendo (1 XP cada ${(c.xp || {}).cadaCaracteres || 10} letras correctas), terminando lecciones y estrellas, aprobando ejercicios y niveles, descubriendo finales de historias, jugando minijuegos, superando el reto del día y consiguiendo tus objetivos de la semana y del mes.</p>
        <p class="mute peq-txt">Llevas ${h.lecciones} ${h.lecciones === 1 ? "lección" : "lecciones"}, ${h.niveles} ${h.niveles === 1 ? "nivel superado" : "niveles superados"}, ${h.finales} ${h.finales === 1 ? "final" : "finales"}, ${h.partidas} ${h.partidas === 1 ? "partida" : "partidas"}, una racha máxima de ${h.racha} ${h.racha === 1 ? "día" : "días"} y un mejor minuto de ${h.ppm} ppm.</p></div></div>
        ${racha}${Object.keys(TIPOS).map(fila).join('')}`;
      cont.querySelectorAll('.obj:not([disabled])').forEach(b => b.onclick = () => { equipar(b.dataset.t, b.dataset.id); pintar(); MECA.refrescarCabecera && MECA.refrescarCabecera(); });
    }
    pintar();
  }

  /* Partidas de la sala de minijuegos: cuenta y récords */
  function partida(juego, puntos) {
    const j = Object.assign({ partidas: 0, records: {} }, A.get('juegos', {}));
    j.partidas++;
    const rec = j.records[juego] || 0, nuevo = puntos > rec;
    if (nuevo) j.records[juego] = puntos;
    A.set('juegos', j);
    return { record: Math.max(rec, puntos), nuevo: nuevo && rec > 0, anterior: rec };
  }

  MECA.avatar = { celebrar, estado, deRacha, infoRacha, nivelDe, comprobar, miPulpo, opciones, tarjeta, armario, equipar, partida, DIBUJO };
})();
