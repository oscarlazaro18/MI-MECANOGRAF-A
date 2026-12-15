/* Genera supabase/005_textos_semana.sql con textos de la web (data/textos) para el «texto de la semana».
   Uso, desde la carpeta del repositorio:  node supabase/herramientas/generar-textos-semana.js
   Elige textos de 400 a 1200 caracteres, uno de cada tema por turnos, hasta 52 (un año).
   El texto se guarda ya normalizado igual que lo hace la web (MECA.util.limpiarTexto). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..', '..');
const ctx = { window: {}, console };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz, 'js/nucleo.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(raiz, 'data/indice.js'), 'utf8'), ctx);
ctx.MECA_INDICE.filter(f => f.startsWith('data/textos/')).forEach(f => vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx));
const limpiar = ctx.MECA.util.limpiarTexto;
const porTema = Object.values(ctx.MECA.datos.textos).map(l => l.map(t => ({ id: t.id, texto: limpiar(t.texto) })).filter(t => t.texto.length >= 400 && t.texto.length <= 1200));
const elegidos = [];
for (let i = 0; elegidos.length < 52 && porTema.some(l => l[i]); i++) porTema.forEach(l => { if (l[i] && elegidos.length < 52) elegidos.push(l[i]); });
const q = s => "'" + s.replace(/'/g, "''") + "'";
const sql = `-- =====================================================================
-- Mi mecanografía · apartado social · 005_textos_semana.sql (FASE 3)
-- GENERADO con supabase/herramientas/generar-textos-semana.js: no editar a mano.
-- ${elegidos.length} textos de la web para el «texto de la semana» (uno distinto cada lunes).
-- Necesita 004_competir.sql. Se puede ejecutar varias veces.
-- =====================================================================
insert into public.textos_semana (id, texto, orden) values
${elegidos.map((t, i) => `  (${q(t.id)}, ${q(t.texto)}, ${i + 1})`).join(',\n')}
on conflict (id) do update set texto = excluded.texto, orden = excluded.orden;
`;
fs.writeFileSync(path.join(raiz, 'supabase/005_textos_semana.sql'), sql);
console.log('Textos elegidos:', elegidos.length);
