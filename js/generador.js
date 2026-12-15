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
        /* K08: porcentajes de mayúsculas y signos (0 = ninguno); sin porcentaje, 20 % si la casilla antigua está marcada */
        const pc = S.capsPct != null ? S.capsPct : S.caps ? 20 : 0, ps = S.punctPct != null ? S.punctPct : S.punct ? 20 : 0;
        if (pc && Math.random() < pc / 100) w = U.cap(w);
        if (ps && Math.random() < ps / 100) { const r = Math.random(); if (r < .4) w += ','; else if (r < .6) w += '.'; else if (r < .7) w = '¿' + w + '?'; else if (r < .8) w = '¡' + w + '!'; else if (r < .9) w += ';'; else w += ':'; }
        return w;
      };
      if (modo === 'frases') seq = U.barajar(P.frases || []).join(' ').split(' ');
      /* K10: código por lenguaje (js, html, py); sin lenguaje, la lista mezclada de siempre */
      if (modo === 'codigo') seq = U.barajar(P['codigo_' + S.lenguaje] || P.codigo || []).join(' ').split(/\s+/);
      if (modo === 'lista') seq = extra.lista;
      let pool = W;
      if (modo === 'pool') pool = extra.pool;
      const rep = Math.max(1, Math.min(5, +S.repPalabra || 1)), REP = ['palabras', 'acentos', 'pool', 'inventadas'].includes(modo) && rep > 1;
      let ultima = null, quedan = 0;
      const base = () => {
        /* K11: solo cifras, en grupos de longitud fija */
        if (modo === 'cifras') { const n = Math.max(1, +S.cifrasLong || 4); let x = ''; for (let k = 0; k < n; k++) x += Math.floor(Math.random() * 10); return x; }
        if (modo === 'inventadas') return decorar(Gen.pseudo(extra.letras));
        if (seq) { if (i && i % seq.length === 0 && modo !== 'lista') seq = U.barajar(seq); return seq[i++ % seq.length]; }
        if (modo === 'acentos') return decorar(Math.random() < .7 ? U.pick(WA) : U.pick(W));
        if (modo === 'numeros') return Math.random() < .5 ? Gen.numero() : U.pick(W);
        return decorar(U.pick(pool));
      };
      /* K08: cada palabra se repite «repPalabra» veces seguidas */
      return () => { if (REP && quedan > 0) { quedan--; return ultima; } ultima = base(); quedan = REP ? rep - 1 : 0; return ultima; };
    },
    /* K07: pseudopalabra pronunciable (sílabas consonante + vocal con combinaciones frecuentes del español).
       Con «letras» solo usa esas letras; si no hay vocal o consonante disponible, devuelve una palabra real. */
    pseudo(letras) {
      const L = (letras || 'abcdefghijlmnopqrstuvz').toLowerCase();
      const V = [...'aeiou'].filter(v => L.includes(v)), C = [...'bcdfglmnprstvñz'].filter(c => L.includes(c));
      const GR = ['br', 'pl', 'tr', 'cr', 'gr', 'bl', 'pr', 'dr'].filter(g => [...g].every(c => L.includes(c)));
      const FIN = ['n', 's', 'r', 'l'].filter(c => L.includes(c));
      if (!V.length || !C.length) { const w = Gen.palabrasCon(L, 2); return w.length ? U.pick(w) : U.pick(D.palabras.comunes || ['casa']); }
      for (let k = 0; k < 20; k++) {
        const n = 2 + Math.floor(Math.random() * 2); let w = '';
        for (let i = 0; i < n; i++) w += (GR.length && Math.random() < .15 ? U.pick(GR) : U.pick(C)) + U.pick(V);
        if (FIN.length && Math.random() < .3) w += U.pick(FIN);
        if (!Gen.diccionario().includes(w)) return w;
      }
      return 'tapelo';
    },
    /* O02: alfabeto A–Z (26) o con Ñ entre la N y la O (27) */
    alfabeto: es => es ? 'abcdefghijklmnñopqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz',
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
