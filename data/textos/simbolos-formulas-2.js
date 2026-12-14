/* Tanda 3 · Símbolos y fórmulas: ^ / ( ) = * + - < > % € @ # [ ] { } _ " */
MECA.registrar('textos', 'simbolos-formulas', [
  {
    id: 'sim-03', titulo: 'Porcentajes rápidos', longitud: 'corto',
    texto: 'El 10% de 250 es 25. El 25% de 80 es 80 / 4 = 20. Si algo sube un 50% y luego baja un 50%, no vuelve a su precio: 100 * 1,5 * 0,5 = 75. Un IVA del 21% sobre 100 € deja 121 €.'
  },
  {
    id: 'sim-04', titulo: 'Física de andar por casa', longitud: 'medio',
    texto: 'Densidad: d = m / V. Una botella de 1,5 L de agua pesa unos 1,5 kg, porque d(agua) = 1 kg/L. Fuerza: F = m * a; si empujas un carrito de 20 kg con a = 0,5 m/s^2, aplicas F = 20 * 0,5 = 10 N. Energía cinética: Ec = (1/2) * m * v^2. Una bici de 15 kg a 5 m/s tiene Ec = 0,5 * 15 * 25 = 187,5 J. Potencia: P = E / t. Una bombilla de 10 W encendida 3 h gasta 10 * 3 = 30 Wh. Y para pasar de grados Celsius a Fahrenheit: F = C * 9/5 + 32, así que 20 ºC son 68 ºF.'
  },
  {
    id: 'sim-05', titulo: 'Un poco de código', longitud: 'medio',
    texto: 'let precios = [12.5, 8, 3.75]; let total = 0; for (let i = 0; i < precios.length; i++) { total += precios[i]; } if (total >= 20 && total <= 50) { console.log("Envío gratis"); } const usuario = { nombre: "Ana", edad: 31, temas: ["perros", "tenis"] }; const mayores = lista.filter(p => p.edad > 18); def area(r): return 3.14159 * r ** 2 print(f"Área = {area(2):.2f}") correo = "hola_mundo@ejemplo.es" # fin del programa'
  },
  {
    id: 'sim-06', titulo: 'La hoja de gastos del viaje', longitud: 'largo',
    texto: 'Viaje de 4 personas, 5 noches. Alojamiento: 85 € x 5 = 425 €, es decir, 425 / 4 = 106,25 € por persona. Gasolina: 620 km de ida y vuelta, con un consumo de 6,5 L/100 km: (620 / 100) * 6,5 = 40,3 L; a 1,65 €/L son 40,3 * 1,65 = 66,50 € aprox. Peajes: 2 * 9,80 = 19,60 €. Comida: presupuesto de 30 €/día por persona = 30 * 5 * 4 = 600 €. Total = 425 + 66,50 + 19,60 + 600 = 1.111,10 €. Por persona: 1.111,10 / 4 = 277,78 €. Fórmula en la hoja de cálculo: =SUMA(B2:B5)/4. Si alguien no viene el último día, se descuenta (30 + 106,25 / 5) = 51,25 €. Diferencia con el año pasado: (1.111,10 - 980) / 980 * 100 = +13,4%. Notas: [pendiente] reservar museo (entrada 12 € < 15 € previstos); {opcional} excursión en barco = 25 € por cabeza. Contraseña del wifi: casa_rural#2024. Contacto: reservas@ejemplo.com. Regla del bote: nadie paga > 300 € sin avisar.'
  }
]);
