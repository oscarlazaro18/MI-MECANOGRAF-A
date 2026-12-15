/* Fragmentos de código por lenguaje para Práctica › Ejercicios rápidos › Código (K10).
   Se muestran como texto (nunca se ejecutan). Fragmentos propios y cortos. */
MECA.registrar('palabras', 'codigo_js', [
  'const total = precios.reduce((a, b) => a + b, 0);', 'if (edad >= 18) { acceso = true; } else { acceso = false; }',
  'for (let i = 0; i < lista.length; i++) { suma += lista[i]; }', 'function saludar(nombre) { return `Hola, ${nombre}`; }',
  'const pares = numeros.filter(n => n % 2 === 0);', 'document.querySelector("#boton").addEventListener("click", abrir);',
  'let partes = texto.split(" ").map(p => p.trim());', 'const datos = { nombre: "Ana", goles: 12, activo: true };',
  'while (vidas > 0 && !fin) { vidas--; }', 'export default function media(xs) { return xs.length ? suma(xs) / xs.length : 0; }'
]);
MECA.registrar('palabras', 'codigo_html', [
  '<p class="nota">Hola, mundo</p>', '<a href="#/inicio" title="Volver">Inicio</a>', '<img src="perro.png" alt="Un perro en la playa">',
  '<ul><li>Uno</li><li>Dos</li></ul>', '<input type="text" id="nombre" required>', '<button type="submit" disabled>Enviar</button>',
  '<label for="edad">Edad</label>', '<section id="equipo"><h2>Plantilla</h2></section>', '<meta charset="utf-8">',
  '<table><tr><td>3</td><td>1</td></tr></table>'
]);
MECA.registrar('palabras', 'codigo_py', [
  'def media(xs): return sum(xs) / len(xs) if xs else 0', 'for i in range(10): print(i * 2)', 'nombres = [n.strip() for n in texto.split(",")]',
  'if goles > 2 and not empate: premio = True', 'with open("datos.txt") as f: lineas = f.readlines()', 'equipo = {"nombre": "Zaragoza", "puntos": 41}',
  'while vidas > 0: vidas -= 1', 'class Perro: def __init__(self, nombre): self.nombre = nombre', 'pares = [x for x in numeros if x % 2 == 0]',
  'import random; dado = random.randint(1, 6)'
]);
