# Servidor (Supabase) · pasos

Guía con capturas de la fase 0: `SERVIDOR-GRATUITO-PASOS.md` (carpeta del proyecto). Resumen:

1. Crea un proyecto en supabase.com (plan gratis, región UE). Mejor dos: uno de pruebas y otro real.
2. **Authentication › Providers**: activa *Anonymous sign-ins* y *Email*. En *Email Templates › Magic link / Confirm* usa el código: `{{ .Token }}` (6 cifras) en lugar del enlace.
3. **SQL Editor**: ejecuta en este orden los archivos (se pueden repetir sin problema):
   `001_base.sql`, `002_retos.sql`, `003_amigos.sql`, `004_competir.sql`, `005_textos_semana.sql`, `006_red.sql`, `007_carreras.sql`, `008_moderacion.sql`.
   Si usas la extensión pg_cron, se programan solas las limpiezas; si no, `tarea_competir()` cierra semanas al usarse.
4. **Edge Functions** (con la CLI de Supabase o el panel): despliega `functions/validar-intento` (incluye `validar.mjs`) y `functions/borrar-cuenta`.
5. Pasa **solo** la URL y la clave `sb_publishable_…` a `social/config.js`.
6. Todas las tablas tienen RLS y **ningún permiso directo**: todo va por funciones. Pruebas de seguridad: `pruebas-rls.sql` (81) y `pruebas-rls-red.sql` (58) sobre Postgres local con `pruebas/simular-supabase.sql`.

## Moderación (en el SQL Editor, como administrador)
- Ver pendientes: `select * from moderacion_pendientes;`
- Suspender: `select suspender('<id usuario>', 7, 'motivo');` · Levantar: `select levantar_suspension('<id>');` · Marcar revisado: `select marcar_revisado('<id reporte>');`
- Borrar un reto: `select borrar_reto('<código>');` (ver 002).
- Con 5 avisos distintos en 7 días hay suspensión automática de 3 días.

## Textos de la semana
`005_textos_semana.sql` se genera con `node herramientas/generar-textos-semana.js` (52 textos).
