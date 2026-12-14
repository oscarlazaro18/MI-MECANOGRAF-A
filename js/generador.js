/* Generadores de ejercicios a partir del banco de contenido (data/). */
(function () {
  const U = MECA.util, D = MECA.datos;
  let DICC = null;

  const Gen = MECA.gen = {
    /* Todas las palabras del banco (listas + textos), en minúsculas y sin signos */
    diccionario() {
      if (DICC) return DICC;
      const set = new Set();
      const P = D.palabras;
      (P.comunes || []).concat(P.tildes || []).forEach(w => set.add(w.toLowerCase()));
      Object.values(D.textos).flat().forEach(t => U.limpiarTexto(t.texto).split(' ').forEach(w => {
        w = w.toLowerCase().replace(/^[¿¡"'(«]+|[.,;:!?")'»]+$/g, '');
        if (/^[a-zñáéíóúü]{2,}$/.test(w)) set.add(w);
      }));
      DICC = [...set];
      return DICC;
    },
    /* Palabras formadas solo con las letras permitidas (cadena de caracteres) */
    palabrasCon(letras, min = 2) {
      const ok = new Set([...letras.toLowerCase()]);
      return Gen.diccionario().filter(w => w.length >= min && [...w].every(c => ok.has(c)));
    },
    palabrasQueContienen(trozos) {
      const t = trozos.map(x => x.toLowerCase());
      return Gen.diccionario().filter(w => t.some(x => w.includes(x)));
    },
    /* Grupos de letras al azar (para lecciones con pocas teclas): "fjf jjf fjj" */
    grupos(letras, n, largo = [2, 4]) {
      const out = [];
      for (let i = 0; i < n; i++) { const l = largo[0] + Math.floor(Math.random() * (largo[1] - largo[0] + 1)); let w = ''; for (let j = 0; j < l; j++) w += U.pick([...letras]); out.push(w); }
      return out;
    },
    numero() {
      const W = D.palabras.comunes || ['casa'];
      const r = Math.random(), n = Math.floor(Math.random() * 10000);
      return r < .35 ? String(n) : r < .45 ? (n % 100) + '%' : r < .55 ? '(' + (n % 50) + ')' : r < .62 ? (n % 20) + ',' + (n % 100) : r < .7 ? (n % 9 + 1) + '/' + (n % 7 + 2) : r < .76 ? (n % 90 + 10) + '€' : r < .82 ? '#' + (n % 40) : r < .88 ? (n % 9) + '+' + (n % 7) + '=' + ((n % 9) + (n % 7)) : r < .94 ? (n % 28 + 1) + '/' + (n % 12 + 1) + '/' + (2000 + n % 27) : '@' + W[n % W.length];
    },
    /* Flujo infinito de palabras para los ejercicios rápidos */
    flujo(modo, S, extra = {}) {
      const P = D.palabras; let i = 0, seq = null;
      const W = P.comunes || [], WA = P.tildes || [];
      const decorar = w => {
        if (S.caps && Math.random() < .2) w = U.cap(w);
        if (S.punct) { const r = Math.random(); if (r < .08) w += ','; else if (r < .12) w += '.'; else if (r < .14) w = '¿' + w + '?'; else if (r < .16) w = '¡' + w + '!'; else if (r < .18) w += ';'; else if (r < .2) w += ':'; }
        return w;
      };
      if (modo === 'frases') seq = U.barajar(P.frases || []).join(' ').split(' ');
      if (modo === 'codigo') seq = U.barajar(P.codigo || []).join(' ').split(/\s+/);
      if (modo === 'lista') seq = extra.lista;
      let pool = W;
      if (modo === 'pool') pool = extra.pool;
      return () => {
        if (seq) { if (i && i % seq.length === 0 && modo !== 'lista') seq = U.barajar(seq); return seq[i++ % seq.length]; }
        if (modo === 'acentos') return decorar(Math.random() < .7 ? U.pick(WA) : U.pick(W));
        if (modo === 'numeros') return Math.random() < .5 ? Gen.numero() : U.pick(W);
        return decorar(U.pick(pool));
      };
    },
    /* Textos del banco para unos temas; longitud: '' | 'corto' | 'medio' | 'largo' */
    textos(temas, longitud) {
      const ids = temas && temas.length ? temas : Object.keys(D.textos);
      return ids.flatMap(id => D.textos[id] || []).filter(t => !longitud || t.longitud === longitud);
    },
    /* Elige un texto evitando los usados recientemente */
    elegirTexto(temas, longitud, evitar = []) {
      let l = Gen.textos(temas, longitud);
      if (!l.length) l = Gen.textos(null, longitud);
      if (!l.length) l = Gen.textos(null);
      const frescos = l.filter(t => !evitar.includes(t.id));
      return U.pick(frescos.length ? frescos : l);
    },
    /* Frases sueltas de los textos de unos temas (para Avanzado) */
    frases(temas, min = 30, max = 160) {
      return Gen.textos(temas).flatMap(t => (U.limpiarTexto(t.texto).match(/[^.!?]+[.!?]+/g) || []).map(f => f.trim()))
        .filter(f => f.length >= min && f.length <= max);
    },
    temasDeGustos() {
      const g = MECA.alm.get('gustos', []).filter(id => D.textos[id]);
      return g.length ? g : Object.keys(D.textos);
    },
    nombreTema(id) { const t = D.temas.find(x => x.id === id); return t ? t.nombre : id; }
  };
})();
