/* Sonidos sintetizados con Web Audio (sin archivos). Respetan el ajuste «Sonido». */
(function () {
  let AC = null;
  const ctx = () => { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); return AC; };
  const activo = () => { try { return MECA.alm.ajustes().sound; } catch (e) { return false; } };
  function tono(freq, dur, tipo = 'triangle', vol = 0.04, cuando = 0) {
    try {
      const a = ctx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + cuando;
      o.type = tipo; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { }
  }
  MECA.sonido = {
    activo,
    tecla(mal) { if (!activo()) return; mal ? tono(150, 0.12, 'square', 0.05) : tono(520 + Math.random() * 80, 0.04); },
    acierto() { if (!activo()) return; tono(660, 0.08); tono(880, 0.1, 'triangle', 0.04, 0.07); },
    fallo() { if (!activo()) return; tono(180, 0.15, 'square', 0.05); },
    salto() { if (!activo()) return; try { const a = ctx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.18); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.25); } catch (e) { } },
    fin() { if (!activo()) return; [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.18, 'triangle', 0.05, i * 0.11)); }
  };
})();
