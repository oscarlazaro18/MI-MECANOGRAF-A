/* Calentamiento (19/12/2026): pestaña de Práctica para entrar en calor. Texto largo sin cronómetro,
   sin ppm ni precisión; respeta el modo de fallo del perfil (de serie, 2.º error seguido bloquea). NO llama a MECA.estad.registrar: no guarda nada en
   estadísticas, rachas, retos, pase ni XP (todo eso sale de las sesiones guardadas).
   Para quitarlo: borra este archivo, su línea en js/datos.js y la pestaña/QUE en js/vistas/practica.js. */
(function () {
  const U = MECA.util, A = MECA.alm, D = MECA.datos, VU = () => MECA.vistaUtil;
  const OBJETIVO = 220; /* palabras aproximadas */
  const ANIMOS = ['¡Esos dedos ya están en marcha!', '¡Calentados! Ahora la cosa va a fluir.', '¡Listo! Con las manos sueltas todo sale mejor.', '¡Buen calentamiento! Cuando quieras, a por el examen.'];

  /* Une varios textos de tus temas hasta llegar a unas 220 palabras */
  function textoLargo(repetir) {
    const g = A.get('gustos', []).filter(id => D.textos[id]);
    const todos = MECA.gen.textos(g.length ? g : null);
    const mez = U.barajar(todos.slice()), partes = []; let n = 0;
    for (const t of mez) { if (n >= OBJETIVO) break; partes.push(U.limpiarTexto(t.texto)); n += partes[partes.length - 1].split(' ').length; }
    return partes.join(' ');
  }

  MECA.vistas.calentamiento = {
    render(main, params, cabecera, enlazar) {
      main.innerHTML = `<section class="band stage pegado"><div class="wrap">${cabecera('calentamiento')}<div class="calent" id="cEsc"></div></div></section>`;
      enlazar(main);
      const cont = U.$('#cEsc', main);
      let esc;
      const empezar = () => {
        esc = VU().escenario(cont, {
          modo: 'texto', texto: textoLargo(), pausable: false, inactividad: 0, retroceso: true, /* fallo: sin opción propia → mismo modo que la práctica (ajuste modoFallo; 2.º error seguido bloquea) */
          etiqueta: 'Calentamiento: escribe aquí', onReiniciar: empezar,
          onFin: () => {
            MECA.sonido && MECA.sonido.fin && MECA.sonido.fin();
            esc.zona.hidden = true;
            esc.res.innerHTML = `<div class="res calent-fin"><div class="saludo">${MECA.miPulpo({ animo: 'animo', clase: 'bota' })}<div><h2>${U.esc(U.pick(ANIMOS))}</h2>
              <p class="mute">Esto no se ha guardado en tus estadísticas: era solo para entrar en calor.</p>
              <div class="acts"><a class="btn" href="#/practica/examen">Pasar al Examen</a><a class="btn alt" href="#/practica">Ir a Textos</a><button class="btn alt" data-a="otra">Seguir calentando</button></div></div></div></div>`;
            esc.res.querySelector('[data-a=otra]').onclick = empezar;
            esc.res.querySelector('.btn').focus();
          }
        });
        const v = cont.querySelector('.veil span'); if (v) v.textContent = 'Sin prisa: empieza con la primera letra. Aquí no se mide nada.';
        esc.motor.foco();
      };
      empezar();
    }
  };
})();
