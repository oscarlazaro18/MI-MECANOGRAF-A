/* Tiempo ahorrado y por qué merece la pena la técnica (18/12/2026, idea 3 de Oscar).
   1) Evolución › «Tiempo ahorrado» (#/evolucion/ahorro): con tu velocidad actual y una meta
      (por defecto +20 ppm) calcula el tiempo que ahorras por cada 1.000 palabras, al día y al año
      con uso ligero (~1.000 palabras/día), normal (~3.000) o intenso (~6.000).
   2) En el resultado de las pruebas de nivel y del examen, una frase corta: «a esta velocidad,
      3.000 palabras te llevan 75 min; con 10 ppm más, 60» (o comparando con tu velocidad al empezar).
   3) Tarjeta «¿Por qué aprender la técnica?» en la prueba inicial y en el mapa de Iniciación.
   La frase y la tarjeta se cierran con ✕ y no vuelven a salir (clave por perfil «ahorro»).
   Son estimaciones: cuentan solo el tiempo tecleando, no el de pensar.
   Para quitarlo todo: borra este archivo y su línea en js/datos.js. Lo demás ya comprueba
   «if (MECA.ahorro)» (js/vistas/evolucion.js, prueba.js, examen.js e iniciacion.js) y sus
   estilos están al final de css/app.css («Tiempo ahorrado»). */
