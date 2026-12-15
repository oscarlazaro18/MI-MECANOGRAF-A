/* Mi mecanografía · apartado social · cola de envíos pendientes
   «Primero en local, luego a la nube»: lo que no se puede subir en el momento (sin red,
   nube pausada…) se guarda en meca2.p.<perfil>.social.cola y se envía solo al volver
   la conexión o al abrir la web. Máximo 200 envíos; si hay más, se descartan los más viejos.
   Cada envío es { id, tipo, args, t }:
     tipo 'rpc'     → llamada a una función del servidor (p. ej. enviar_resultado)
     tipo 'funcion' → llamada a una Edge Function (p. ej. validar-intento) */
(function () {
  const S = MECA.social, U = MECA.util;
  /* MECA.alm (js/almacen.js) se carga después de lo social: se lee al usarlo */
  const A = { get: (...a) => MECA.alm.get(...a), set: (...a) => MECA.alm.set(...a), activo: () => MECA.alm.activo() };
  const MAX = 200, CLAVE = 'social.cola';
  let procesando = false;

  const Q = S.cola = {
    lista: id => A.get(CLAVE, [], id),
    guardar: (l, id) => A.set(CLAVE, l.slice(-MAX), id),
    pendientes: () => Q.lista().length,
    /* Intenta enviar ya; si no se puede, lo deja en la cola. Devuelve la respuesta o null si queda pendiente. */
    async enviar(tipo, nombre, args, extra = {}) {
      const item = Object.assign({ id: U.uid(), tipo, nombre, args, t: Date.now() }, extra);
      try {
        return await ejecutar(item);
      } catch (e) {
        if (e.sinNube || e.codigo === 'sin_sesion') { Q.guardar(Q.lista().concat(item)); return null; }
        throw e;
      }
    },
    /* Envía lo pendiente, en orden. Lo que el servidor rechaza (datos no válidos, reto caducado…)
       se descarta para no atascar la cola; lo que falla por la red se queda. */
    async procesar() {
      if (procesando || !S.disponible() || !A.activo()) return 0;
      const l = Q.lista(); if (!l.length) return 0;
      procesando = true; let hechos = 0;
      try {
        const quedan = [];
        for (let i = 0; i < l.length; i++) {
          const it = l[i];
          try { const r = await ejecutar(it); hechos++; if (it.despues && Q.alTerminar[it.despues]) Q.alTerminar[it.despues](it, r); }
          catch (e) {
            if (e.sinNube) { quedan.push(...l.slice(i)); break; }
            if (e.codigo === 'sin_sesion' || e.codigo === 'sin_consentimiento') { quedan.push(it); continue; }
            console.warn('Envío descartado de la cola:', it.nombre, e.codigo);
          }
        }
        Q.guardar(quedan);
      } finally { procesando = false; }
      return hechos;
    },
    /* Acciones que se ejecutan cuando un envío retrasado por fin sube (las registran retos.js, etc.) */
    alTerminar: {}
  };

  async function ejecutar(it) {
    await S.asegurarSesion();
    return it.tipo === 'funcion' ? S.funcion(it.nombre, it.args) : S.rpc(it.nombre, it.args);
  }

  window.addEventListener('online', () => setTimeout(() => Q.procesar(), 1500));
})();
