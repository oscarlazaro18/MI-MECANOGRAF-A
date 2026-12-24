/* T03 · Lectura opcional en voz alta (ajuste «voz», apagado de serie). Solo usa una voz española
   instalada en el dispositivo (localService), para no enviar nada a servicios externos. Si no hay,
   no habla y se sigue con la indicación escrita. Se silencia desactivando el ajuste. */
(function () {
  const sy = () => window.speechSynthesis;
  function voz() {
    if (!sy() || !window.SpeechSynthesisUtterance) return null;
    const v = sy().getVoices().filter(x => /^es/i.test(x.lang) && x.localService);
    return v.find(x => /es[-_]ES/i.test(x.lang)) || v[0] || null;
  }
  if (sy() && sy().addEventListener) sy().addEventListener('voiceschanged', () => { });
  MECA.voz = {
    disponible: () => !!voz(),
    hablar(t) { const v = voz(); if (!v || !t) return; sy().cancel(); const u = new SpeechSynthesisUtterance(t); try { u.voice = v; } catch (e) { } u.lang = v.lang; u.rate = 0.95; sy().speak(u); },
    callar() { if (sy()) sy().cancel(); }
  };
})();
