/* Plan de Iniciación: orden de teclas propio (fila central, superior, inferior y al final
   mayúsculas, tildes, signos y números) con repasos intercalados.
   Las lecciones con archivo propio (ini-01.js…) tienen sus pantallas escritas a mano;
   las demás se generan solas a partir de «nuevas». */
MECA.registrar('curso', 'iniciacion', {
  titulo: 'Iniciación',
  bloques: [
    {
      titulo: 'Fila central', lecciones: [
        { id: 'ini-01', titulo: 'F y J: las teclas guía', nuevas: 'fj' },
        { id: 'ini-02', titulo: 'D y K', nuevas: 'dk' },
        { id: 'ini-03', titulo: 'S y L', nuevas: 'sl' },
        { id: 'ini-04', titulo: 'A y Ñ', nuevas: 'añ' },
        { id: 'ini-05', titulo: 'G y H', nuevas: 'gh' },
        { id: 'ini-06', titulo: 'Repaso de la fila central', nuevas: '', repaso: true }
      ]
    },
    {
      titulo: 'Fila superior', lecciones: [
        { id: 'ini-07', titulo: 'E e I', nuevas: 'ei' },
        { id: 'ini-08', titulo: 'R y U', nuevas: 'ru' },
        { id: 'ini-09', titulo: 'T e Y', nuevas: 'ty' },
        { id: 'ini-10', titulo: 'W y O', nuevas: 'wo' },
        { id: 'ini-11', titulo: 'Q y P', nuevas: 'qp' },
        { id: 'ini-12', titulo: 'Repaso de las filas central y superior', nuevas: '', repaso: true }
      ]
    },
    {
      titulo: 'Fila inferior', lecciones: [
        { id: 'ini-13', titulo: 'V y M', nuevas: 'vm' },
        { id: 'ini-14', titulo: 'C y coma', nuevas: 'c,' },
        { id: 'ini-15', titulo: 'X y punto', nuevas: 'x.' },
        { id: 'ini-16', titulo: 'Z y guion', nuevas: 'z-' },
        { id: 'ini-17', titulo: 'B y N', nuevas: 'bn' },
        { id: 'ini-18', titulo: 'Repaso general de letras', nuevas: '', repaso: true }
      ]
    },
    {
      titulo: 'Signos, tildes y números', lecciones: [
        { id: 'ini-19', titulo: 'Mayúsculas', nuevas: 'FJDKSLAEIOU', especial: 'mayus' },
        { id: 'ini-20', titulo: 'Tildes', nuevas: 'áéíóú', especial: 'tildes' },
        { id: 'ini-21', titulo: '¿? ¡! y diéresis', nuevas: '¿?¡!ü', especial: 'signos' },
        { id: 'ini-22', titulo: 'Repaso de mayúsculas, tildes y signos', nuevas: '', repaso: true, especial: 'frases' },
        { id: 'ini-23', titulo: 'Números del 1 al 5', nuevas: '12345', especial: 'numeros' },
        { id: 'ini-24', titulo: 'Números del 6 al 0', nuevas: '67890', especial: 'numeros' },
        { id: 'ini-25', titulo: 'Signos de cálculo: ( ) / = * ^', nuevas: '()/=*^', especial: 'calculo' },
        { id: 'ini-26', titulo: 'Repaso final', nuevas: '', repaso: true, especial: 'frases' }
      ]
    }
  ],
  /* Frases de ánimo de Octavio */
  animos: [
    '¡Muy bien! Ocho tentáculos no son nada al lado de tus diez dedos.',
    'Despacio y sin mirar: la velocidad llega sola.',
    'Si fallas, no pasa nada. Respira y busca la tecla con el dedo correcto.',
    'Vuelve siempre a las teclas guía: F y J tienen una marquita para encontrarlas.',
    '¡Eso es! Tus dedos ya empiezan a acordarse solos.',
    'Espalda recta, hombros sueltos y muñecas sin apoyar con fuerza.',
    'Mira la pantalla, no las manos. ¡Yo vigilo por ti!',
    'Cada tecla nueva cuesta al principio. A la tercera vez ya es tuya.'
  ]
});
