/* Mi mecanografía · apartado social · filtro de alias y textos (aviso rápido en la web)
   El filtro que manda de verdad está en el servidor (supabase/001_base.sql); este solo
   avisa antes de enviar. Misma normalización: minúsculas, sin tildes ni «leetspeak». */
(function () {
  const S = MECA.social, U = MECA.util;
  const VETADAS = ['puta', 'puto', 'putas', 'putos', 'hijoputa', 'hdp', 'mierda', 'gilipollas', 'gilipolla', 'cabron', 'cabrona', 'cabrones',
    'coño', 'joder', 'jodete', 'polla', 'pollas', 'zorra', 'zorras', 'maricon', 'marica', 'bollera', 'subnormal', 'retrasado', 'retrasada',
    'mongolo', 'mongola', 'follar', 'follo', 'folla', 'chupamela', 'pene', 'vagina', 'teta', 'tetas', 'culo', 'culos', 'nazi', 'nazis', 'hitler',
    'negrata', 'sudaca', 'panchito', 'pendejo', 'pendeja', 'culero', 'verga', 'chinga', 'chingada', 'cojones', 'capullo', 'imbecil', 'idiota',
    'mamon', 'mamona', 'malparido', 'malparida', 'guarra', 'fuck', 'shit', 'bitch', 'dick', 'porno'];
  const norm = t => String(t || '').toLowerCase().replace(/[áàäâ]/g, 'a').replace(/[éèëê]/g, 'e').replace(/[íìïî]/g, 'i').replace(/[óòöô]/g, 'o').replace(/[úùüû]/g, 'u')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's');
  const SET = new Set(VETADAS.map(norm));
  const COLORES = ['Azul', 'Coral', 'Verde', 'Lila', 'Dorado', 'Turquesa', 'Naranja', 'Rosa'];
  const BICHOS = ['Pulpo', 'Delfín', 'Medusa', 'Nutria', 'Tortuga', 'Foca', 'Calamar', 'Caballito'];

  S.filtro = {
    limpio(t) { return !norm(t).replace(/[^a-zñ ]+/g, ' ').split(' ').some(w => w && SET.has(w)); },
    aliasValido(a) { a = String(a || '').trim(); return a.length >= 2 && a.length <= 20 && /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ._-]+$/.test(a) && S.filtro.limpio(a); },
    aliasAzar() { return `${U.pick(BICHOS)} ${U.pick(COLORES)} ${10 + Math.floor(Math.random() * 90)}`; }
  };
})();
