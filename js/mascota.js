/* Octavio con vida (al estilo de las mascotas virtuales): su ánimo depende de lo que haces.
   - Contento cuando cumples el objetivo diario; un poco triste a última hora si aún no lo has
     cumplido (nunca antes de las 19:00, y sin regañar).
   - Fiesta (confeti y estrellas) durante 3 días tras cumplir el objetivo de la semana o del mes.
   - Si llevas 3 días o más sin aparecer, tiene polvo; con 7 o más, telarañas. Se limpia al
     pulsarlo («¡Límpiame!») o al practicar ese día.
   - De noche (23:00-7:00) duerme con su gorro; si lo pulsas, se despierta.
   - Mimos: al pulsarlo salen corazones y dice algo.
   - Necesidades: energía (minutos de hoy), limpieza y alegría (racha y objetivos). Las barritas solo se
     ven si se activan en Perfil y ajustes (S.pulpoBarras, apagado de serie desde el 16/12/2026).
   - Regalos por racha (3, 7, 14, 30, 60 y 100 días): experiencia extra para tu pulpo.
   - El día que tu perfil cumple años, lleva gorro de fiesta.
   - Reacciona al terminar un texto (js/app.js, mostrarResultado).
   Clave «mascota» del perfil: { limpio: 'AAAA-MM-DD', despierto: 'AAAA-MM-DD HH', regalos: [días], mimos: n }.
   Se desactiva en Perfil y ajustes (S.mascotaVida = false): entonces Octavio está siempre feliz.
   Para quitarlo: borra este archivo, su línea en js/datos.js y las llamadas a MECA.mascota
   (todas comprueban que exista). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const REGALOS = [[3, 30], [7, 60], [14, 100], [30, 150], [60, 250], [100, 400]];
  const leer = () => Object.assign({ limpio: null, despierto: null, regalos: [], mimos: 0 }, A.get('mascota', {}));
  const guardar = m => A.set('mascota', m);
  const activa = () => A.activo() && A.ajustes().mascotaVida !== false;

  /* Días desde la última visita anterior a hoy (sesiones o uso de la web) */
  function ausencia(ses) {
    const hoy = U.hoy();
    const dias = new Set((ses || A.sesiones()).map(h => h.dia));
    if (MECA.uso) MECA.uso.dias(ses).forEach(d => dias.add(d.dia));
    const ant = [...dias].filter(d => d < hoy).sort().pop();
    if (!ant) { const p = A.activo(); return p && p.creado ? U.diasEntre(U.dia(p.creado), hoy) : 0; }
    return U.diasEntre(ant, hoy);
  }
  function cumpleanos() {
    const p = A.activo(); if (!p || !p.creado) return false;
    const c = new Date(p.creado), h = new Date();
    return c.getMonth() === h.getMonth() && c.getDate() === h.getDate() && h.getFullYear() > c.getFullYear();
  }

  /* ---------- capas de dibujo (coordenadas del pulpo: 200 × 196) ---------- */
  const CAPAS = {
    polvo: () => `<g class="m-polvo" fill="#7a6a58" opacity=".45">${[[70, 40, 4], [92, 30, 3], [130, 64, 5], [60, 74, 3.5], [112, 110, 3], [146, 90, 4], [84, 120, 3], [104, 52, 2.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<path d="M52 100 q6 -4 12 0 M134 112 q5 -3 10 0" stroke="#7a6a58" stroke-width="2" fill="none"/></g>`,
    telas: () => `<g class="m-tela" fill="none" stroke="#d8d8d8" stroke-width="1.4" opacity=".9"><path d="M40 20 L84 30 M40 20 L72 52 M40 20 L46 66"/><path d="M58 24 q4 10 -4 16 M72 27 q6 14 -6 22 M50 43 q12 2 14 12 M66 42 q10 4 10 14"/><path d="M160 110 L130 132 M160 110 L150 146 M160 110 L118 118"/><path d="M146 120 q-4 8 4 14 M136 118 q2 10 10 14"/><circle cx="74" cy="40" r="2.5" fill="#2b2e36" stroke="none"/><path d="M74 40 v-12" stroke="#d8d8d8"/></g>`,
    zzz: () => `<g class="m-zzz" fill="#8fb4ff" font-weight="700" font-family="Sora,sans-serif"><text x="150" y="30" font-size="22">z</text><text x="166" y="12" font-size="16">z</text><text x="178" y="-2" font-size="12">z</text></g>`,
    gorroNoche: () => `<path d="M50 50 C56 2 130 -6 158 30 C170 46 176 64 184 70 C170 70 160 60 150 48 Z" fill="#5b6bd6"/><path d="M48 52 C80 40 130 38 156 48" stroke="#f4f1ea" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="186" cy="72" r="9" fill="#f4f1ea"/>`,
    confeti: () => `<g class="m-confeti">${[[30, 10, '#e85d75'], [170, 20, '#4fb3e8'], [20, 80, '#f4c24f'], [182, 90, '#7bd389'], [50, -10, '#b58cf0'], [150, -14, '#f4c24f'], [100, -24, '#e85d75']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="8" height="5" rx="1" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join('')}<path d="M18 40 l4 9 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 Z M176 46 l3 7 l7 1 l-5 4 l2 7 l-7 -4 l-6 4 l2 -7 l-5 -4 l7 -1 Z" fill="#f4c24f"/></g>`,
    fiesta: () => `<path d="M74 30 L100 -36 L126 30 Z" fill="#7bd389"/><path d="M84 6 L116 10 M80 18 L121 22 M92 -14 L109 -11" stroke="#f4c24f" stroke-width="5"/><circle cx="100" cy="-38" r="8" fill="#e85d75"/>`,
    lagrima: () => `<path d="M128 96 q-5 8 0 12 q5 -4 0 -12 Z" fill="#8fd0ff" opacity=".9"/>`
  };

  /* Estado de ánimo actual. Devuelve { clave, animo, capas, quitarGorro, frase, necesidades } */
  function estado(ses) {
    ses = ses || A.sesiones();
    const hoy = U.hoy(), ahora = new Date(), h = ahora.getHours();
    const m = leer();
    const d = MECA.metas ? MECA.metas.diario(ses) : null;
    const segHoy = MECA.estad.segundosDia(hoy, ses);
    const racha = MECA.estad.racha(ses);
    const logrados = MECA.metas ? MECA.metas.leer().logrados.filter(l => U.diasEntre(l.dia, hoy) <= 2) : [];
    const aus = ausencia(ses);
    const sucioN = segHoy > 0 || m.limpio === hoy ? 0 : aus >= 7 ? 2 : aus >= 3 ? 1 : 0;
    const nocheDia = h >= 12 ? hoy : U.sumarDias(hoy, -1); /* una «noche» va de las 23:00 a las 7:00 */
    const dormido = (h >= 23 || h < 7) && m.despierto !== nocheDia;
    const energia = d ? d.pct : Math.min(1, segHoy / 600);
    const limpieza = sucioN === 2 ? .15 : sucioN === 1 ? .45 : 1;
    const alegria = Math.min(1, .35 + Math.min(racha, 7) * .07 + (logrados.length ? .3 : 0) + (d && d.hecho >= d.min ? .2 : 0));
    const necesidades = { energia, limpieza, alegria };
    const base = { necesidades, capas: '', quitarGorro: false };
    if (!activa()) return Object.assign(base, { clave: 'normal', animo: 'feliz', frase: '' });
    let r;
    if (sucioN) r = { clave: 'sucio', animo: 'triste', capas: CAPAS.polvo() + (sucioN === 2 ? CAPAS.telas() : ''), frase: sucioN === 2 ? `¡Cuánto tiempo! Me han salido telarañas esperándote (${aus} días). ¿Me limpias? Púlsame.` : `Te he echado de menos estos ${aus} días y me he llenado de polvo. ¿Me das un baño? Púlsame.` };
    else if (dormido) r = { clave: 'dormido', animo: 'dormido', capas: CAPAS.gorroNoche() + CAPAS.zzz(), quitarGorro: true, frase: 'Zzz… Es tarde y estoy dormido. Si quieres practicar, púlsame y me despierto.' };
    else if (logrados.length) { const t = logrados[logrados.length - 1].tipo; r = { clave: 'fiesta', animo: 'animo', capas: CAPAS.confeti(), frase: `¡Hemos cumplido el objetivo ${t === 'mes' ? 'del mes' : 'de la semana'}! Estoy que no quepo en mí. 🎉` }; }
    else if (d && d.hecho >= d.min) r = { clave: 'contento', animo: 'animo', frase: '¡Objetivo de hoy cumplido! Estoy feliz. Todo lo que hagas ahora es extra.' };
    else if (d && h >= 19 && d.hecho < d.min) r = { clave: 'triste', animo: 'triste', capas: d.hecho === 0 ? CAPAS.lagrima() : '', frase: d.hecho === 0 ? `Hoy aún no hemos practicado… ¿${d.min} minutitos conmigo antes de dormir?` : `Casi lo tenemos: faltan ${Math.ceil(d.min - d.hecho)} min para el objetivo de hoy.` };
    else if (d) r = { clave: 'espera', animo: 'feliz', frase: d.hecho ? `Llevamos ${Math.floor(d.hecho)} de ${d.min} min hoy. ¡Seguimos!` : `Hoy toca ${d.min} min. ¿Empezamos?` };
    else r = { clave: 'normal', animo: 'feliz', frase: racha >= 2 ? `¡${racha} días seguidos juntos!` : '' };
    if (cumpleanos() && !r.quitarGorro) { r.capas = (r.capas || '') + CAPAS.fiesta(); r.quitarGorro = true; r.frase = '¡Hoy hace un año más que nos conocemos! 🎂 ' + (r.frase || ''); }
    return Object.assign(base, r);
  }

  /* SVG del pulpo del perfil con su ánimo */
  function dibujo(op = {}, est) {
    est = est || estado();
    const ropa = MECA.avatar ? MECA.avatar.opciones() : {};
    let encima = ropa.encima || '';
    if (est.quitarGorro && MECA.avatar) { const g = Object.assign({}, A.get('avatar', {}), { gorros: null }); encima = MECA.avatar.opciones(g).encima; }
    return MECA.pulpo(Object.assign({ titulo: 'Tu pulpo' }, ropa, { animo: est.animo, encima: encima + (est.capas || '') }, op, { clase: `${op.clase || ''} m-${est.clave}` }));
  }

  const barra = (v, ico, t) => `<span class="m-nec" title="${t}: ${Math.round(v * 100)}%"><span aria-hidden="true">${ico}</span><span class="m-nb"><i style="width:${Math.round(v * 100)}%"></i></span><span class="vh">${t} ${Math.round(v * 100)}%</span></span>`;
  function necesidadesHtml(est) {
    const n = est.necesidades;
    return `<div class="m-necs">${barra(n.energia, '⚡', 'Energía')}${barra(n.limpieza, '🧼', 'Limpieza')}${barra(n.alegria, '😊', 'Alegría')}</div>`;
  }

  const MIMOS = ['¡Jiji, cosquillas!', '¡Qué gusto! 💕', '¿Una partida rápida?', '¡Tus dedos y mis tentáculos, el mejor equipo!', '¡Gracias por cuidarme!', 'Blub blub 💧', '¡Me encantan los mimos!'];
  /* Al pulsar el pulpo: limpiar, despertar o mimo. Devuelve la frase. */
  function tocar(cont) {
    const est = estado(), m = leer(), hoy = U.hoy();
    let frase, efecto = 'corazones';
    if (est.clave === 'sucio') { m.limpio = hoy; frase = '¡Ahhh, qué limpito! Gracias. Ahora sí, ¡a teclear!'; efecto = 'burbujas'; }
    else if (est.clave === 'dormido') { m.despierto = new Date().getHours() >= 12 ? hoy : U.sumarDias(hoy, -1); frase = '¡Uaaah! Ya estoy despierto. Un ratito y a dormir, ¿vale?'; efecto = 'burbujas'; }
    else { m.mimos = (m.mimos || 0) + 1; frase = U.pick(MIMOS); }
    guardar(m);
    if (cont) {
      const fx = document.createElement('div'); fx.className = 'm-fx m-fx-' + efecto; fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = Array.from({ length: 7 }, (_, i) => `<span style="--i:${i}">${efecto === 'burbujas' ? '💧' : '💕'}</span>`).join('');
      cont.appendChild(fx); setTimeout(() => { if (fx.parentNode) fx.parentNode.removeChild(fx); }, 1600);
    }
    MECA.sonido && MECA.sonido.pulpo && MECA.sonido.pulpo(est.clave === 'sucio' ? 'limpio' : est.clave === 'dormido' ? 'despierto' : 'mimo');
    return frase;
  }

  /* Regalos por racha: se comprueban al refrescar la cabecera */
  function comprobar(ses) {
    if (!activa()) return;
    const racha = MECA.estad.racha(ses), m = leer();
    const nuevo = REGALOS.find(([n]) => racha >= n && !m.regalos.includes(n));
    if (!nuevo) return;
    REGALOS.filter(([n]) => racha >= n).forEach(([n]) => { if (!m.regalos.includes(n)) m.regalos.push(n); });
    guardar(m);
    MECA.sonido && MECA.sonido.pulpo && MECA.sonido.pulpo('regalo');
    U.aviso(`🎁 Octavio te trae un regalo por ${nuevo[0]} días seguidos: +${nuevo[1]} XP para tu pulpo.`);
  }
  const xpGanada = () => leer().regalos.reduce((a, n) => a + ((REGALOS.find(r => r[0] === n) || [0, 0])[1]), 0);

  /* Reacción al terminar un texto o un examen */
  function reaccion(res) {
    if (!activa() || !res) return '';
    let animo = 'feliz', frase = '¡Bien hecho!';
    if (res.prec >= 97) { animo = 'animo'; frase = U.pick(['¡Casi sin fallos! Estoy orgullosísimo.', '¡Qué precisión! Ocho tentáculos aplaudiendo.', '¡Impecable!']); }
    else if (res.prec < 85) { animo = 'sorpresa'; frase = U.pick(['¡Uy, cuántos baches! Prueba un poco más despacio: la velocidad llega sola.', 'Despacito y con buena letra: primero acertar, luego correr.']); }
    else frase = U.pick(['¡Bien hecho! Otro texto y estás on fire.', '¡Sigue así!', 'Cada texto cuenta. ¡Vamos!']);
    MECA.sonido && MECA.sonido.pulpo && MECA.sonido.pulpo(animo === 'animo' ? 'orgullo' : animo === 'sorpresa' ? 'animo' : 'bien');
    return `<div class="m-reac">${dibujo({ animo, clase: 'mini' }, Object.assign(estado(), { animo, capas: '', clave: 'reac' }))}<p>${U.esc(frase)}</p></div>`;
  }

  /* Hace que los pulpos .m-toque de root respondan al pulsarlos */
  function enlazar(root) {
    (root || document).querySelectorAll('.m-toque').forEach(b => b.onclick = () => {
      const frase = tocar(b);
      const est = estado();
      const svg = b.querySelector('svg'); if (svg) svg.outerHTML = dibujo({ clase: 'bota' }, est);
      const caja = b.closest('.mi-pulpo'); const dice = caja && caja.querySelector('.m-dice');
      if (dice) { dice.textContent = frase; dice.hidden = false; clearTimeout(dice._t); dice._t = setTimeout(() => { dice.hidden = true; }, 5000); }
      const nec = caja && caja.querySelector('.m-necs'); if (nec) nec.outerHTML = necesidadesHtml(est);
      MECA.refrescarCabecera && MECA.refrescarCabecera();
    });
  }

  MECA.mascota = { enlazar, estado, dibujo, necesidadesHtml, tocar, comprobar, xpGanada, reaccion, ausencia, activa, REGALOS };
})();
