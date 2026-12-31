/* «Entrenador personal» (antes «Entrenar hoy», fase 1): recomienda la tecla prioritaria (js/ritmo.js), explica por qué y propone
   una sesión de 15 min: 2 de calentamiento, 4 de letras débiles, 3 de combinaciones, 4 de texto
   natural y 2 de evaluación con un texto distinto. Se puede acortar, saltar bloques o cambiar la tecla.
   Los bloques de práctica se guardan como sección «entreno» (no cuentan para medias ni marcas);
   la evaluación se guarda como práctica normal. */
(function () {
  const U = MECA.util, A = MECA.alm, VU = () => MECA.vistaUtil, Rt = () => MECA.ritmo;
  let elegida = null;

  function plan(letra, corto) {
    const G = MECA.gen, S = A.ajustes(), temas = G.temasDeGustos(), cfg = Rt().cfg();
    const abiertas = Rt().abiertas(cfg);
    /* evaluación: dos textos del catálogo que no se usan en el bloque de texto natural */
    const t1 = G.elegirTexto(temas, ''), t2 = G.elegirTexto(temas, '', [t1.id]);
    const evalTxt = U.limpiarTexto(t1.texto) + ' ' + U.limpiarTexto(t2.texto);
    const fuera = new Set([t1.id, t2.id]);
    let frases = G.textos(temas).filter(t => !fuera.has(t.id)).flatMap(t => U.limpiarTexto(t.texto).match(/[^.!?]+[.!?]+/g) || []).map(f => f.trim());
    const conLetra = frases.filter(f => f.toLowerCase().includes(letra));
    frases = U.barajar(conLetra.length >= 6 ? conLetra : frases).slice(0, 80);
    const calent = G.palabrasCon(abiertas + letra, 2);
    const f = k => corto ? k / 2 : k;
    const gen = g => ({ generador: g, muestra: () => Array.from({ length: 80 }, g).join(' ') });
    return [
      Object.assign({ id: 'calentamiento', nombre: 'Calentamiento', min: f(2) }, gen(calent.length >= 20 ? G.flujo('pool', S, { pool: calent }) : G.flujo('palabras', S))),
      Object.assign({ id: 'letras', nombre: 'Letras débiles: ' + Rt().nombreTecla(letra), min: f(4) }, gen(Rt().serie(letra, { intensivo: cfg.intensivo, letras: abiertas }))),
      Object.assign({ id: 'combinaciones', nombre: 'Combinaciones con ' + Rt().nombreTecla(letra), min: f(3) }, gen(Rt().combinaciones(letra))),
      Object.assign({ id: 'natural', nombre: 'Texto natural', min: f(4) }, gen(G.flujo('lista', S, { lista: frases.join(' ').split(' ') }))),
      { id: 'evaluacion', nombre: 'Evaluación con un texto nuevo', min: f(2), texto: evalTxt, muestra: () => evalTxt }
    ];
  }
  MECA.entreno = { plan };

  function panelTeclas(cfg, R, rf) {
    const L = Rt().letras(cfg), abiertas = Rt().abiertas(cfg);
    return `<div class="en-teclas">${[...L].map(c => {
      const i = Rt().info(c, R, rf), ab = abiertas.includes(c);
      const t = `${Rt().ESTADOS[i.estado]}${i.n ? ` · mediana ${Math.round(i.med)} ms · ${i.n} muestras · ${U.num(i.prec, 0)} % de acierto` : ''}${ab ? '' : ' · aún cerrada'}`;
      return `<span class="${i.estado}${ab ? '' : ' cerrada'}" title="${t}">${c}<small>${i.estado === 'dominada' ? '✓ dominada' : i.estado === 'aprende' ? '… aprende' : '? sin datos'}</small></span>`;
    }).join('')}</div>
    <p class="mute peq-txt">✓ dominada: dos bloques seguidos con ≥95 % y mediana por debajo de ${Math.round(rf)} ms · … en aprendizaje · ? datos insuficientes (menos de ${Rt().MIN} pulsaciones; no es un fallo).</p>`;
  }

  MECA.vistas.entrenar = {
    titulo: 'Entrenador personal',
    render(main) {
      const cfg = Rt().cfg(), rf = Rt().ref(Rt().metaPpm(cfg)), R = A.get('ritmo', {});
      const pr = Rt().prioridad(R, rf);
      const letra = elegida || pr.c;
      const opciones = [...new Set([pr.c, ...(pr.alternativas || []), ...Rt().abiertas(cfg)].filter(Boolean))];
      main.innerHTML = `<section class="band stage pegado"><div class="wrap">
        <div class="vista-hd"><div><h1>Entrenador personal</h1><p>Busco la tecla que más te frena y preparo una sesión corta para ella.</p></div></div>
        <div id="eConf">${!letra ? `<div class="alerta"><p id="eMotivo">${U.esc(pr.motivo)}</p></div>
          <div class="acts"><button class="btn" id="eCalibrar">Calibración de 1 minuto</button><a class="btn alt" href="#/iniciacion">Siguiente lección de Aprender</a></div>` : `
          <p class="en-rec" id="eTecla">Hoy toca la <b>${U.esc(Rt().nombreTecla(letra))}</b></p>
          <p id="eMotivo">${U.esc(elegida && elegida !== pr.c ? 'La has elegido tú.' + (pr.c ? ' Mi propuesta era ' + Rt().nombreTecla(pr.c) + ': ' + pr.motivo : '') : pr.motivo)}</p>
          <div class="controles"><label for="eCambiar" class="lbl">Cambiar de tecla:</label><select id="eCambiar">${opciones.map(c => `<option value="${U.esc(c)}"${c === letra ? ' selected' : ''}>${U.esc(c)}${c === pr.c ? ' (recomendada)' : ''}</option>`).join('')}</select>
          <label class="sw"><input type="checkbox" id="eCorto"> Versión corta (unos 7 min)</label></div>
          <ul class="en-plan" id="ePlan"></ul>
          <div class="acts"><button class="btn" id="eGo">Empezar</button><button class="btn alt" id="eCalibrar">Calibrar 1 minuto</button></div>`}
        </div>
        <div id="eRun" hidden><h3 id="eBloque"></h3><div class="acts" style="margin:0 0 8px"><button class="btn alt peq" id="eSaltar">Saltar este bloque</button></div><div id="eEsc"></div></div>
      </div></section>
      <section class="band" id="eTeclas"><div class="wrap"><h2>Tus teclas</h2>${panelTeclas(cfg, R, rf)}
        <div class="form" style="max-width:640px">
          <div class="f"><label for="eIt">Orden de las letras</label><select id="eIt">${Object.entries(Rt().NOMBRES).map(([k, n]) => `<option value="${k}"${cfg.itinerario === k ? ' selected' : ''}>${n}: ${Rt().ITINERARIOS[k]}</option>`).join('')}</select></div>
          <div class="f"><label for="eCrit">Cuándo se abre una letra nueva</label><select id="eCrit"><option value="flexible">Flexible: cuando dominas la última abierta</option><option value="acumulativo"${cfg.criterio === 'acumulativo' ? ' selected' : ''}>Acumulativo: cuando dominas todas las abiertas</option></select></div>
          <div class="f"><label for="eMeta">Velocidad objetivo</label><select id="eMeta">${[...new Set([20, 25, 30, 35, 40, 50, 60, Rt().metaPpm(cfg)])].sort((x, y) => x - y).map(v => `<option value="${v}"${Rt().metaPpm(cfg) === v ? ' selected' : ''}>${v} palabras/min (${Math.round(Rt().ref(v))} ms por tecla)</option>`).join('')}</select></div>
          <label class="sw"><input type="checkbox" id="eInt"${cfg.intensivo ? ' checked' : ''}> Modo intensivo: todas las palabras llevan la letra</label>
          <p class="mute peq-txt">Letras abiertas: <b>${U.esc(Rt().abiertas(cfg))}</b>. <button class="btn alt peq" id="eAbrir">Abrir la siguiente letra</button> (no la marca como dominada).</p>
        </div></div></section>`;
      const $ = s => U.$(s, main);
      const repintar = () => MECA.vistas.entrenar.render(main);
      $('#eIt').onchange = e => { Rt().guardarCfg({ itinerario: e.target.value }); repintar(); };
      $('#eCrit').onchange = e => { Rt().guardarCfg({ criterio: e.target.value }); };
      $('#eMeta').onchange = e => { Rt().guardarCfg({ meta: +e.target.value }); repintar(); };
      $('#eInt').onchange = e => { Rt().guardarCfg({ intensivo: e.target.checked }); };
      $('#eAbrir').onclick = () => { Rt().abrirMano(); repintar(); };
      let esc = null;
      const correr = (bloques, i, alFinal) => {
        if (i >= bloques.length) { alFinal(); return; }
        const b = bloques[i];
        $('#eConf').hidden = true; $('#eRun').hidden = false; $('#eTeclas').hidden = true;
        $('#eBloque').textContent = `Bloque ${i + 1} de ${bloques.length} · ${b.nombre} (${U.num(b.min, b.min % 1 ? 1 : 0)} min)`;
        const ctaMeta = b.id === 'evaluacion' ? { seccion: 'practica', modo: 'evaluacion' } : { seccion: 'entreno', modo: b.id };
        const ac = $('#eSaltar').parentNode; ac.querySelectorAll('.cuenta-sw').forEach(x => x.remove()); ac.appendChild(MECA.cuenta.interruptor(ctaMeta));
        $('#eSaltar').onclick = () => { if (MECA.motorActivo) MECA.motorActivo.destruir(); correr(bloques, i + 1, alFinal); };
        esc = VU().escenario($('#eEsc'), {
          modo: 'tiempo', duracion: Math.round(b.min * 60), texto: b.texto || null, generador: b.generador || null, pausable: false, inactividad: 0,
          onReiniciar: () => correr(bloques, i, alFinal),
          onFin: res => {
            const ev = b.id === 'evaluacion';
            MECA.estad.registrar(ev ? { seccion: 'practica', modo: 'evaluacion', titulo: 'Entrenar: evaluación' } : { seccion: 'entreno', modo: b.id, titulo: 'Entrenar: ' + b.nombre }, res);
            VU().mostrarResultado(esc, res, { botones: i + 1 < bloques.length ? '<button class="btn" data-a="sig">Siguiente bloque</button>' : '<button class="btn" data-a="sig">Terminar</button>' });
            esc.res.querySelector('[data-a=sig]').onclick = () => correr(bloques, i + 1, alFinal);
          }
        });
        esc.motor.foco();
      };
      $('#eCalibrar').onclick = () => correr([{ id: 'calibracion', nombre: 'Calibración: palabras variadas', min: 1, generador: MECA.gen.flujo('palabras', A.ajustes()) }], 0, repintar);
      if (!letra) return;
      const pintarPlan = () => {
        const p = plan(letra, $('#eCorto').checked);
        $('#ePlan').innerHTML = p.map(b => `<li><label><input type="checkbox" checked data-bloque="${b.id}" data-min="${b.min}"> ${U.esc(b.nombre)} · ${U.num(b.min, b.min % 1 ? 1 : 0)} min</label></li>`).join('');
        return p;
      };
      let p = pintarPlan();
      $('#eCorto').onchange = () => { p = pintarPlan(); };
      $('#eCambiar').onchange = e => { elegida = e.target.value; repintar(); };
      $('#eGo').onclick = () => {
        const activos = new Set([...main.querySelectorAll('[data-bloque]:checked')].map(x => x.dataset.bloque));
        const bl = p.filter(b => activos.has(b.id)); if (!bl.length) return;
        correr(bl, 0, () => { elegida = null; repintar(); U.aviso('¡Entrenamiento terminado!'); });
      };
    }
  };
})();
