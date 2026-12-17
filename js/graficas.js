/* Gráficas SVG sin librerías: líneas (varias series, un solo eje) y barras.
   Cada punto o barra lleva <title> para ver su valor al pasar el ratón. */
(function () {
  const U = MECA.util;
  const COL = { a: 'var(--acc)', b: 'var(--serie2)', c: 'var(--serie3)', d: 'var(--serie4)' };

  /* Paso «bonito» (1, 2, 2,5 o 5 × 10^n) para unas 4 divisiones */
  function paso(r) { const b = Math.pow(10, Math.floor(Math.log10(r / 4 || 1))); return [1, 2, 2.5, 5, 10].map(m => m * b).find(s => r / s <= 5) || b * 10; }
  function ejes(W, H, pad, ymin, ymax, yFmt) {
    const y = v => pad.t + (1 - (v - ymin) / (ymax - ymin || 1)) * (H - pad.t - pad.b);
    const st = paso(ymax - ymin); let g = '';
    for (let v = Math.ceil(ymin / st) * st; v <= ymax + 1e-9; v += st) {
      g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end" fill="var(--mute)" font-size="12">${yFmt(v)}</text>`;
    }
    return { y, g };
  }
  function vacio(svg, W, H, msg) {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--mute)" font-size="15">${U.esc(msg)}</text>`;
  }

  const G = MECA.graficas = {
    COL,
    leyenda: series => `<div class="gleyenda">${series.map(s => `<span><i style="background:${s.color}${s.dash ? ';background:repeating-linear-gradient(90deg,' + s.color + ' 0 4px,transparent 4px 7px)' : ''}"></i>${U.esc(s.nombre)}</span>`).join('')}</div>`,
    /* op: {series:[{nombre,color,puntos:[{x,y,t}],dash,sinPuntos}], ymin, ymax, yFmt, xFmt, alto, vacio, xRango:[min,max], xTicks:[{x,t}]} */
    lineas(svg, op) {
      const W = svg.clientWidth || 600, H = op.alto || 220, pad = { l: 50, r: 16, t: 14, b: 26 };
      const todos = op.series.flatMap(s => s.puntos).filter(p => p.y !== null && p.y !== undefined && !isNaN(p.y));
      if (todos.length < 2) return vacio(svg, W, H, op.vacio || 'Aún no hay datos suficientes');
      const yFmt = op.yFmt || (v => Math.round(v)), xFmt = op.xFmt || (v => v);
      let ymin = op.ymin ?? Math.min(...todos.map(p => p.y)), ymax = op.ymax ?? Math.max(...todos.map(p => p.y));
      if (op.ymin === undefined) ymin = Math.max(0, ymin - (ymax - ymin) * .1 - 1);
      if (op.ymax === undefined) ymax = ymax + (ymax - ymin) * .1 + 1;
      { const st = paso(ymax - ymin); if (op.ymin === undefined) ymin = Math.floor(ymin / st) * st; if (op.ymax === undefined) ymax = Math.ceil(ymax / st) * st; }
      const xmin = op.xRango ? op.xRango[0] : Math.min(...todos.map(p => p.x)), xmax = op.xRango ? op.xRango[1] : Math.max(...todos.map(p => p.x));
      const x = v => pad.l + (xmax === xmin ? .5 : (v - xmin) / (xmax - xmin)) * (W - pad.l - pad.r);
      const { y, g } = ejes(W, H, pad, ymin, ymax, yFmt);
      const nx = xmax === xmin ? 1 : Math.min(6, Math.max(2, Math.floor((W - pad.l) / 90)));
      let xl = '';
      /* op.xTicks: [{x, t}] etiquetas fijas del eje horizontal (p. ej. lun…dom) */
      if (op.xTicks) xl = op.xTicks.map((k, i, l) => `<text x="${x(k.x)}" y="${H - 6}" text-anchor="${i === 0 && k.x === xmin ? 'start' : i === l.length - 1 && k.x === xmax ? 'end' : 'middle'}" fill="var(--mute)" font-size="12">${U.esc(k.t)}</text>`).join('');
      else for (let i = 0; i < nx; i++) { const v = nx === 1 ? xmin : xmin + (xmax - xmin) * i / (nx - 1); xl += `<text x="${x(v)}" y="${H - 6}" text-anchor="${nx === 1 ? 'middle' : i === 0 ? 'start' : i === nx - 1 ? 'end' : 'middle'}" fill="var(--mute)" font-size="12">${U.esc(xFmt(v))}</text>`; }
      let marks = '';
      op.series.forEach(s => {
        const ps = s.puntos.filter(p => p.y !== null && p.y !== undefined && !isNaN(p.y));
        if (!ps.length) return;
        const pts = ps.map(p => `${x(p.x).toFixed(1)},${y(U.clamp(p.y, ymin, ymax)).toFixed(1)}`).join(' ');
        marks += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ' stroke-dasharray="5 5"' : ''}/>`;
        if (!s.sinPuntos) marks += ps.map(p => `<circle cx="${x(p.x).toFixed(1)}" cy="${y(U.clamp(p.y, ymin, ymax)).toFixed(1)}" r="3.5" fill="${s.color}" stroke="var(--card)" stroke-width="2"/>`).join('');
        marks += ps.filter(p => p.t).map(p => `<circle class="hit" cx="${x(p.x).toFixed(1)}" cy="${y(U.clamp(p.y, ymin, ymax)).toFixed(1)}" r="10" fill="transparent"><title>${U.esc(p.t)}</title></circle>`).join('');
      });
      (op.marcas || []).forEach(m => { marks += `<line x1="${x(m.x)}" x2="${x(m.x)}" y1="${pad.t}" y2="${H - pad.b}" stroke="var(--mute)" stroke-dasharray="2 4"/><text x="${x(m.x) + 4}" y="${pad.t + 12}" fill="var(--mute)" font-size="12">${U.esc(m.t)}</text>`; });
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = g + xl + marks;
    },
    /* op: {datos:[{etiqueta, valor, color, t}], ymax, yFmt, alto} */
    barras(svg, op) {
      const W = svg.clientWidth || 600, H = op.alto || 200, pad = { l: op.padL || 40, r: 10, t: 14, b: 28 };
      const d = op.datos;
      if (!d.length || d.every(v => !v.valor)) return vacio(svg, W, H, op.vacio || 'Aún no hay datos suficientes');
      const yFmt = op.yFmt || (v => Math.round(v));
      const mx = Math.max(...d.map(v => v.valor)) * 1.1 || 5; const ymax = op.ymax || Math.ceil(mx / paso(mx)) * paso(mx);
      const { y, g } = ejes(W, H, pad, 0, ymax, yFmt);
      const bw = (W - pad.l - pad.r) / d.length, gap = Math.min(10, bw * .25);
      const cada = Math.ceil(d.length / Math.max(1, Math.floor((W - pad.l) / 46)));
      const marks = d.map((v, i) => {
        const x0 = pad.l + i * bw + gap / 2, w = Math.max(2, bw - gap), y0 = y(Math.min(v.valor, ymax)), h = H - pad.b - y0;
        const r = Math.min(4, w / 2, h);
        const path = h > 0 ? `<path d="M${x0},${H - pad.b} V${y0 + r} q0,-${r} ${r},-${r} H${x0 + w - r} q${r},0 ${r},${r} V${H - pad.b} Z" fill="${v.color || COL.a}"><title>${U.esc(v.t || v.etiqueta + ': ' + yFmt(v.valor))}</title></path>` : '';
        const lab = i % cada === 0 ? `<text x="${x0 + w / 2}" y="${H - 8}" text-anchor="middle" fill="var(--mute)" font-size="12">${U.esc(v.etiqueta)}</text>` : '';
        return path + lab;
      }).join('');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = g + marks;
    }
  };
})();
