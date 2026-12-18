/* Tu pulpo: experiencia (XP), nivel, título y objetos desbloqueables para personalizarlo.
   La experiencia se calcula a partir de lo que ya está guardado (sesiones, lecciones, niveles,
   finales de historias y partidas), así que cuenta también lo practicado antes de existir.
   Lo que se guarda aparte (clave «avatar» del perfil): lo que lleva puesto y lo ya desbloqueado.
   Para quitar esta función: borra este archivo, data/avatar.js y sus líneas en js/datos.js,
   data/indice.js y las llamadas a MECA.avatar (todas comprueban que exista). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const cfg = () => MECA.datos.config.avatar || { paso: 150, xp: {}, titulos: [[1, '']], colores: [], gorros: [], gafas: [], cuello: [] };
  const TIPOS = { colores: 'Color', gorros: 'Gorro', gafas: 'Gafas', cuello: 'Complemento', fondos: 'Fondo', espalda: 'Espalda', estampados: 'Estampado', mano: 'En la mano', mascotas: 'Compañero' };
  /* Pestañas del armario (icono + nombre corto). «racha» es la de premios de racha. */
  const PEST = { colores: '🎨 Color', gorros: '🎩 Gorro', gafas: '👓 Gafas', cuello: '🎀 Cuello', fondos: '🖼️ Fondo', espalda: '🦋 Espalda', estampados: '✨ Estampado', mano: '🎈 En la mano', mascotas: '🐟 Compañero', racha: '🔥 Racha' };

  /* ayudas de dibujo: disco de fondo, copia en espejo (para alas y cosas a ambos lados) y compañero que flota */
  const disco = f => `<circle cx="100" cy="98" r="97" fill="${f}"/>`;
  const espejo = g => `${g}<g transform="translate(200 0) scale(-1 1)">${g}</g>`;
  const masc = g => `<g class="p-masc"><g transform="translate(-11 -18) scale(1.5)">${g}</g></g>`;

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
      corona: () => `<path d="M60 36 L66 -2 L84 20 L100 -10 L116 20 L134 -2 L140 36 Z" fill="#f4c24f" stroke="#c99420" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="22" r="6" fill="#e85d75"/><circle cx="78" cy="26" r="4" fill="#4fb3e8"/><circle cx="122" cy="26" r="4" fill="#7bd389"/>`,
      navidad: () => `<path d="M48 48 C58 6 100 -12 150 2 C172 10 178 28 170 38 C152 20 128 26 150 48 Z" fill="#d6324a"/><rect x="42" y="40" width="116" height="14" rx="7" fill="#fbfaf6"/><circle cx="170" cy="40" r="9" fill="#fbfaf6"/>`,
      copa: () => `<rect x="66" y="-12" width="68" height="46" rx="4" fill="#26282f"/><rect x="66" y="20" width="68" height="9" fill="#c94a4a"/><ellipse cx="100" cy="35" rx="54" ry="9" fill="#26282f"/><path d="M72 -6 v22" stroke="#fff" stroke-opacity=".15" stroke-width="5"/>`,
      mago: () => `<path d="M62 38 L108 -48 L138 38 Z" fill="#3d3a8f"/><ellipse cx="100" cy="38" rx="60" ry="10" fill="#3d3a8f"/><path d="M98 0 l3 6 l6 1 l-4.5 4 l1 6 l-5.5 -3 l-5.5 3 l1 -6 l-4.5 -4 l6 -1 Z" fill="#f4c24f"/><circle cx="116" cy="22" r="3" fill="#f4c24f"/><circle cx="86" cy="24" r="2.2" fill="#fff"/><path d="M68 32 Q100 24 132 32" stroke="#f4c24f" stroke-width="4" fill="none"/>`,
      vaquero: () => `<path d="M20 38 Q100 58 180 38 Q170 52 100 54 Q30 52 20 38 Z" fill="#a8743f"/><path d="M62 42 C58 6 80 -2 100 10 C120 -2 142 6 138 42 Z" fill="#b98550"/><rect x="61" y="32" width="78" height="7" fill="#6b4423"/>`,
      punk: () => `<path d="M64 38 L66 -2 L80 28 L88 -16 L100 24 L112 -16 L120 28 L134 -2 L136 38 Z" fill="#8f6fd6" stroke="#6b4bb8" stroke-width="2.5" stroke-linejoin="round"/>`,
      vikingo: () => `${espejo('<path d="M54 30 C28 26 18 4 28 -14 C34 8 46 14 62 18 Z" fill="#f4f1ea" stroke="#cfc6b0" stroke-width="2"/>')}<path d="M48 50 C48 -2 152 -2 152 50 Z" fill="#9aa3b3"/><rect x="44" y="42" width="112" height="12" rx="6" fill="#7a5a32"/><path d="M100 4 V44" stroke="#7a5a32" stroke-width="6"/>${[60, 80, 120, 140].map(x => `<circle cx="${x}" cy="48" r="2.5" fill="#e8b730"/>`).join('')}`,
      /* premios del pase de retos (js/pase.js) */
      brote: () => `<path d="M100 22 C100 10 102 0 100 -8" stroke="#3f9e6a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 -4 C86 -20 66 -16 62 -6 C76 0 90 0 100 -4 Z" fill="#7bd389" stroke="#3f9e6a" stroke-width="2.5"/><path d="M100 0 C112 -20 134 -20 140 -10 C126 0 112 2 100 0 Z" fill="#5cc28a" stroke="#3f9e6a" stroke-width="2.5"/>`,
      casco: () => `<path d="M44 60 C44 0 156 0 156 60 Z" fill="#e8434f"/><path d="M92 4 h16 v56 h-16 Z" fill="#fbfaf6"/><path d="M46 50 Q100 38 154 50 L154 60 Q100 48 46 60 Z" fill="#2b2e36"/><path d="M60 24 Q70 12 84 8" stroke="#fff" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>`,
      halo: () => `<ellipse cx="100" cy="0" rx="42" ry="10" fill="none" stroke="#ffd76a" stroke-width="14" opacity=".3"/><ellipse cx="100" cy="0" rx="42" ry="10" fill="none" stroke="#ffd23f" stroke-width="6"/>`
    },
    gafas: {
      redondas: () => `<g fill="none" stroke="#2b2e36" stroke-width="4"><circle cx="80" cy="83" r="17"/><circle cx="120" cy="83" r="17"/><path d="M97 81 q3 -4 6 0"/><path d="M63 80 l-18 -6 M137 80 l18 -6"/></g>`,
      sol: () => `<g><rect x="60" y="70" width="36" height="26" rx="10" fill="#1c1f26" opacity=".9"/><rect x="104" y="70" width="36" height="26" rx="10" fill="#1c1f26" opacity=".9"/><path d="M96 78 h8 M60 76 l-16 -4 M140 76 l16 -4" stroke="#1c1f26" stroke-width="4"/><path d="M66 76 l8 -2" stroke="#fff" stroke-width="3" opacity=".6"/></g>`,
      corazon: () => `<g fill="#e85d75" opacity=".9">${[80, 120].map(x => `<path d="M${x} 98 C${x - 26} 82 ${x - 16} 64 ${x} 74 C${x + 16} 64 ${x + 26} 82 ${x} 98 Z"/>`).join('')}</g><path d="M96 80 h8" stroke="#e85d75" stroke-width="4"/>`,
      bucear: () => `<path d="M40 80 h120" stroke="#2b2e36" stroke-width="7"/><rect x="58" y="64" width="84" height="38" rx="16" fill="#9fe0f5" fill-opacity=".45" stroke="#f0532d" stroke-width="6"/>`,
      aviador: () => `<path d="M40 78 h120" stroke="#7a5a32" stroke-width="7"/><g fill="#9fd3f0" fill-opacity=".55" stroke="#c99420" stroke-width="5"><circle cx="80" cy="82" r="16"/><circle cx="120" cy="82" r="16"/></g><path d="M74 76 l6 -3 M114 76 l6 -3" stroke="#fff" stroke-width="3"/>`,
      estrellas: () => `${[80, 120].map(x => `<path d="M${x} 64 l5.5 11 l12 1.5 l-9 8.5 l2.5 12 l-11 -6 l-11 6 l2.5 -12 l-9 -8.5 l12 -1.5 Z" fill="#f4c24f" fill-opacity=".85" stroke="#d6246e" stroke-width="3" stroke-linejoin="round"/>`).join('')}<path d="M96 82 h8" stroke="#d6246e" stroke-width="4"/>`,
      monoculo: () => `<circle cx="120" cy="83" r="17" fill="none" stroke="#c99420" stroke-width="4"/><path d="M134 94 C140 120 130 130 124 140" fill="none" stroke="#c99420" stroke-width="2"/>`,
      pasta: () => `<g fill="none" stroke="#1c1f26" stroke-width="6"><rect x="60" y="68" width="38" height="30" rx="7"/><rect x="102" y="68" width="38" height="30" rx="7"/><path d="M60 76 l-16 -4 M140 76 l16 -4"/></g><path d="M66 74 l8 -2" stroke="#fff" stroke-width="3" opacity=".5"/>`,
      tresd: () => `<rect x="58" y="70" width="38" height="24" rx="4" fill="#e8434f" fill-opacity=".75" stroke="#fbfaf6" stroke-width="3"/><rect x="104" y="70" width="38" height="24" rx="4" fill="#3c9be8" fill-opacity=".75" stroke="#fbfaf6" stroke-width="3"/><path d="M96 78 h8 M58 76 l-14 -4 M142 76 l14 -4" stroke="#fbfaf6" stroke-width="3"/>`,
      antifaz: () => `<path fill-rule="evenodd" d="M50 76 Q100 58 150 76 Q152 98 128 100 Q112 100 100 92 Q88 100 72 100 Q48 98 50 76 Z M69 83 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z M109 83 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z" fill="#5e3896"/><path d="M50 78 l-12 -6 M150 78 l12 -6" stroke="#5e3896" stroke-width="4"/>`,
      pixel: () => `<g fill="#111"><rect x="50" y="72" width="100" height="7"/><rect x="58" y="79" width="36" height="14"/><rect x="106" y="79" width="36" height="14"/><rect x="62" y="93" width="28" height="5"/><rect x="110" y="93" width="28" height="5"/></g><g fill="#fff"><rect x="64" y="81" width="5" height="5"/><rect x="69" y="86" width="5" height="5"/><rect x="112" y="81" width="5" height="5"/><rect x="117" y="86" width="5" height="5"/></g>`,
      deportivas: () => `<path d="M50 74 Q100 62 150 74 L146 92 Q122 100 104 90 L96 90 Q78 100 54 92 Z" fill="#ff6a1a" fill-opacity=".4" stroke="#2b2e36" stroke-width="4" stroke-linejoin="round"/><path d="M50 78 l-10 -4 M150 78 l10 -4" stroke="#2b2e36" stroke-width="4"/><path d="M62 77 Q76 72 88 74" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/>`,
      visor: () => `<path d="M48 72 Q100 58 152 72 L148 96 Q100 104 52 96 Z" fill="#39d0ff" fill-opacity=".55" stroke="#2b2e36" stroke-width="4" stroke-linejoin="round"/><path d="M60 78 Q100 68 140 78" stroke="#fff" stroke-width="2.5" opacity=".75" fill="none"/>`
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
      cohete: () => `<g transform="translate(100 130) rotate(-30)"><path d="M0 -16 C8 -8 8 6 5 12 h-10 C-8 6 -8 -8 0 -16 Z" fill="#f4f1ea"/><circle cy="-3" r="3.5" fill="#4fb3e8"/><path d="M-5 12 l-6 6 l2 -10 M5 12 l6 6 l-2 -10" fill="#f0532d"/><path d="M-3 13 l3 8 l3 -8" fill="#f4c24f"/></g>`,
      corbata: () => `<path d="M93 116 h14 l-3 7 l7 30 l-11 11 l-11 -11 l7 -30 Z" fill="#3c7bd9"/><path d="M92 136 l16 -6 M90 146 l20 -8" stroke="#fff" stroke-opacity=".45" stroke-width="3"/>`,
      cascabel: () => `<path d="M62 114 Q100 132 138 114" stroke="#d6324a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="100" cy="133" r="8" fill="#f4c24f" stroke="#c99420" stroke-width="2"/><path d="M94 135 h12 M100 137 v4" stroke="#c99420" stroke-width="2"/>`,
      blanquiazul: () => `<path d="M50 112 Q100 136 150 112 L150 126 Q100 150 50 126 Z" fill="#fbfaf6"/><path d="M118 128 l8 34 l16 -4 l-8 -34 Z" fill="#2d5fb8"/><g stroke="#2d5fb8" stroke-width="7"><path d="M64 118 v14 M84 124 v14 M104 126 v14 M124 124 v14 M142 116 v12"/></g><path d="M122 158 l16 -4" stroke="#fbfaf6" stroke-width="3"/>`,
      hawai: () => `${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.12 + 0.76 * i / 8), x = 100 - 46 * Math.cos(a), y = 110 + 20 * Math.sin(a), c = ['#e85d75', '#f4c24f', '#a98ae8', '#fbfaf6'][i % 4]; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-4" rx="3.2" ry="4.5" fill="${c}" transform="rotate(${r})"/>`).join('')}<circle r="2" fill="#f4a24f"/></g>`; }).join('')}`,
      hoja: () => `<path d="M84 116 L100 140 L116 116" fill="none" stroke="#5cc28a" stroke-width="7"/><circle cx="100" cy="146" r="12" fill="#e9f7d9" stroke="#3f9e6a" stroke-width="3"/><path d="M93 152 C92 140 102 136 108 139 C108 147 100 153 93 152 Z" fill="#5cc28a"/><path d="M94 151 L104 142" stroke="#2c7a4f" stroke-width="1.5"/>`,
      medallon: () => `<path d="M70 114 Q100 136 130 114" fill="none" stroke="#e8b730" stroke-width="3" stroke-dasharray="4 2"/><circle cx="100" cy="140" r="15" fill="#f4c24f" stroke="#c99420" stroke-width="3"/><circle cx="100" cy="140" r="9" fill="none" stroke="#c99420" stroke-width="1.5"/><path d="M100 133 l6 7 l-6 7 l-6 -7 Z" fill="#e0245e"/>`
    },
    /* ---------- ampliación 17/12 (PLAN.md §28) ---------- */
    fondos: {
      burbujas: () => disco('#cfeefb') + `<g fill="none" stroke="#fff" stroke-width="2.5" opacity=".9">${[[28, 62, 8], [44, 34, 5], [170, 40, 7], [160, 70, 4], [24, 112, 5], [178, 118, 6], [150, 18, 3.5], [34, 150, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
      atardecer: () => disco('#ffcf8a') + `<path d="M15.7 50 A97 97 0 0 1 184.3 50 Z" fill="#ff9fb0"/><circle cx="100" cy="150" r="42" fill="#ff7e5f"/><path d="M18.1 150 L181.9 150 A97 97 0 0 1 18.1 150 Z" fill="#4a86c8"/><path d="M40 164 h24 M120 172 h30 M70 182 h22" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`,
      noche: () => disco('#1d2a4f') + `<circle cx="160" cy="44" r="16" fill="#fff3c4"/><circle cx="168" cy="38" r="14" fill="#1d2a4f"/><g fill="#fff">${[[30, 50, 2], [52, 22, 1.6], [24, 96, 1.8], [178, 92, 2], [150, 14, 1.5], [36, 142, 1.6], [172, 150, 1.8], [120, 10, 1.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
      arrecife: () => disco('#7fd3e6') + `<path d="M12.6 140 Q100 122 187.4 140 A97 97 0 0 1 12.6 140 Z" fill="#f3d9a4"/><g fill="#f0607a"><rect x="26" y="96" width="7" height="40" rx="3.5"/><rect x="16" y="108" width="6" height="22" rx="3"/><rect x="37" y="112" width="6" height="18" rx="3"/></g><g fill="#a98ae8"><rect x="166" y="92" width="7" height="44" rx="3.5"/><rect x="176" y="104" width="6" height="24" rx="3"/><rect x="156" y="110" width="6" height="20" rx="3"/></g><circle cx="50" cy="150" r="5" fill="#f4a24f"/><circle cx="150" cy="156" r="4" fill="#fff" opacity=".8"/>`,
      algas: () => disco('#9be0c0') + `<g fill="none" stroke-linecap="round"><path d="M30 160 Q18 130 32 104 Q44 80 28 54" stroke="#3f9e6a" stroke-width="8"/><path d="M50 172 Q40 146 52 124" stroke="#56b77f" stroke-width="6"/><path d="M170 160 Q184 132 168 104 Q156 80 172 56" stroke="#3f9e6a" stroke-width="8"/><path d="M150 172 Q160 148 148 126" stroke="#56b77f" stroke-width="6"/></g>`,
      biblioteca: () => disco('#f1e2c6') + `<g fill="#9a6b3d"><rect x="11" y="60" width="178" height="5"/><rect x="5" y="110" width="190" height="5"/><rect x="26" y="160" width="148" height="5"/></g>${[[18, 60], [156, 60], [12, 110], [158, 110], [30, 160], [148, 160]].map(([x, y], i) => [0, 1, 2].map(k => `<rect x="${x + k * 9}" y="${y - 20 + (k === 1 ? 3 : 0)}" width="7" height="${20 - (k === 1 ? 3 : 0)}" fill="${['#e85d75', '#4fb3e8', '#7bd389', '#f4c24f', '#a98ae8', '#f4a24f'][(i + k) % 6]}"/>`).join('')).join('')}`,
      arcoiris: () => disco('#dff3ff') + `<g fill="none" stroke-width="8">${['#e85d75', '#f4a24f', '#f4d24f', '#7bd389', '#4fb3e8', '#a98ae8'].map((c, i) => { const r = 82 - i * 8; return `<path d="M${100 - r} 150 A${r} ${r} 0 0 1 ${100 + r} 150" stroke="${c}"/>`; }).join('')}</g><g fill="#fff"><circle cx="22" cy="150" r="10"/><circle cx="34" cy="154" r="9"/><circle cx="178" cy="150" r="10"/><circle cx="166" cy="154" r="9"/></g>`,
      confeti: () => disco('#ffe9b8') + Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = 30 + (i * 37 % 60); const x = 100 + r * Math.cos(a), y = 98 + r * Math.sin(a); return `<rect x="${(x - 5).toFixed(1)}" y="${(y - 2.5).toFixed(1)}" width="10" height="5" rx="1.5" fill="${['#e85d75', '#4fb3e8', '#f4c24f', '#7bd389', '#a98ae8'][i % 5]}" transform="rotate(${i * 47 % 180} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join(''),
      pradera: () => disco('#cfefff') + `<circle cx="160" cy="40" r="14" fill="#ffd84a"/><path d="M8.4 130 Q60 104 110 124 T194.9 118 A97 97 0 0 1 8.4 130 Z" fill="#8fd17a"/><path d="M20 156 Q80 136 140 152 T188 146 A97 97 0 0 1 20 156 Z" fill="#6fbf62"/>${[[34, 150, '#fbfaf6'], [58, 166, '#f2789a'], [150, 164, '#ffd84a'], [172, 150, '#fbfaf6'], [120, 178, '#a98ae8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/><circle cx="${x}" cy="${y}" r="1.6" fill="#f4a24f"/>`).join('')}`,
      campeon: () => disco('#2d3b6e') + `<g fill="#ffd23f" opacity=".6">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, d = Math.PI / 30, p = t => `${(100 + 97 * Math.cos(t)).toFixed(1)} ${(98 + 97 * Math.sin(t)).toFixed(1)}`; return `<path d="M100 98 L${p(a - d)} L${p(a + d)} Z"/>`; }).join('')}</g><g fill="#fff">${[[30, 60], [170, 56], [24, 120], [178, 128], [60, 24], [140, 22]].map(([x, y]) => `<path d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z" transform="translate(${x} ${y})"/>`).join('')}</g>`,
      galaxia: () => disco('#2a1b4a') + `<ellipse cx="60" cy="140" rx="50" ry="26" fill="#6b3fa0" opacity=".6" transform="rotate(-25 60 140)"/><ellipse cx="150" cy="70" rx="40" ry="18" fill="#c04f9b" opacity=".35" transform="rotate(20 150 70)"/><g fill="#fff">${[[30, 60, 1.8], [56, 24, 1.4], [176, 112, 1.8], [140, 168, 1.5], [22, 120, 1.4], [100, 186, 1.5], [186, 70, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><circle cx="164" cy="34" r="11" fill="#f4a24f"/><ellipse cx="164" cy="34" rx="20" ry="5" fill="none" stroke="#ffe1a8" stroke-width="2.5" transform="rotate(-20 164 34)"/>`
    },
    espalda: {
      capa: () => `<path d="M58 98 C40 140 24 168 16 192 Q100 176 184 192 C176 168 160 140 142 98 Z" fill="#d6324a"/><path d="M58 98 C46 130 34 160 28 186 M142 98 C154 130 166 160 172 186" stroke="#a51f36" stroke-width="3" fill="none" opacity=".7"/>`,
      mariposa: () => espejo(`<path d="M50 80 C12 30 -6 58 4 90 C-4 120 22 138 48 110 Z" fill="#f4a24f" stroke="#7a3f12" stroke-width="3"/><circle cx="20" cy="68" r="7" fill="#fff4d6"/><circle cx="22" cy="110" r="5" fill="#e85d75"/>`),
      globos: () => `<g stroke="#8a8f9a" stroke-width="1.5" fill="none"><path d="M150 96 L160 -2 M150 96 L182 18 M150 96 L188 52"/></g>${[[160, -14, '#e85d75'], [184, 8, '#4fb3e8'], [190, 42, '#f4c24f']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="15" fill="${c}"/><ellipse cx="${x - 4}" cy="${y - 6}" rx="3" ry="5" fill="#fff" opacity=".5"/>`).join('')}`,
      angel: () => espejo(`<path d="M52 84 C24 48 -2 52 2 70 C4 76 10 78 16 78 C2 84 4 94 18 96 C6 102 12 114 26 110 C22 120 36 124 50 110 Z" fill="#fbfaf6" stroke="#b9c3d6" stroke-width="2.5" stroke-linejoin="round"/>`),
      cohete: () => espejo(`<rect x="24" y="70" width="20" height="58" rx="9" fill="#8d96a8" stroke="#5f6676" stroke-width="2.5"/><rect x="24" y="84" width="20" height="6" fill="#e85d4a"/><path d="M27 128 L34 156 L41 128 Z" fill="#f4a24f"/><path d="M30 128 L34 144 L38 128 Z" fill="#ffe066"/>`),
      dragon: () => espejo(`<path d="M52 76 L6 18 L20 52 L-2 48 L16 80 L-4 88 L22 104 L8 120 L50 108 Z" fill="#3fa36b" stroke="#1f6b43" stroke-width="3" stroke-linejoin="round"/><path d="M50 84 L14 36 M48 94 L10 84 M48 102 L18 110" stroke="#1f6b43" stroke-width="2" opacity=".7"/>`),
      rayos: () => espejo(`<path d="M52 80 L14 40 L30 70 L4 64 L28 92 L6 100 L50 108 Z" fill="#ffd84a" stroke="#c99420" stroke-width="3" stroke-linejoin="round"/>`),
      aura: () => `<g class="p-aura"><circle cx="100" cy="76" r="76" fill="#ffd76a" opacity=".22"/><circle cx="100" cy="76" r="74" fill="none" stroke="#ffd76a" stroke-width="5" opacity=".8"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${(100 + 82 * Math.cos(a)).toFixed(1)} ${(76 + 82 * Math.sin(a)).toFixed(1)} L${(100 + 96 * Math.cos(a)).toFixed(1)} ${(76 + 96 * Math.sin(a)).toFixed(1)}" stroke="#ffc83d" stroke-width="5" stroke-linecap="round"/>`; }).join('')}</g>`
    },
    estampados: {
      lunares: () => `<g fill="#fff" opacity=".38">${[[70, 40, 7], [100, 32, 6], [56, 76, 5], [146, 82, 6], [84, 122, 4], [118, 122, 5], [100, 58, 4], [146, 108, 4], [54, 104, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
      rayas: () => `<g fill="none" stroke="#000" stroke-opacity=".2" stroke-width="6" stroke-linecap="round">${espejo('<path d="M43 66 Q54 72 62 64 M44 92 Q56 94 62 86 M52 114 Q60 114 66 106 M88 24 Q94 34 90 44"/>')}</g>`,
      corazones: () => `<g fill="#fff" opacity=".5">${[[66, 44, -15], [102, 30, 10], [138, 50, 20], [54, 96, -10], [148, 98, 12], [100, 122, 0]].map(([x, y, a]) => `<path d="M0 3 C-6 -2 -4 -7 0 -4 C4 -7 6 -2 0 3 Z" transform="translate(${x} ${y}) rotate(${a}) scale(1.7)"/>`).join('')}</g>`,
      brillos: () => `<g fill="#fff" opacity=".85">${[[64, 46, 1], [96, 30, .8], [138, 46, 1.1], [54, 92, .7], [148, 96, .8], [112, 122, .7]].map(([x, y, s]) => `<path d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}</g>`,
      llamas: () => `<g>${[[54, 116, 1.5], [146, 116, 1.5], [100, 46, .9]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 C-12 -10 -9 -26 0 -38 C2 -26 14 -22 9 -8 C7 -3 4 0 0 0 Z" fill="#ff7a2f" opacity=".9"/><path d="M0 -2 C-6 -8 -4 -16 0 -22 C2 -15 7 -12 4 -5 C3 -3 2 -2 0 -2 Z" fill="#ffd84a"/></g>`).join('')}</g>`,
      rayo: () => `<path d="M106 24 L90 50 L100 50 L93 68 L114 40 L103 40 L110 24 Z" fill="#ffe066" stroke="#c99420" stroke-width="2.5" stroke-linejoin="round"/>`,
      escamas: () => `<g fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.5">${[[34, 70, 130], [46, 60, 140], [58, 52, 148]].map(([y, x0, x1]) => { let p = ''; for (let x = x0 + (y % 2 ? 6 : 0); x + 12 <= x1; x += 13) p += `M${x} ${y} q6.5 8 13 0 `; return `<path d="${p}"/>`; }).join('')}</g>`,
      constelacion: () => `<g stroke="#fff" stroke-opacity=".55" stroke-width="1.5" fill="none"><path d="M60 50 L80 34 L102 42 L122 28 L142 52 M102 42 L98 60"/></g><g fill="#fff">${[[60, 50], [80, 34], [102, 42], [122, 28], [142, 52], [98, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8"/>`).join('')}</g>`
    },
    mano: {
      lapiz: () => `<g transform="translate(190 154) rotate(20)"><rect x="-4" y="-30" width="8" height="34" fill="#f4c24f" stroke="#c99420" stroke-width="1.5"/><path d="M-4 4 L0 14 L4 4 Z" fill="#f6d7b8"/><path d="M-1.4 10.5 L0 14 L1.4 10.5 Z" fill="#2b2e36"/><rect x="-4" y="-37" width="8" height="7" rx="2" fill="#f2789a"/></g>`,
      helado: () => `<path d="M181 150 L199 150 L190 174 Z" fill="#e0a96d" stroke="#b8803f" stroke-width="1.5"/><circle cx="185" cy="146" r="7" fill="#f2789a"/><circle cx="195" cy="146" r="7" fill="#7fdcc0"/><circle cx="190" cy="138" r="7" fill="#fbf3e4"/><circle cx="190" cy="131" r="2.5" fill="#d6324a"/>`,
      taza: () => `<rect x="179" y="150" width="20" height="20" rx="4" fill="#fbfaf6" stroke="#c94a4a" stroke-width="2.5"/><path d="M199 154 q8 0 8 6 q0 6 -8 6" fill="none" stroke="#c94a4a" stroke-width="2.5"/><rect x="182" y="153" width="14" height="4" fill="#7a4a2a"/><path d="M185 145 q-3 -5 0 -10 M193 145 q-3 -5 0 -10" stroke="#a7aebb" stroke-width="2" fill="none" stroke-linecap="round"/>`,
      balon: () => `<circle cx="190" cy="156" r="13" fill="#fff" stroke="#2b2e36" stroke-width="2"/><path d="M190 150 l5 3.6 l-2 6 h-6 l-2 -6 Z" fill="#2b2e36"/><path d="M190 150 v-7 M195 153.6 l6.5 -2 M193 159.6 l4 5.5 M187 159.6 l-4 5.5 M185 153.6 l-6.5 -2" stroke="#2b2e36" stroke-width="1.6"/>`,
      globo: () => `<path d="M190 172 Q186 150 196 128" fill="none" stroke="#8a8f9a" stroke-width="1.5"/><ellipse cx="198" cy="110" rx="13" ry="16" fill="#e85d75"/><path d="M196 126 l2 -2 l2 2 Z" fill="#c94770"/><ellipse cx="193" cy="104" rx="3" ry="5" fill="#fff" opacity=".5"/>`,
      varita: () => `<path d="M186 172 L198 132" stroke="#2b2e36" stroke-width="4" stroke-linecap="round"/><path d="M198 132 l-1 -2" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M200 112 l4 9 l10 1 l-7.5 6.5 l2.5 10 l-9 -5.5 l-9 5.5 l2.5 -10 l-7.5 -6.5 l10 -1 Z" fill="#f4c24f" stroke="#c99420" stroke-width="1.5" stroke-linejoin="round"/><path d="M180 118 l2 -4 l2 4 l-2 4 Z M214 146 l2 -4 l2 4 l-2 4 Z" fill="#ffe066"/>`,
      libro: () => `<path d="M190 152 q-8 -5 -17 -2 v19 q9 -3 17 2 Z" fill="#fbfaf6" stroke="#3c7bd9" stroke-width="2"/><path d="M190 152 q8 -5 17 -2 v19 q-9 -3 -17 2 Z" fill="#fbfaf6" stroke="#3c7bd9" stroke-width="2"/><path d="M177 157 h9 M177 162 h9 M194 157 h9 M194 162 h9" stroke="#b9c3d6" stroke-width="1.5"/>`,
      cronometro: () => `<circle cx="190" cy="158" r="13" fill="#fbfaf6" stroke="#3c7bd9" stroke-width="3.5"/><rect x="186" y="140" width="8" height="5" rx="1.5" fill="#3c7bd9"/><path d="M190 158 V149 M190 158 l6 4" stroke="#2b2e36" stroke-width="2.2" stroke-linecap="round"/><path d="M201 146 l4 -4" stroke="#3c7bd9" stroke-width="3" stroke-linecap="round"/>`,
      trofeo: () => `<path d="M180 134 h20 v8 q0 12 -10 15 q-10 -3 -10 -15 Z" fill="#f4c24f" stroke="#c99420" stroke-width="2"/><path d="M180 138 q-8 0 -7 6 q1 6 8 5 M200 138 q8 0 7 6 q-1 6 -8 5" fill="none" stroke="#c99420" stroke-width="2"/><rect x="187" y="157" width="6" height="7" fill="#c99420"/><rect x="181" y="164" width="18" height="6" rx="1.5" fill="#7a5a32"/>`,
      bandera: () => `<path d="M188 178 V112" stroke="#7a5a32" stroke-width="3.5" stroke-linecap="round"/><path d="M189 113 L216 122 L189 132 Z" fill="#f47a52"/><circle cx="199" cy="122" r="4" fill="#fff"/>`,
      tridente: () => `<path d="M190 180 V114" stroke="#e8b730" stroke-width="4" stroke-linecap="round"/><path d="M178 112 v-12 M190 112 v-18 M202 112 v-12 M178 112 h24" stroke="#e8b730" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M175 102 l3 -6 l3 6 M187 96 l3 -6 l3 6 M199 102 l3 -6 l3 6" fill="#e8b730"/>`
    },
    mascotas: {
      pez: () => masc(`<path d="M8 32 L-1 24 L-1 40 Z" fill="#f4a24f"/><ellipse cx="18" cy="32" rx="12" ry="8" fill="#f4a24f"/><path d="M14 25 q4 -6 8 0" fill="#e0873a"/><path d="M15 26 v12 M10 28 v8" stroke="#fff" stroke-width="2" opacity=".7"/><circle cx="24" cy="30" r="2" fill="#1c1f26"/>`),
      cangrejo: () => masc(`<path d="M10 38 l-6 6 M10 41 l-5 7 M26 38 l6 6 M26 41 l5 7 M10 32 L4 24 M26 32 L32 24 M14 28 v-6 M22 28 v-6" stroke="#c94a3a" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="18" cy="35" rx="11" ry="8" fill="#e85d4a"/><circle cx="3" cy="21" r="5" fill="#e85d4a"/><circle cx="33" cy="21" r="5" fill="#e85d4a"/><circle cx="14" cy="21" r="2.6" fill="#fff"/><circle cx="22" cy="21" r="2.6" fill="#fff"/><circle cx="14" cy="21" r="1.3" fill="#1c1f26"/><circle cx="22" cy="21" r="1.3" fill="#1c1f26"/><path d="M15 38 q3 2 6 0" stroke="#7a2418" stroke-width="1.5" fill="none"/>`),
      perrito: () => masc(`<circle cx="18" cy="32" r="16" fill="#bfe8ff" fill-opacity=".35" stroke="#fff" stroke-width="2"/><ellipse cx="8" cy="32" rx="4" ry="8" fill="#9a6b3d" transform="rotate(20 8 32)"/><ellipse cx="28" cy="32" rx="4" ry="8" fill="#9a6b3d" transform="rotate(-20 28 32)"/><circle cx="18" cy="32" r="10" fill="#d9a066"/><ellipse cx="18" cy="37" rx="5.5" ry="4" fill="#f3d9b4"/><ellipse cx="18" cy="35" rx="2.4" ry="1.8" fill="#2b2e36"/><circle cx="14" cy="29" r="1.6" fill="#2b2e36"/><circle cx="22" cy="29" r="1.6" fill="#2b2e36"/><path d="M17 40 q1 4 2 0" fill="#e85d75"/><ellipse cx="13" cy="21" rx="3" ry="2" fill="#fff" opacity=".7"/>`),
      tortuga: () => masc(`<ellipse cx="7" cy="40" rx="4" ry="2.5" fill="#7bc47f"/><ellipse cx="27" cy="40" rx="4" ry="2.5" fill="#7bc47f"/><circle cx="33" cy="32" r="5" fill="#7bc47f"/><circle cx="35" cy="31" r="1.2" fill="#1c1f26"/><path d="M5 36 Q6 20 18 20 Q30 20 31 36 Z" fill="#3f9e6a"/><path d="M12 25 l6 -3 l6 3 l-1 7 h-10 Z" fill="none" stroke="#2c7a4f" stroke-width="1.8"/>`),
      medusa: () => masc(`<path d="M10 34 q-3 6 0 10 q3 4 0 8 M15 34 q-3 6 0 12 M21 34 q3 6 0 12 M26 34 q3 6 0 10 q-3 4 0 8" stroke="#c9a8f5" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M5 34 Q18 4 31 34 Z" fill="#c9a8f5" fill-opacity=".9"/><circle cx="14" cy="27" r="1.6" fill="#1c1f26"/><circle cx="22" cy="27" r="1.6" fill="#1c1f26"/><path d="M16 31 q2 2 4 0" stroke="#1c1f26" stroke-width="1.3" fill="none"/>`),
      caballito: () => masc(`<path d="M20 24 C30 24 32 36 25 42 C21 46 23 51 27 53 C31 55 29 61 23 59" fill="none" stroke="#f4c24f" stroke-width="7" stroke-linecap="round"/><path d="M27 30 l7 3 l-6 4" fill="#e0a92f"/><circle cx="19" cy="20" r="7.5" fill="#f4c24f"/><path d="M13 21 h-9" stroke="#f4c24f" stroke-width="4.5" stroke-linecap="round"/><path d="M19 12 l2 -5 l2 5" fill="#e0a92f"/><circle cx="18" cy="18" r="1.7" fill="#1c1f26"/>`),
      patito: () => masc(`<ellipse cx="17" cy="38" rx="13" ry="8" fill="#ffd84a"/><path d="M4 36 q-4 -6 2 -6" fill="#ffd84a"/><circle cx="24" cy="26" r="7.5" fill="#ffd84a"/><path d="M31 26 l7 2 l-7 2 Z" fill="#f4a24f"/><circle cx="26" cy="24" r="1.6" fill="#1c1f26"/><path d="M10 37 q5 4 10 0" stroke="#e0b52f" stroke-width="2" fill="none"/>`),
      ballena: () => masc(`<path d="M18 16 q-3 -6 -7 -6 M18 16 q0 -7 0 -9 M18 16 q3 -6 7 -6" stroke="#9fd3f0" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M4 34 Q4 20 18 20 Q32 20 32 34 Q32 44 18 44 Q8 44 4 34 Z" fill="#5b8def"/><path d="M32 34 l8 -8 l-2 10 l2 8 Z" fill="#5b8def"/><path d="M6 36 Q18 46 30 38" fill="#cfe0ff"/><circle cx="12" cy="30" r="1.8" fill="#1c1f26"/>`),
      dragoncito: () => masc(`<path d="M22 22 L34 10 L32 26 Z" fill="#7bd389" stroke="#3f9e6a" stroke-width="1.5"/><ellipse cx="20" cy="38" rx="11" ry="9" fill="#5cc28a"/><path d="M29 42 q8 4 6 -6" fill="none" stroke="#5cc28a" stroke-width="4" stroke-linecap="round"/><circle cx="12" cy="26" r="8" fill="#5cc28a"/><path d="M7 19 l-1 -6 l4 4 M15 18 l2 -6 l1 6" fill="#f4e3a1" stroke="#c9b56a" stroke-width="1"/><circle cx="9" cy="25" r="1.7" fill="#1c1f26"/><ellipse cx="20" cy="40" rx="6" ry="5" fill="#d8f5c8"/><path d="M4 29 q-3 -1 -5 1" stroke="#f4a24f" stroke-width="2" fill="none" stroke-linecap="round"/>`)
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
      retos: MECA.retos ? MECA.retos.hechos().length : 0,
      /* Pase de retos (js/pase.js): retos superados en cada pista */
      paseFacil: MECA.pase ? MECA.pase.pasos('facil') : 0, paseMedio: MECA.pase ? MECA.pase.pasos('medio') : 0, paseDificil: MECA.pase ? MECA.pase.pasos('dificil') : 0
    };
  }
  function xpDe(h) {
    const X = Object.assign({ cadaCaracteres: 10, leccion: 25, estrella: 25, ejercicioAprobado: 30, nivelSuperado: 100, final: 60, partida: 8 }, cfg().xp);
    return Math.floor(h.chars / X.cadaCaracteres) + h.lecciones * X.leccion + h.estrellas * X.estrella +
      h.aprobados * X.ejercicioAprobado + h.niveles * X.nivelSuperado + h.finales * X.final + h.partidas * X.partida + (h.retos || 0) * (MECA.retos ? MECA.retos.XP_RETO : 0) +
      (MECA.metas ? MECA.metas.xpGanada() : 0) + (MECA.mascota ? MECA.mascota.xpGanada() : 0) + (MECA.pase ? MECA.pase.xpGanada() : 0);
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
    racha: n => `Practica ${n} días seguidos`, ppm: n => `Escribe 1 minuto a ${n} ppm con 90% de precisión`, juegos: n => `Juega ${n} partidas en Minijuegos`, retos: n => `Supera ${n} retos del día`,
    paseFacil: n => `Supera ${n} retos del pase en Fácil (se suman todas las semanas)`, paseMedio: n => `Supera ${n} retos del pase en Medio (se suman todas las semanas)`, paseDificil: n => `Supera ${n} retos del pase en Difícil (se suman todas las semanas)`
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
    const ver = el.querySelector('a.btn'); if (ver) ver.onclick = () => { if (d.objeto) { pest = d.objeto.tipo; const g2 = A.get('avatar', {}); if (d.objeto.tipo === 'colores' ? g2.color !== d.objeto.id : g2[d.objeto.tipo] !== d.objeto.id) equipar(d.objeto.tipo, d.objeto.id); } setTimeout(cerrar, 50); };
    el.onmouseenter = () => clearTimeout(celebrar.t); el.onmouseleave = temporizar;
    void el.offsetWidth; el.classList.add('on'); temporizar();
  }

  /* Comprobar también justo después de guardar algo que da XP (sesiones, lecciones, partidas, retos,
     objetivos, regalos), por si esa vía no refresca la cabecera: así ningún nivel se queda sin aviso. */
  const CLAVES_XP = ['sesiones', 'progreso', 'juegos', 'retos', 'metas', 'mascota', 'pase'];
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
    const capa = (t, id, col) => id && DIBUJO[t] && DIBUJO[t][id] ? DIBUJO[t][id](col) : '';
    return {
      colores: c,
      debajo: (guard.fondos && DIBUJO.fondos[guard.fondos] ? `<g class="p-fondo">${capa('fondos', guard.fondos)}</g>` : '') + capa('espalda', guard.espalda),
      piel: capa('estampados', guard.estampados),
      encima: capa('cuello', guard.cuello) + capa('gafas', guard.gafas) + capa('gorros', guard.gorros, c ? c.ten : '#f0532d') + (guard.mano && DIBUJO.mano[guard.mano] ? `<g transform="translate(190 176) scale(1.3) translate(-190 -176)">${capa('mano', guard.mano)}</g>` : '') + capa('mascotas', guard.mascotas)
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
  let pest = 'colores';
  /* Miniatura de un objeto para el armario: cada tipo enseña la zona del pulpo donde va */
  const CAJA = { gorros: '30 -50 170 110', gafas: '36 56 128 56', cuello: '40 100 120 70', fondos: '0 0 200 196', espalda: '-10 -20 220 216', estampados: '36 16 128 120', mano: '164 92 56 92', mascotas: '-14 -16 66 84' };
  function miniatura(tipo, id) {
    const d = DIBUJO[tipo] && DIBUJO[tipo][id] ? DIBUJO[tipo][id]('#f0532d') : '';
    const cabeza = '<ellipse cx="100" cy="76" rx="60" ry="56" fill="#f47a52"/>';
    const cuerpo = tipo === 'estampados' ? cabeza + d : tipo === 'espalda' ? d + `<g opacity=".35">${cabeza}</g>` : d;
    return `<svg viewBox="${CAJA[tipo] || '0 0 200 196'}" class="mini-obj${tipo === 'fondos' || tipo === 'espalda' || tipo === 'estampados' ? ' mini-gr' : ''}" aria-hidden="true">${cuerpo}</svg>`;
  }
  /* Línea de resumen: cuántas cosas tienes, la siguiente que está más cerca y botones de azar y quitar */
  function resumenArmario(c, libres, h, nv) {
    const lista = todos(), tengo = lista.filter(o => libres.has(clave(o))).length;
    const prox = lista.filter(o => o.req && !libres.has(clave(o))).map(o => {
      const [k, v] = Object.entries(o.req)[0]; const val = k === 'nivel' ? nv.n : k === 'juegos' ? h.partidas : (h[k] || 0);
      return { o, k, v, pct: Math.min(.99, val / v) };
    }).sort((a, b) => b.pct - a.pct)[0];
    return `<div class="arm-resumen"><span><b>${tengo}</b> de ${lista.length} cosas para tu pulpo${prox ? ` · lo siguiente: <b>${U.esc(prox.o.nombre)}</b> (${U.esc(REQ_TXT[prox.k](prox.v).toLowerCase())})` : ' · ¡lo tienes todo!'}</span>
      <span class="arm-bots"><button type="button" class="btn alt" id="armAzar" title="Combina al azar cosas que ya tienes">🎲 Al azar</button><button type="button" class="btn alt" id="armQuitar">Quitar todo</button></span></div>`;
  }
  /* Combinación al azar con lo desbloqueado (cada parte tiene un 60 % de salir) */
  function azar() {
    const { libres } = estado(), c = cfg(), g = Object.assign({ color: 'naranja', desbloq: [] }, A.get('avatar', {}));
    Object.keys(TIPOS).forEach(t => {
      const mios = (c[t] || []).filter(o => libres.has(t + ':' + o.id));
      if (t === 'colores') { if (mios.length) g.color = mios[Math.floor(Math.random() * mios.length)].id; return; }
      g[t] = mios.length && Math.random() < 0.6 ? mios[Math.floor(Math.random() * mios.length)].id : null;
    });
    A.set('avatar', g);
  }
  function quitarTodo() {
    const g = Object.assign({ color: 'naranja', desbloq: [] }, A.get('avatar', {}));
    Object.keys(TIPOS).forEach(t => { if (t !== 'colores') g[t] = null; });
    A.set('avatar', g);
  }

  function armario(cont) {
    function pintar() {
      const { h, nv, guard, libres } = estado();
      const c = cfg();
      const boton = (o, tipo) => {
        const ok = libres.has(tipo + ':' + o.id); const puesto = tipo === 'colores' ? guard.color === o.id : guard[tipo] === o.id;
        const req = o.req ? Object.entries(o.req)[0] : null;
        const prev = tipo === 'colores' ? `<span class="muestra" style="background:${o.cab}"></span>` : miniatura(tipo, o.id);
        return `<button class="obj${puesto ? ' puesto' : ''}" ${ok ? '' : 'disabled'} data-t="${tipo}" data-id="${o.id}" aria-pressed="${puesto}" title="${ok ? U.esc(o.nombre) : U.esc(REQ_TXT[req[0]](req[1]))}">${prev}<span>${U.esc(o.nombre)}</span>${ok ? '' : `<small>🔒 ${U.esc(REQ_TXT[req[0]](req[1]))}</small>`}</button>`;
      };
      const fila = tipo => `<p class="mute peq-txt">${tipo === 'colores' ? 'Elige el color de tu pulpo.' : 'Pulsa una cosa para ponérsela y otra vez para quitarla.'}</p><div class="armario">${(c[tipo] || []).map(o => boton(o, tipo)).join('')}</div>`;
      const ri = infoRacha(h);
      const racha = `<p class="mute peq-txt">Un accesorio nuevo por cada meta de días seguidos.</p>
        <p class="mute peq-txt" id="racha-info">Racha actual: ${ri.actual} ${ri.actual === 1 ? 'día' : 'días'} · mejor racha: ${ri.mejor} ${ri.mejor === 1 ? 'día' : 'días'}${ri.sig ? ` · siguiente premio: ${U.esc(ri.sig.nombre)} a los ${ri.sig.req.racha} días` : ' · ¡tienes todos los premios!'}${ri.sig ? '.' : ''} Si la racha se corta, lo ganado no se pierde.</p>
        <div class="armario armario-racha">${deRacha().map(o => boton(o, o.tipo).replace('<span>', `<b class="dias">${o.req.racha} ${o.req.racha === 1 ? 'día' : 'días'}</b><span>`)).join('')}</div>`;
      cont.innerHTML = `<div class="armario-cab"><div class="armario-prev">${miPulpo({ animo: 'animo' })}</div><div>
        <p class="mp-nivel" style="font-size:20px">Nivel ${nv.n}${nv.titulo ? ' · ' + U.esc(nv.titulo) : ''}</p>
        <div class="xpbar grande"><i style="width:${(nv.pct * 100).toFixed(1)}%"></i></div>
        <p class="mute">${U.num(nv.xp, 0)} XP. Te faltan ${U.num(nv.falta, 0)} XP para el nivel ${nv.n + 1}.</p>
        <p class="mute peq-txt">Ganas experiencia escribiendo (1 XP cada ${(c.xp || {}).cadaCaracteres || 10} letras correctas), terminando lecciones y estrellas, aprobando ejercicios y niveles, descubriendo finales de historias, jugando minijuegos, superando el reto del día y consiguiendo tus objetivos de la semana y del mes.</p>
        <p class="mute peq-txt">Llevas ${h.lecciones} ${h.lecciones === 1 ? "lección" : "lecciones"}, ${h.niveles} ${h.niveles === 1 ? "nivel superado" : "niveles superados"}, ${h.finales} ${h.finales === 1 ? "final" : "finales"}, ${h.partidas} ${h.partidas === 1 ? "partida" : "partidas"}, una racha máxima de ${h.racha} ${h.racha === 1 ? "día" : "días"} y un mejor minuto de ${h.ppm} ppm.</p></div></div>
        ${resumenArmario(c, libres, h, nv)}
        <div class="chips arm-pest" role="tablist" aria-label="Partes del armario">${Object.keys(PEST).filter(t => t === 'racha' || (c[t] || []).length).map(t => {
          const lista = t === 'racha' ? deRacha() : c[t].map(o => Object.assign({ tipo: t }, o));
          const n = lista.filter(o => libres.has(clave(o))).length;
          return `<button type="button" class="chip" role="tab" data-p="${t}" aria-pressed="${pest === t}" aria-selected="${pest === t}">${PEST[t]} <small>${n}/${lista.length}</small></button>`;
        }).join('')}</div>
        <div class="arm-panel" role="tabpanel">${pest === 'racha' ? racha : fila(pest)}</div>`;
      cont.querySelectorAll('.arm-pest .chip').forEach(b => b.onclick = () => { pest = b.dataset.p; pintar(); });
      const az = cont.querySelector('#armAzar'); if (az) az.onclick = () => { azar(); pintar(); MECA.refrescarCabecera && MECA.refrescarCabecera(); };
      const qt = cont.querySelector('#armQuitar'); if (qt) qt.onclick = () => { quitarTodo(); pintar(); MECA.refrescarCabecera && MECA.refrescarCabecera(); };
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

  MECA.avatar = { TIPOS, REQ_TXT, miniatura, todos, azar, quitarTodo, celebrar, estado, deRacha, infoRacha, nivelDe, comprobar, miPulpo, opciones, tarjeta, armario, equipar, partida, DIBUJO };
})();
