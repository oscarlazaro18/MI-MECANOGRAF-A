/* Octavio, la mascota: un pulpo original dibujado en SVG. Sus ocho tentáculos hacen de dedos
   (de izquierda a derecha: meñique, anular, corazón e índice izquierdos; índice, corazón,
   anular y meñique derechos) y la punta de cada uno lleva el color de ese dedo. */
(function () {
  const COL = ['#e85d75', '#e8a23d', '#4fb3e8', '#7bd389', '#b58cf0', '#4fb3e8', '#e8a23d', '#e85d75'];
  function pulpo(op = {}) {
    const { dedo = null, animo = 'feliz', clase = '', titulo = 'Octavio, el pulpo', colores = null, encima = '', debajo = '', piel = '' } = op;
    const estilo = colores ? ` style="--cab:${colores.cab};--ten:${colores.ten};--man:${colores.man}"` : '';
    let tent = '';
    for (let i = 0; i < 8; i++) {
      const xs = 66 + i * 9.7, xe = 22 + i * 22.3, dir = i < 4 ? -1 : 1;
      const on = dedo === i || (Array.isArray(dedo) && dedo.includes(i));
      const d = `M${xs.toFixed(1)} 118 C ${xs.toFixed(1)} 146, ${xe.toFixed(1)} 138, ${xe.toFixed(1)} 164 q 0 14 ${dir * 12} 12`;
      tent += `<g class="tent${on ? ' on' : ''}" data-d="${i}" style="--fc:${COL[i]}"><path d="${d}" class="tp"/><circle cx="${(xe + dir * 12).toFixed(1)}" cy="176" r="${on ? 8 : 5.5}" class="tip"/></g>`;
    }
    const boca = animo === 'triste' ? '<path d="M90 108 q10 -9 20 0" fill="none" stroke="#5a1f14" stroke-width="3.5" stroke-linecap="round"/>'
      : animo === 'dormido' ? '<ellipse cx="100" cy="104" rx="4" ry="3" fill="#5a1f14"/>'
      : animo === 'sorpresa' ? '<ellipse cx="100" cy="104" rx="6" ry="7" fill="#5a1f14"/>'
      : animo === 'animo' ? '<path d="M88 100 q12 14 24 0" fill="#5a1f14"/>'
        : '<path d="M89 101 q11 10 22 0" fill="none" stroke="#5a1f14" stroke-width="3.5" stroke-linecap="round"/>';
    return `<svg class="pulpo ${clase}" viewBox="0 0 200 196" role="img" aria-label="${titulo}"${estilo}>
      <title>${titulo}</title>
      ${debajo}
      ${tent}
      <ellipse cx="100" cy="76" rx="60" ry="56" class="cabeza"/>
      ${piel}
      <ellipse cx="78" cy="44" rx="16" ry="10" fill="#fff" opacity=".22" transform="rotate(-25 78 44)"/>
      <circle cx="128" cy="40" r="5" class="mancha"/><circle cx="140" cy="56" r="3.5" class="mancha"/><circle cx="62" cy="62" r="3" class="mancha"/>
      <ellipse cx="80" cy="82" rx="13" ry="14" fill="#fff"/><ellipse cx="120" cy="82" rx="13" ry="14" fill="#fff"/>
      ${animo === 'dormido' ? '<ellipse cx="80" cy="82" rx="14" ry="15" class="cabeza"/><ellipse cx="120" cy="82" rx="14" ry="15" class="cabeza"/><path d="M70 85 q10 8 20 0 M110 85 q10 8 20 0" fill="none" stroke="#5a1f14" stroke-width="3" stroke-linecap="round"/>'
        : `<circle cx="82" cy="${animo === 'triste' ? 88 : 85}" r="7" fill="#1c1f26" class="pupila"/><circle cx="118" cy="${animo === 'triste' ? 88 : 85}" r="7" fill="#1c1f26" class="pupila"/>
      <circle cx="85" cy="${animo === 'triste' ? 85 : 82}" r="2.4" fill="#fff"/><circle cx="121" cy="${animo === 'triste' ? 85 : 82}" r="2.4" fill="#fff"/>${animo === 'triste' ? '<path d="M66 70 l20 -6 M134 70 l-20 -6" stroke="#5a1f14" stroke-width="3" stroke-linecap="round"/>' : ''}`}
      <ellipse cx="64" cy="100" rx="8" ry="5" fill="#ff9e9e" opacity=".55"/><ellipse cx="136" cy="100" rx="8" ry="5" fill="#ff9e9e" opacity=".55"/>
      ${boca}
      ${encima}
    </svg>`;
  }
  MECA.pulpo = pulpo;
  MECA.pulpo.colores = COL;
  /* 19/12/2026: el pulpo del perfil activo (color, ropa y accesorios de js/avatar.js) allí donde se cargue;
     sin perfil o sin avatar, el básico. Usarlo en vez de MECA.pulpo() en las cabeceras de las vistas. */
  MECA.miPulpo = function (op = {}) {
    try { if (MECA.avatar && MECA.alm && MECA.alm.activo()) return MECA.avatar.miPulpo(op); } catch (e) { console.error(e); }
    return pulpo(op);
  };
})();