(function () {
  const U = MECA.util, A = MECA.alm;
  const USOS = [
    { k: 'ligero', ico: '✉️', nombre: 'Uso ligero', palabras: 1000, ej: 'unos correos y mensajes', pc: '~1 h de ordenador al día' },
    { k: 'normal', ico: '💼', nombre: 'Uso normal', palabras: 3000, ej: 'trabajo o estudio con ordenador', pc: '~3-4 h de ordenador al día' },
    { k: 'intenso', ico: '🚀', nombre: 'Uso intenso', palabras: 6000, ej: 'escribes muchísimo cada día', pc: '~6-8 h de ordenador al día' }
  ];
  /* días al año: escribiendo 5 días a la semana (sin vacaciones) o todos los días */
  const DIAS_ANO = [230, 365];

  const est = () => A.get('ahorro', {}) || {};
  const guardar = c => A.set('ahorro', Object.assign(est(), c));
  const min = (palabras, ppm) => palabras / Math.max(1, ppm);
  const fmtMin = m => m < 1 ? 'menos de 1 min' : m < 90 ? Math.round(m) + ' min' : `${Math.floor(m / 60)} h ${U.pad(Math.round(m % 60))} min`;
  const fmtH = m => { const h = m / 60; return h < 1 ? U.num(h, 1) : String(Math.round(h)); };
  const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

  /* Velocidad de ahora (media de las 5 últimas sesiones medibles) y al empezar (pruebas de nivel o primeras sesiones) */
  function velocidades() {
    const ses = A.sesiones(), med = MECA.estad.medibles(ses, 20);
    const ahora = med.length ? Math.round(U.media(med.slice(-5).map(h => h.ppm))) : null;
    const pr = ses.filter(h => h.prueba && h.ppm > 0);
    const inicio = pr.length ? Math.round(U.media(pr.slice(0, 2).map(h => h.ppm))) : med.length >= 4 ? Math.round(U.media(med.slice(0, 2).map(h => h.ppm))) : null;
    return { ahora, inicio };
  }

  /* ---------- 2) Frase en el resultado ---------- */
  function frase(ppm, op = {}) {
    if (est().frase === false || !(ppm >= 5)) return '';
    const P = 3000, ya = Math.round(min(P, ppm));
    const ini = op.inicio !== undefined ? op.inicio : velocidades().inicio;
    let t;
    if (ini && ppm >= ini + 3) t = `Al empezar (${ini} ppm), 3.000 palabras te llevaban ${fmtMin(min(P, ini))}; a esta velocidad, ${fmtMin(ya)}. <b>Ya ahorras ${fmtMin(min(P, ini) - ya)}</b> en un día normal escribiendo.`;
    else t = `A esta velocidad, 3.000 palabras (un día normal escribiendo) te llevan <b>${fmtMin(ya)}</b>; con 10 ppm más, ${fmtMin(min(P, ppm + 10))}.`;
    return `<span class="ah-frase" data-ahorro-frase>⏱️ <span>${t}${op.enlace === false ? '' : ' <a href="#/evolucion/ahorro">Calcula cuánto ahorras</a>'}</span><button type="button" class="ah-x" data-ah-cerrar="frase" aria-label="No volver a mostrar esta frase" title="No volver a mostrar">✕</button></span>`;
  }

  /* ---------- 4) Aviso ocasional tras prácticas y pruebas (21/12/2026) ----------
     Sale como mucho 1 de cada INTERVALO sesiones válidas y medibles (≥20 s, validez.js), nunca a quien
     aún es principiante ni durante el alta. ✕ lo cierra (y retrasa el siguiente); «No más avisos» lo apaga
     (clave ahorro.ocasional=false). Devuelve '' si no toca. Para quitarlo: borra este bloque y las
     llamadas a MECA.ahorro.aviso (js/vistas/practica.js y examen.js). */
  const INTERVALO = 5;
  function aviso(ses) {
    try {
      if (!ses || est().ocasional === false || est().frase === false) return '';
      if (MECA.alta && MECA.alta.pendiente && MECA.alta.pendiente()) return '';
      if (MECA.iniciacion && MECA.iniciacion.principiante && MECA.iniciacion.principiante()) return '';
      if (!MECA.validez.vale(ses, 'entrenamiento') || !(ses.s >= 20) || !(ses.ppm >= 10)) return '';
      const n = (est().n || 0) + 1, ult = est().ult || 0;
      guardar({ n });
      if (n - ult < INTERVALO) return '';
      guardar({ ult: n });
      const ppm = Math.round(ses.ppm), ahorro = Math.round(min(3000, ppm) - min(3000, ppm + 10));
      return `<span class="ah-frase" data-ahorro-frase>⏱️ <span>Si subes de ${ppm} a ${ppm + 10} ppm, en un día normal escribiendo (3.000 palabras) ahorrarías unos <b>${fmtMin(ahorro)}</b>. <a href="#/evolucion/ahorro">Calcula cuánto ahorras</a> · <a href="#" data-ah-cerrar="ocasional">No más avisos</a></span><button type="button" class="ah-x" data-ah-cerrar="aviso" aria-label="Cerrar" title="Cerrar">✕</button></span>`;
    } catch (e) { return ''; }
  }

  /* ---------- 3) Tarjeta de la técnica ---------- */
  function tarjetaTecnica(op = {}) {
    if (est().tecnica === false) return '';
    return `<div class="ah-tec" role="note" data-ahorro-tec><button type="button" class="ah-x" data-ah-cerrar="tecnica" aria-label="Cerrar y no volver a mostrar" title="Cerrar">✕</button>
      <b>${op.titulo || '¿Ya escribes rápido sin técnica? Aprenderla merece la pena'}</b>
      <ul><li><span>🚀</span><span><b>Más techo.</b> Sin técnica casi todos se estancan en 40-55 ppm; con todos los dedos se llega a 60-80 o más.</span></li>
      <li><span>🎯</span><span><b>Menos errores</b> y un ritmo más constante: cada dedo sabe a qué tecla va.</span></li>
      <li><span>😌</span><span><b>Menos cansancio:</b> no miras el teclado ni mueves tanto las manos.</span></li></ul>
      <small>Son rangos orientativos. Al principio irás algo más lento, pero en unas semanas lo recuperas y lo superas.</small></div>`;
  }

  /* Enlaza los ✕ de lo anterior dentro de un contenedor */
  function enlazar(cont) {
    if (!cont) return;
    cont.querySelectorAll('[data-ah-cerrar]').forEach(b => b.onclick = e => {
      e.preventDefault();
      const k = b.dataset.ahCerrar; if (k === 'aviso') { /* solo cierra este */ } else guardar({ [k]: false });
      const caja = b.closest('[data-ahorro-frase],[data-ahorro-tec]'); if (caja) caja.remove();
    });
  }

  /* ---------- 1) Calculadora en Evolución ---------- */
  function calculadora(cont) {
    const v = velocidades();
    let ahora = v.ahora || 40, meta = ahora + 20;
    cont.innerHTML = `<div class="ah-calc">
      <div class="ah-entrada">
        <label>Ahora escribes a <input type="number" id="ahAhora" min="5" max="200" inputmode="numeric" value="${ahora}"> ppm</label>
        <label>y quieres llegar a <input type="number" id="ahMeta" min="5" max="250" inputmode="numeric" value="${meta}"> ppm</label>
        <div class="chips" id="ahMas">${[10, 20, 30].map(n => `<button type="button" class="chip" data-mas="${n}" aria-pressed="${n === 20}">+${n}</button>`).join('')}</div>
      </div>
      <p class="ah-origen mute">${v.ahora ? 'Tu velocidad actual sale de tus últimas sesiones; puedes cambiar los números.' : 'Aún no hay sesiones con tu velocidad: he puesto 40 ppm, cámbialo a tu gusto.'}</p>
      <div class="ah-grande" id="ahGrande"></div>
      <div class="ah-usos" id="ahUsos"></div>
      <p class="note">Son estimaciones: cuentan solo el tiempo tecleando, no el de pensar qué escribir. Al año, el rango va de escribir 5 días a la semana a hacerlo todos los días.</p>
    </div>`;
    const iA = U.$('#ahAhora', cont), iM = U.$('#ahMeta', cont);
    const pintar = () => {
      const a = Math.max(5, Math.min(200, +iA.value || 0)), m = Math.max(5, Math.min(250, +iM.value || 0));
      cont.querySelectorAll('#ahMas .chip').forEach(c => c.setAttribute('aria-pressed', m - a === +c.dataset.mas));
      const g = U.$('#ahGrande', cont), u = U.$('#ahUsos', cont);
      if (m <= a) { g.innerHTML = `<b>Pon una meta mayor que ${a} ppm</b><span>para ver cuánto tiempo ahorrarías.</span>`; u.innerHTML = ''; return; }
      const por1000 = min(1000, a) - min(1000, m);
      g.innerHTML = `<b>${fmtMin(por1000)}</b><span>menos por cada 1.000 palabras (de ${fmtMin(min(1000, a))} a ${fmtMin(min(1000, m))})</span>`;
      u.innerHTML = USOS.map(x => {
        const dia = min(x.palabras, a) - min(x.palabras, m);
        return `<div class="ah-uso"><span class="ah-ico">${x.ico}</span><div><b>${x.nombre}</b><small>${x.pc} · ~${miles(x.palabras)} palabras al día · ${x.ej}</small></div>
          <div class="ah-cifras"><span>Ahorras <b>${fmtMin(dia)}</b> al día</span><span>Ahorras <b>${fmtH(dia * DIAS_ANO[0])}-${fmtH(dia * DIAS_ANO[1])} h</b> al año</span></div></div>`;
      }).join('');
    };
    iA.oninput = iM.oninput = pintar;
    cont.querySelectorAll('#ahMas .chip').forEach(c => c.onclick = () => { iM.value = Math.max(5, Math.min(200, +iA.value || 0)) + +c.dataset.mas; pintar(); });
    pintar();
  }

  MECA.ahorro = { frase, aviso, INTERVALO, tarjetaTecnica, enlazar, calculadora, velocidades, minutos: min };
})();
