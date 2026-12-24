/* Mi mecanografía · apartado social · INTERRUPTOR GENERAL
   Mientras «activado» sea false no se carga nada social, no aparece nada en la web
   y no se hace ninguna petición a internet. Ver social/LEEME.md para activarlo.

   url y clave: las da el panel de Supabase (Project Settings › API / API Keys).
   La clave es la PÚBLICA («publishable» o «anon»), que puede ir en la web sin problema.
   NUNCA pongas aquí la clave secreta («secret» o «service_role») ni la contraseña de la base de datos. */
window.MECA_SOCIAL = {
  activado: false,          // interruptor general de todo lo social
  url: '',                  // p. ej. 'https://abcdefghijklmnop.supabase.co'
  clave: '',                // p. ej. 'sb_publishable_…'  (o la clave «anon» antigua, que empieza por eyJ…)

  retos: true,              // fase 1: retos por enlace
  amigos: true,             // fase 2: amigos y progreso (necesita el correo con código activado en Supabase)
  competir: true,           // fase 3: liga semanal, duelos y marcadores de minijuegos (necesita amigos)
  red: true,                // fase 4: muro de logros, reacciones y grupos (necesita amigos)
  carreras: true,           // fase 5: carreras en directo de 2 a 5 personas (necesita amigos)
  marcadorGeneral: false,   // fase 3 opcional: marcador general de minijuegos (decidido: de momento no)

  edadMinima: 14,           // por debajo, lo social no se ofrece
  contacto: '',             // correo de contacto para privacidad (sale en #/privacidad)
  avisoNovedades: true      // una línea de novedades de amigos en Inicio
};
