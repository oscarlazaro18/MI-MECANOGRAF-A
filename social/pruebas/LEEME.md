# Pruebas sin servidor real
- `servidor-simulado.mjs`: imita Supabase en el puerto 54321 sobre un Postgres local con los SQL 001–008 reales (clave `sb_publishable_PRUEBAS`). **Reiniciarlo antes de cada pasada completa** (las cuentas de correo persisten).
- `preparar-copias.sh`: crea copias de la web (apagada con las 2 líneas, y encendida apuntando al simulador).
- `probar.mjs`: Playwright; comprueba que apagado es idéntico a la web original y recorre las 5 fases (53 comprobaciones).
- Necesita Postgres 16 local, `pg` y `playwright` instalados; las rutas están al principio de cada script.
