/* Perfiles y datos en localStorage (prefijo meca2.), migración desde la v1 (meca.*),
   exportar e importar a archivo. */
(function () {
  const U = MECA.util;
  const PRE = 'meca2.';
  const raw = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { U.aviso('No se ha podido guardar: el almacenamiento del navegador está lleno o bloqueado.'); return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  const CLAVES = ['ajustes', 'gustos', 'sesiones', 'teclas', 'semanas', 'fallos', 'objetivo', 'mistextos', 'progreso', 'avatar', 'juegos', 'retos', 'uso', 'metas', 'alta', 'lentitud', 'mascota', 'enCurso', 'ritmo', 'entreno', 'libros', 'biblioteca', 'cursosPropios', 'ultima', 'miniReto', 'pase', 'teclasDia', 'cuentaMedia'];
  const COLORES = ['#f0532d', '#2d6cf0', '#d6246e', '#d99a00', '#0aa5a0', '#8a5cf6'];
  const AJUSTES_DEF = {
    size: 28, caret: 'l', acc: '#f0532d', caps: false, punct: false, stop: false, blind: false,
    /* modo de fallo (js/motor.js): 'segundo' (de serie), 'parar' o 'seguir' */
    modoFallo: 'segundo',
    /* atajo para reiniciar ejercicios (js/motor.js, MECA.atajo): 'ctrl-enter', 'esc' o 'no' */
    atajoReinicio: 'ctrl-enter',
    /* unidad de velocidad (ppm o cpm) y modo concentración (js/motor.js) */
    unidad: 'ppm', concentracion: false,
    /* fase 2: repetición temporal de la última sesión y cursor de ritmo ('no', 'meta', 'media', 'anterior') */
    repeticion: true, ritmoCursor: 'no',
    /* M07 Mayús contraria, M09 desplazamiento ('lineas' o 'continuo') y próximas palabras, T03 voz */
    mayusOpuesta: false, desplaza: 'lineas', proximas: false, voz: false,
    sound: false, kb: true, fing: true, heat: false, tema: 'auto', minutosDia: 0,
    rapMode: 'palabras', rapLen: 't60', sabe: null, manos: 'auto', manosKb: false,
    /* objetivo diario: minutosDia > 0 = propio; 0 = automático (semanal ÷ 7); diaNo = sin objetivo diario */
    diaNo: false,
    /* aspecto del texto al escribir (js/aspecto.js); null = valores por defecto del modo claro/oscuro */
    vista: null,
    /* aviso «aprende primero la técnica» en Historias y Práctica: { ultimo: 'AAAA-MM-DD', no: bool } */
    avisoAprender: null,
    /* Octavio con vida (js/mascota.js) y consejos de Octavio en Inicio (js/guia.js) */
    mascotaVida: true, guia: true,
    /* barritas de energía, limpieza y alegría bajo el pulpo de Inicio: apagadas de serie (16/12/2026) */
    pulpoBarras: false,
    /* sonidos opcionales (js/sonido.js): volumen 0-100, grupos y estilo del clic */
    sVol: 40, sTeclas: true, sJuegos: true, sPulpo: true, sTipo: 'suave'
  };
  const MAX_SES = 3000;

  const A = MECA.alm = {
    AJUSTES_DEF, COLORES,
    perfiles() { return raw.get(PRE + 'perfiles', { version: 2, activo: null, lista: [] }); },
    guardarPerfiles(p) { raw.set(PRE + 'perfiles', p); },
    activoId() { return A.perfiles().activo; },
    activo() { const p = A.perfiles(); return p.lista.find(x => x.id === p.activo) || null; },
    clave(k, id) { return PRE + 'p.' + (id || A.activoId()) + '.' + k; },
    get(k, d, id) { return raw.get(A.clave(k, id), d); },
    set(k, v, id) { return raw.set(A.clave(k, id), v); },
    ajustes() {
      const g = A.get('ajustes', {}), S = Object.assign({}, AJUSTES_DEF, g);
      /* perfiles de antes del modo de fallo: quien marcó «parar en cada error» lo conserva; el resto pasa al nuevo de serie */
      if (!g.modoFallo) S.modoFallo = g.stop ? 'parar' : 'segundo';
      return S;
    },
    guardarAjustes(S) { A.set('ajustes', S); },

    crear(nombre, extra = {}) {
      const p = A.perfiles();
      const id = 'p' + U.uid();
      const color = extra.color || COLORES[p.lista.length % COLORES.length];
      p.lista.push({ id, nombre: nombre || 'Sin nombre', creado: Date.now(), color });
      p.activo = id;
      A.guardarPerfiles(p);
      A.set('ajustes', Object.assign({}, AJUSTES_DEF, { tema: window.MecaTema ? MecaTema.pref : 'auto' }, extra.ajustes || {}), id);
      A.set('gustos', extra.gustos || [], id);
      return id;
    },
    cambiar(id) { const p = A.perfiles(); if (p.lista.some(x => x.id === id)) { p.activo = id; A.guardarPerfiles(p); } },
    renombrar(id, nombre, color) { const p = A.perfiles(); const x = p.lista.find(x => x.id === id); if (x) { if (nombre) x.nombre = nombre; if (color) x.color = color; A.guardarPerfiles(p); } },
    borrar(id) {
      const p = A.perfiles();
      CLAVES.forEach(k => raw.del(A.clave(k, id)));
      p.lista = p.lista.filter(x => x.id !== id);
      if (p.activo === id) p.activo = p.lista[0]?.id || null;
      A.guardarPerfiles(p);
    },
    borrarHistorial() { ['sesiones', 'teclas', 'semanas', 'fallos', 'objetivo', 'progreso', 'avatar', 'juegos', 'retos', 'uso', 'metas', 'lentitud', 'mascota', 'enCurso', 'ritmo', 'entreno', 'libros', 'ultima', 'miniReto', 'pase', 'teclasDia'].forEach(k => raw.del(A.clave(k))); },

    /* Sesiones: se recortan a MAX_SES conservando las más recientes. */
    sesiones() { return A.get('sesiones', []); },
    guardarSesiones(s) { if (s.length > MAX_SES) s = s.slice(-MAX_SES); A.set('sesiones', s); },

    /* ---------- exportar / importar ---------- */
    datosPerfil(id) {
      const p = A.perfiles().lista.find(x => x.id === id);
      const d = {}; CLAVES.forEach(k => { const v = raw.get(A.clave(k, id), undefined); if (v !== undefined) d[k] = v; });
      return { info: p, datos: d };
    },
    exportar(todos) {
      const p = A.perfiles();
      const ids = todos ? p.lista.map(x => x.id) : [p.activo];
      const obj = { formato: 'mi-mecanografia', version: MECA.version, exportado: new Date().toISOString(), perfiles: ids.map(A.datosPerfil) };
      const nombre = todos ? 'todos' : (A.activo()?.nombre || 'perfil');
      const limpio = nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      const blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `octavio-${limpio}-${U.hoy()}.json`;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    /* Convierte cualquier formato aceptado a una lista de {info, datos} */
    leerImportacion(txt) {
      let o; try { o = JSON.parse(txt); } catch (e) { throw new Error('El archivo no es un JSON válido.'); }
      if (o && o.formato === 'mi-mecanografia' && Array.isArray(o.perfiles)) return o.perfiles.filter(p => p && p.datos);
      if (o && (o.hist || o.settings)) return [A.desdeV1(o.settings || {}, o.hist || [], o.keys || {}, o.custom || '')];
      throw new Error('El archivo no parece una copia de Octavio (o de Mi mecanografía).');
    },
    /* modo: 'nuevo' crea perfiles nuevos; 'reemplazar' sustituye los datos del perfil activo por el primero */
    importar(lista, modo) {
      if (!lista.length) throw new Error('El archivo no contiene perfiles.');
      if (modo === 'reemplazar') {
        const id = A.activoId(); const x = lista[0];
        CLAVES.forEach(k => raw.del(A.clave(k, id)));
        Object.entries(x.datos).forEach(([k, v]) => CLAVES.includes(k) && raw.set(A.clave(k, id), v));
        if (x.info?.nombre) A.renombrar(id, x.info.nombre);
        return 1;
      }
      let ultimo = null;
      lista.forEach(x => {
        const p = A.perfiles();
        let nombre = x.info?.nombre || 'Importado';
        if (p.lista.some(y => y.nombre === nombre)) nombre += ' (importado)';
        const id = A.crear(nombre, { color: x.info?.color });
        Object.entries(x.datos).forEach(([k, v]) => CLAVES.includes(k) && raw.set(A.clave(k, id), v));
        ultimo = id;
      });
      if (ultimo) A.cambiar(ultimo);
      return lista.length;
    },

    /* ---------- migración desde la v1 ---------- */
    desdeV1(settings, hist, keys, custom) {
      const ajustes = {};
      ['size', 'caret', 'acc', 'caps', 'punct', 'stop', 'blind', 'sound', 'kb', 'fing', 'heat'].forEach(k => { if (k in settings) ajustes[k] = settings[k]; });
      const modos = { palabras: 'palabras', frases: 'frases', acentos: 'acentos', numeros: 'numeros', codigo: 'codigo', propio: 'mistextos', debiles: 'fallos' };
      const sesiones = (hist || []).map(h => ({
        id: 'v1' + h.t, t: h.t, dia: U.dia(h.t), seccion: h.mode === 'debiles' ? 'fallos' : 'practica',
        modo: modos[h.mode] || h.mode, s: h.s || 0, ppm: h.wpm || 0, bruto: h.raw || h.wpm || 0, prec: h.acc ?? 100,
        err: h.err || 0, chars: Math.round((h.raw || h.wpm || 0) * 5 * (h.s || 0) / 60), longitud: 'corto'
      }));
      const teclas = {}; Object.entries(keys || {}).forEach(([c, v]) => { teclas[c] = [v.h || 0, v.m || 0]; });
      return { info: { nombre: settings.name || 'Yo' }, datos: { ajustes, sesiones, teclas, mistextos: custom || '', gustos: [] } };
    },
    migrarV1() {
      if (raw.get(PRE + 'perfiles', null)) return false;
      const settings = raw.get('meca.settings', null), hist = raw.get('meca.hist', null);
      if (!settings && !hist) return false;
      const x = A.desdeV1(settings || {}, hist || [], raw.get('meca.keys', {}), raw.get('meca.custom', ''));
      const id = A.crear(x.info.nombre);
      Object.entries(x.datos).forEach(([k, v]) => raw.set(A.clave(k, id), k === 'ajustes' ? Object.assign({}, AJUSTES_DEF, v) : v));
      A.set('migrado', true, id);
      return true;
    }
  };
})();
