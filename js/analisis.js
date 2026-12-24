/* Análisis de un intento (fase 2).
   M03 · Regularidad propia: 100 / (1 + desviación típica / media) de la velocidad en tramos completos
   de 5 s; hace falta un mínimo de 6 tramos y media positiva («Muestra insuficiente» si no).
   Una velocidad constante da 100; alternar 20 y 60 da menos que ir siempre a 40.
   M08 · Desglose: palabras esperadas, caracteres escritos y sustituciones (letra esperada → escrita).
   En este motor cada pulsación ocupa una posición, así que no hay omitidos ni sobrantes: se muestran en 0. */
(function () {
  const U = MECA.util, VENT = 5, MIN_VENT = 6;
  function regularidad(v) {
    if (!v || v.length < MIN_VENT) return null;
    const m = v.reduce((a, b) => a + b, 0) / v.length; if (!(m > 0)) return null;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
    return Math.round(100 / (1 + sd / m));
  }
  function tramos(okT, errT, e) {
    const n = Math.floor(e / VENT), t = Array.from({ length: n }, () => ({ ppm: 0, err: 0 }));
    okT.forEach(x => { const i = Math.floor(x / VENT); if (t[i]) t[i].ppm += 60 / VENT / 5; });
    errT.forEach(x => { const i = Math.floor(x / VENT); if (t[i]) t[i].err++; });
    t.forEach(x => x.ppm = Math.round(x.ppm * 10) / 10);
    return { tramos: t, regularidad: regularidad(t.map(x => x.ppm)) };
  }
  function palabraEn(text, pos) {
    let a = pos, b = pos; while (a > 0 && text[a - 1] !== ' ') a--; while (b < text.length && text[b] !== ' ') b++;
    return text.slice(a, b).replace(/^[¿¡"'(«]+|[.,;:!?")'»]+$/g, '');
  }
  function desglose(text, pos, subs, ks) {
    const lista = subs.map(([p, esp, esc]) => ({ palabra: palabraEn(text, p), esperado: esp, escrito: esc })).filter(x => x.palabra);
    return { palabras: text.slice(0, pos).split(' ').filter(Boolean).length, escritos: ks, sustituidos: subs.length, omitidos: 0, sobrantes: 0, lista };
  }
  const vis = c => c === ' ' ? '␣' : c;
  function htmlExtra(res) {
    if (!res.desglose && !res.tramos) return '';
    const d = res.desglose, t = res.tramos || [];
    const subs = d && d.lista.length ? d.lista.slice(0, 8).map(x => `<span class="k1">${U.esc(vis(x.esperado))} → ${U.esc(vis(x.escrito))} en «${U.esc(x.palabra)}»</span>`).join(' ') : '';
    return `<details class="analisis"><summary>Desglose y regularidad · ${res.regularidad == null ? 'muestra insuficiente' : 'regularidad ' + res.regularidad + '/100'}</summary>
      ${d ? `<p>${d.palabras} palabras esperadas · ${d.escritos} caracteres escritos · ${d.sustituidos} sustituidos · ${d.omitidos} omitidos · ${d.sobrantes} sobrantes</p>${subs ? `<p>Sustituciones: ${subs}</p>` : ''}` : ''}
      <p class="mute peq-txt">Regularidad = 100 ÷ (1 + desviación ÷ media) de tu velocidad en tramos de 5 s (mínimo 6 tramos). 100 = ritmo perfectamente constante.</p>
      ${t.length ? `<div class="tabla"><table><thead><tr><th>Tramo</th><th>ppm</th><th>Fallos</th></tr></thead><tbody>${t.map((x, i) => `<tr><td>${i * 5}-${i * 5 + 5} s</td><td class="n">${U.num(x.ppm, 0)}</td><td class="n">${x.err}</td></tr>`).join('')}</tbody></table></div>` : ''}
    </details>`;
  }
  MECA.analisis = { regularidad, tramos, desglose, htmlExtra };
})();
