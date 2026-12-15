# Mina Brillante

Puzle de gemas sin anuncios: las vidas y ayudas se ganan con ejercicios mentales.
Pensado para jugadores mayores (texto grande, sin prisas), en español.

**Jugar:** https://rogermax.github.io/mina-brillante/

Este repositorio es la fuente de verdad del juego. Cualquier cambio (persona o IA) se hace aquí.

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html`, `sw.js`, `manifest.webmanifest`, `icon-*.png`, `.nojekyll` (raíz) | **Web publicada.** GitHub Pages sirve la raíz de `main`. Se generan con el script; **no editarlas a mano**. |
| `fuente/src.html` | Interfaz, mapa, tienda, retos, renacer… (HTML+CSS+JS). Tiene marcadores `/*ENGINE*/`, `/*LEVELS*/`, `/*MOVES*/`, `/*EXGAMES*/` que rellena el build. |
| `fuente/engine.js` | Motor del tablero (gemas, poderes, hielo, cadenas, lava, jefe, daño por intensidad). Se usa en el juego y en Node para simular. |
| `fuente/levels.js`, `moves.json`, `stars.json` | Niveles 1-30 hechos a mano, sus movimientos y umbrales de estrellas. |
| `fuente/exgames.js` | Ejercicios mentales que sustituyen a los anuncios. |
| `fuente/gen/` | Generador antiguo de niveles (`gen/out/<n>.json`, nivel 31+ de la profundidad 0 si no hay versión gen2) y bot "listo" `gen/strong.js`. |
| `fuente/gen2/` | Generador actual: `gen2.js` crea niveles, `cal2.js` los calibra con el bot. Salida en `gen2/out/<profundidad>_<nivel>.json`. |
| `fuente/web/build_web.py` | Genera la web publicada en la raíz del repo. |
| `fuente/android/` | APK Android: un marco WebView que carga la URL de la web. |

## Construir y publicar la web

```bash
python3 fuente/web/build_web.py 2.7      # 2.7 = nombre de versión que verá el jugador
git add -A && git commit -m "Mina Brillante 2.7: ..." && git push origin main
```

`build_web.py` llama a `fuente/build.py` (que junta todo en `fuente/index.html`, ignorado por git), mete las fuentes tipográficas en línea, añade PWA (manifest + `sw.js` red-primero) y escribe el resultado en la raíz. Requiere Python 3 con Pillow (`pip install pillow`).
Tras el push, Pages tarda 1-2 minutos. Los jugadores reciben la versión nueva al abrir el juego con conexión; no hace falta reinstalar nada.

Para probar en local: `python3 -m http.server` en la raíz y abrir http://localhost:8000/ (en consola, `window.__ev(code)` sirve para pruebas).

## Niveles y calibrado

Objetivo de dificultad: niveles fáciles ~100 % de éxito, normales ~75 %, difíciles y jefes ~5 % sin ayudas y ~50 % con ayudas. Se mide con el bot "listo" (`fuente/gen/strong.js`).

```bash
cd fuente/gen2
node cal2.js <profundidad> <nivel>    # p. ej. node cal2.js 1 12  → gen2/out/1_12.json
```

- Profundidad 0: niveles 1-30 a mano (10, 20 y 30 son jefes de gen2) y 31-230 generados.
- Profundidades 1-3: niveles 1-60 cada una (en el juego, `DEPTH`).
- Tras recalibrar, reconstruir y publicar la web como arriba.

## APK Android (solo si cambia el marco nativo)

Desde la 2.6 la APK solo carga la web, así que los cambios del juego **no** necesitan APK nueva.
Si hay que cambiar el marco (`fuente/android/src/...`):

```bash
bash fuente/android/build_apk.sh <versionCode> <versionName>   # última publicada: 16 / 2.6
```

Necesita Android SDK (aapt, dalvik-exchange, zipalign, apksigner) y **`fuente/android/mina.keystore`, que no está en el repo** (repo público). Sin esa misma clave la APK no se puede instalar encima de la actual: pídesela a Roger. El botón de feedback usa `fuente/android/feedback.properties` (REPO y TOKEN), que tampoco se sube.

## Reglas

- Nunca subir claves, tokens, `*.keystore`, `feedback.properties` ni APKs.
- Todo el texto del juego en español, letra grande, sin prisas.
