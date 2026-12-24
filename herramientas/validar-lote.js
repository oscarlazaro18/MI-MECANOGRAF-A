#!/usr/bin/env node
/* Valida un lote de textos de data/textos/*.js contra PROMPT-AMPLIAR-TEXTOS.md.
   Uso (desde la raíz del repo):
     node validar-lote.js data/textos/futbol-zaragoza-4.js [--corto 12 --medio 10 --largo 8] [--desde 10] [--prefijo zar]
   Si el archivo pegado trae entidades HTML (&#39; &amp; &quot;...) añade --decodificar para reescribirlo ya limpio.
   Sale con código 1 si hay errores. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--') && !/^\d+$/.test(a));
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
if (!file) { console.log('Falta el archivo'); process.exit(2); }
const RANGO = { corto: [220, 320], medio: [480, 620], largo: [1000, 1200] };
const esperado = { corto: opt('corto'), medio: opt('medio'), largo: opt('largo') };
let src = fs.readFileSync(file, 'utf8');
if (/&#\d+;|&amp;|&quot;|&lt;|&gt;/.test(src)) {
  if (args.includes('--decodificar')) {
    src = src.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    fs.writeFileSync(file, src); console.log('Entidades HTML decodificadas en el archivo.');
  } else { console.log('ERROR: el archivo tiene entidades HTML; usa --decodificar'); process.exit(1); }
}
let tema, lote = [];
const MECA = { registrar: (t, id, arr) => { tema = id; lote = arr; } };
try { vm.runInNewContext(src, { MECA }); } catch (e) { console.log('ERROR de sintaxis:', e.message); process.exit(1); }
const err = [], av = [];
// ids y títulos existentes (resto de archivos de textos del repo)
const dir = path.dirname(file), otros = { ids: new Set(), tit: new Set() };
for (const f of fs.readdirSync(dir)) {
  if (path.join(dir, f) === path.normalize(file) || !f.endsWith('.js')) continue;
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  for (const m of s.matchAll(/id:\s*'([^']+)'/g)) otros.ids.add(m[1]);
  for (const m of s.matchAll(/titulo:\s*'([^']+)'/g)) otros.tit.add(m[1].toLowerCase());
}
const cuenta = { corto: 0, medio: 0, largo: 0 }, ids = new Set(), tits = new Set();
let prev = null; const pref = opt('prefijo'), desde = opt('desde');
lote.forEach((t, i) => {
  const L = t.longitud, n = t.texto ? t.texto.length : 0, d = `${t.id} «${t.titulo}»`;
  if (!RANGO[L]) { err.push(`${d}: longitud inválida «${L}»`); return; }
  cuenta[L]++;
  const [a, b] = RANGO[L]; if (n < a || n > b) err.push(`${d}: ${n} caracteres, fuera de ${a}-${b} (${L})`);
  if (ids.has(t.id)) err.push(`${d}: id repetido en el lote`); ids.add(t.id);
  if (otros.ids.has(t.id)) err.push(`${d}: id ya existe en otro archivo`);
  const m = /^([a-z]+)-(\d{2,})$/.exec(t.id);
  if (!m) err.push(`${d}: id con formato raro`);
  else {
    if (pref && m[1] !== pref) err.push(`${d}: prefijo distinto de ${pref}`);
    const num = +m[2];
    if (i === 0 && desde && num !== +desde) err.push(`${d}: debía empezar en ${desde}`);
    if (prev !== null && num !== prev + 1) err.push(`${d}: id no consecutivo (anterior ${prev})`);
    prev = num;
  }
  const k = (t.titulo || '').toLowerCase();
  if (tits.has(k)) err.push(`${d}: título repetido en el lote`); tits.add(k);
  if (otros.tit.has(k)) err.push(`${d}: título ya existe en otro archivo`);
  const w = t.titulo.split(/\s+/).length; if (w < 2 || w > 6) av.push(`${d}: título de ${w} palabras (2-6)`);
  const x = t.texto || '';
  if (/[\r\n]/.test(x)) err.push(`${d}: salto de línea`);
  if (/[—–…“”‘’«»]/.test(x)) err.push(`${d}: carácter tipográfico no permitido: ${x.match(/[—–…“”‘’«»]/)[0]}`);
  if (/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/u.test(x)) err.push(`${d}: emoji`);
  if (/&#?\w+;/.test(x)) err.push(`${d}: entidad HTML sin decodificar`);
  if (/\s{2,}|^\s|\s$/.test(x)) err.push(`${d}: espacios dobles o sobrantes`);
  if (!/[.!?"]$/.test(x)) err.push(`${d}: no acaba en signo de puntuación`);
  if (/\d{4}/.test(x)) av.push(`${d}: contiene cifra de 4 dígitos (¿año o dato real?)`);
});
for (const L in esperado) if (esperado[L] !== undefined && +esperado[L] !== cuenta[L]) err.push(`cantidad ${L}: hay ${cuenta[L]}, se esperaban ${esperado[L]}`);
console.log(`Tema: ${tema} · ${lote.length} textos · cortos ${cuenta.corto}, medios ${cuenta.medio}, largos ${cuenta.largo}`);
const lens = lote.map(t => t.texto.length); console.log(`Longitudes: min ${Math.min(...lens)}, max ${Math.max(...lens)}`);
av.forEach(a => console.log('AVISO:', a)); err.forEach(e => console.log('ERROR:', e));
console.log(err.length ? `\n${err.length} error(es).` : '\nOK: sin errores.');
process.exit(err.length ? 1 : 0);
