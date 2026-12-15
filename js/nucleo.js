/* Mi mecanografía · núcleo: objeto global MECA, registro de contenido y utilidades.
   Todo el código usa scripts clásicos para que la web funcione igual abriendo
   index.html con doble clic (file://) que desde un alojamiento estático. */
window.MECA = {
  version: 2,
  datos: { temas: [], textos: {}, palabras: {}, lecciones: {}, cursos: {}, historias: {}, config: {}, libros: {}, citas: [], textosEn: [] },
  vistas: {},
  util: {}
};

/* Los archivos de data/ solo llaman a esta función.
   tipo: 'temas' | 'textos' | 'palabras' | 'leccion' | 'curso' | 'historia' | 'config' */
MECA.registrar = function (tipo, id, valor) {
  const D = MECA.datos;
  switch (tipo) {
    case 'temas': D.temas.push(...valor); break;
    case 'textos': (D.textos[id] = D.textos[id] || []).push(...valor.map(t => Object.assign({ tema: id }, t))); break;
    case 'palabras': D.palabras[id] = valor; break;
    case 'leccion': D.lecciones[id] = Object.assign({ id }, valor); break;
    case 'curso': D.cursos[id] = Object.assign({ id }, valor); break;
    case 'historia': D.historias[id] = Object.assign({ id }, valor); break;
    case 'config': Object.assign(D.config, valor); break;
    /* fase 3: libros por capítulos (K09), citas con autor y procedencia (M12), textos en inglés (R02) */
    case 'libro': D.libros[id] = Object.assign({ id }, valor); break;
    case 'citas': D.citas.push(...valor); break;
    case 'textos-en': D.textosEn.push(...valor); break;
    default: console.warn('Tipo de contenido desconocido:', tipo);
  }
};

(function (U) {
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
  U.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.pick = a => a[Math.floor(Math.random() * a.length)];
  U.barajar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.cap = w => w.charAt(0).toUpperCase() + w.slice(1);
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  U.pad = n => String(n).padStart(2, '0');
  /* Día en formato AAAA-MM-DD (hora local) */
  U.dia = d => { d = d instanceof Date ? d : new Date(d ?? Date.now()); return `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}-${U.pad(d.getDate())}`; };
  U.hoy = () => U.dia(new Date());
  U.deDia = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  U.sumarDias = (s, n) => { const d = U.deDia(s); d.setDate(d.getDate() + n); return U.dia(d); };
  U.diasEntre = (a, b) => Math.round((U.deDia(b) - U.deDia(a)) / 864e5);
  /* Lunes de la semana del día dado (AAAA-MM-DD) */
  U.lunes = s => { const d = U.deDia(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return U.dia(d); };
  U.fechaCorta = s => { const d = typeof s === 'string' ? U.deDia(s) : new Date(s); return `${d.getDate()}/${d.getMonth() + 1}`; };
  U.fechaLarga = s => { const d = typeof s === 'string' ? U.deDia(s) : new Date(s); return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); };
  U.hora = t => { const d = new Date(t); return `${U.pad(d.getHours())}:${U.pad(d.getMinutes())}`; };
  U.minutos = s => s < 60 ? Math.round(s) + ' s' : s >= 3600 ? (s / 3600).toFixed(1).replace('.', ',') + ' h' : Math.round(s / 60) + ' min';
  U.num = (v, dec = 0) => Number(v).toFixed(dec).replace('.', ',');
  U.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  /* Normaliza un texto para el motor: comillas tipográficas y espacios raros a su forma de teclado */
  U.limpiarTexto = t => String(t).replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/\s+/g, ' ').trim();
  /* Botón con doble pulsación para confirmar acciones destructivas */
  U.confirmarDoble = (btn, accion, texto = '¿Seguro? Pulsa otra vez') => {
    const orig = btn.textContent; let armado = false, t;
    btn.addEventListener('click', () => {
      if (!armado) { armado = true; btn.textContent = texto; t = setTimeout(() => { armado = false; btn.textContent = orig; }, 4000); return; }
      clearTimeout(t); armado = false; btn.textContent = orig; accion();
    });
  };
  U.aviso = (msg) => {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    /* si ya hay un aviso a la vista, este espera su turno (cola corta) en vez de taparlo */
    if (el.classList.contains('on')) { const c = U.aviso.cola = U.aviso.cola || []; if (c.length < 4 && !c.includes(msg) && el.textContent !== msg) c.push(msg); return; }
    el.textContent = msg; el.classList.add('on'); clearTimeout(U.aviso.t);
    U.aviso.t = setTimeout(() => { el.classList.remove('on'); const sig = (U.aviso.cola || []).shift(); if (sig) setTimeout(() => U.aviso(sig), 300); }, 3200);
  };
})(MECA.util);
