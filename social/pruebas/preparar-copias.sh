#!/bin/sh
# Prepara dos copias de la web en /tmp para las pruebas (no toca el repositorio):
#   /tmp/web-lineas  con las 2 líneas en index.html pero activado:false
#   /tmp/web-social  con las 2 líneas y activado:true contra el servidor simulado (localhost:54321)
set -e
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
for d in /tmp/web-lineas /tmp/web-social; do
  rm -rf "$d"; mkdir -p "$d"
  (cd "$REPO" && tar --exclude=.git --exclude=node_modules -cf - .) | (cd "$d" && tar -xf -)
  python3 - "$d" <<'PY'
import sys
d = sys.argv[1]; p = d + '/index.html'; s = open(p, encoding='utf8').read()
a = '<script src="data/indice.js"></script>\n'
assert a in s, 'no encuentro la línea de data/indice.js en index.html'
s = s.replace(a, a + '<script src="social/config.js"></script>\n<script src="social/indice.js"></script>\n')
open(p, 'w', encoding='utf8').write(s)
if d.endswith('social'):
    c = open(d + '/social/config.js', encoding='utf8').read()
    c = c.replace("activado: false,", "activado: true,").replace("url: '',", "url: 'http://localhost:54321',").replace("clave: '',", "clave: 'sb_publishable_PRUEBAS',")
    open(d + '/social/config.js', 'w', encoding='utf8').write(c)
PY
done
echo "Copias listas en /tmp/web-lineas y /tmp/web-social"
