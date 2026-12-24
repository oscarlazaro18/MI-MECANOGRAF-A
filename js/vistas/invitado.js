/* Práctica de invitado (O01): en un clic desde la bienvenida, sin nombre, temas ni nivel.
   No crea perfil ni guarda historial: el resultado solo se muestra. Después se puede crear el perfil. */
(function () {
  const U = MECA.util, A = MECA.alm;
  MECA.vistas.invitado = {
    titulo: 'Prueba sin perfil',
    render(main) {
      const destino = A.perfiles().lista.length ? '#/bienvenida/nuevo' : '#/bienvenida';
      main.innerHTML = `<section class="band stage pegado"><div class="wrap">
        <div class="vista-hd"><div><h1>Prueba rápida</h1><p>Un minuto de palabras sencillas. No se guarda nada: si te gusta, crea tu perfil al terminar.</p></div>
          <a class="btn alt peq" href="${destino}">Crear mi perfil</a></div><div id="iEsc"></div></div></section>`;
      const empezar = () => {
        const esc = MECA.vistaUtil.escenario(U.$('#iEsc', main), {
          modo: 'tiempo', duracion: 60, generador: MECA.gen.flujo('palabras', A.AJUSTES_DEF), pausable: false, inactividad: 0, onReiniciar: empezar,
          onFin: res => {
            esc.zona.hidden = true;
            esc.res.innerHTML = MECA.motorUI.htmlResultado(res, { nota: 'Como invitado no se guarda este resultado.', botones: `<a class="btn" href="${destino}">Crear mi perfil y guardar mi progreso</a><button class="btn alt" data-a="otra">Otra vez</button>` });
            MECA.motorUI.dibujarSpark(esc.res.querySelector('.spark'), res.secs);
            esc.res.querySelector('[data-a=otra]').onclick = empezar; MECA.motorUI.enlazarResultado(esc.res, res);
            esc.res.querySelector('.btn').focus();
          }
        });
        esc.motor.foco();
      };
      empezar();
    }
  };
})();
