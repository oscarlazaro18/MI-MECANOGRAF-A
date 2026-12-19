/* §40: con el reloj en marcha, Tab no saca el foco del texto y, si el foco acaba en una casilla, la siguiente letra vuelve al texto.
   Uso: servidor en :8123 y  NODE_PATH=$(npm root -g) node pruebas/pase-sin-teclas-perdidas.mjs */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const b = await chromium.launch(), p = await b.newPage();
await p.goto('http://localhost:8123/index.html#/inicio');
await p.evaluate(() => { MECA.alm.crear('Test'); MECA.alm.set('pase', { semana: MECA.pase.semanaHoy(), pista: 'medio', hechos: 0, total: { facil: 0, medio: 0, dificil: 0 }, historial: [], log: [] }); });
await p.goto('http://localhost:8123/index.html#/pase/jugar'); await p.reload();
await p.waitForSelector('.hid'); await p.click('.box');
const st = () => p.evaluate(() => { const T = MECA.motorActivo.estado(); return { ks: T.ks, nx: T.text[T.pos], foco: document.activeElement.className }; });
await p.keyboard.type((await st()).nx);
await p.keyboard.press('Tab');
let s = await st(); let fallos = 0;
if (s.foco !== 'hid') { console.log('FALLO: Tab sacó el foco', s); fallos++; }
await p.focus('input[type=checkbox]');
const antes = (await st()).ks; await p.keyboard.type((await st()).nx);
if ((await st()).ks !== antes + 1) { console.log('FALLO: letra perdida con el foco en una casilla'); fallos++; }
console.log(fallos ? 'CON FALLOS' : 'OK'); await b.close(); process.exit(fallos ? 1 : 0);
