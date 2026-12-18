# Mina Brillante

Puzle de gemas sin anuncios. Las vidas y ayudas se ganan con ejercicios mentales.
Pensado para jugadores mayores, con texto grande, sin prisas y en español.

[Jugar a Mina Brillante](https://rogermax.github.io/mina-brillante/) · [Probar el inicio en otra partida](https://rogermax.github.io/mina-brillante/?ensayo=1) · [Practicar solo el primer nivel](https://rogermax.github.io/mina-brillante/?prueba=guia) · [Probar los poderes de Forja](https://rogermax.github.io/mina-brillante/?prueba=forja)

La pantalla principal muestra **el nivel actual**. Al ganar se puede jugar el siguiente directamente. Las primeras cuatro partidas enseñan a recoger rubíes, combinar otros colores, romper rocas y bajar oro. Los demás lugares son opcionales.

| Al superar | Se abre | Qué aporta a los niveles |
| --- | --- | --- |
| 2 | Mente | Parejas recomienda una vida si te falta alguna o un pico si tienes todas. Al avanzar, puedes ganar los poderes que ya hayas descubierto. |
| 3 | Mejoras | El primer talento sugerido añade un movimiento a cada nivel. Las mejoras permanentes están en un único árbol. También se abre la tienda. |
| 4 | Cohete | En el nivel 5 aprenderás a crearlo con cinco gemas iguales y a limpiar una línea. |
| 5 | Valle | El puente da un pico en niveles con rocas. El molino añade un movimiento en niveles con oro. La cúpula coloca el mejor poder disponible contra los guardianes. |
| 7 | Valle → Tren | Cada victoria aporta una vía desde el principio. Los juegos mentales dan señales. Invierte las monedas de los niveles para montar el tren y ganar mejoras permanentes. |
| 10 | Bomba | Vence al primer guardián. En el siguiente nivel, toca siete gemas juntas para crear una bomba. |
| 12 | Eventos | Cada semana hay tres etapas sin perder vidas. Sus poderes, puntos y monedas se reciben en la partida principal. |
| 20 | Estrella | Vence al segundo guardián. Con nueve gemas juntas podrás recoger todas las de un color. |

En **Menú → Cómo jugar** se puede repetir la práctica y consultar los hitos. **Ver mapa** permite volver a una mina anterior. **Mente → Más juegos** reúne Mosaico, Acueductos y Astrolabio.

Este repositorio es la fuente de verdad del juego. Cualquier cambio (persona o IA) se hace aquí.

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html`, `valle.html`, `mina.html`, `sw.js`, `manifest.webmanifest`, `icon-*.png`, `.nojekyll` (raíz) | **Web publicada.** GitHub Pages sirve la raíz de `main`. Las genera el script. Edita las fuentes. |
| `fuente/camino/` | Inicio, tutorial, desbloqueos, mapas semanales e ilustración de las minas. Las dos páginas comparten `avance.js`. |
| `fuente/tren/` | Reglas de la línea, ilustraciones de las estaciones, tren en SVG, taller y puzles de vías. El valle y la campaña comparten las reglas y el dibujo. |
| `fuente/valle/` | Obras opcionales. La plantilla, el arte y los puzles se compilan en `valle.html` con `fuente/web/valle.py`. |
| `fuente/src.html` | La campaña de `index.html` contiene la interfaz, el mapa, la tienda, los retos y renacer (HTML+CSS+JS). Tiene marcadores `/*ENGINE*/`, `/*LEVELS*/`, `/*MOVES*/`, `/*EXGAMES*/` que rellena el build. |
| `fuente/engine.js` | Motor del tablero (gemas, poderes, hielo, cadenas, lava, jefe, daño por intensidad). Se usa en el juego y en Node para simular. |
| `fuente/levels.js`, `moves.json`, `stars.json` | Niveles 1-30 hechos a mano, sus movimientos y umbrales de estrellas. |
| `fuente/exgames.js` | Ejercicios mentales que sustituyen a los anuncios. |
| `fuente/gen/` | Generador antiguo de niveles (`gen/out/<n>.json`, nivel 31+ de la profundidad 0 si no hay versión gen2) y bot "listo" `gen/strong.js`. |
| `fuente/gen2/` | Generador actual: `gen2.js` crea niveles, `cal2.js` los calibra con el bot. Salida en `gen2/out/<profundidad>_<nivel>.json`. |
| `fuente/web/build_web.py` | Genera la web publicada en la raíz del repo. |
| `fuente/android/` | APK Android: un marco WebView que carga la URL de la web. |

## Construir y publicar la web

```bash
python3 fuente/web/build_web.py 4.0      # versión que verá el jugador
git status --short
# Revisa los cambios y añade las fuentes modificadas junto con la web generada.
git add index.html valle.html mina.html sw.js manifest.webmanifest icon-192.png icon-512.png .nojekyll
git commit -m "Mina Brillante 4.0" && git push origin main
```

`build_web.py` llama a `fuente/build.py` (que junta todo en `fuente/index.html`, ignorado por git), mete las fuentes tipográficas en línea, añade PWA (manifest + `sw.js` red-primero) y escribe el resultado en la raíz. Requiere Python 3 con Pillow (`pip install pillow`).
Tras el push, Pages tarda 1-2 minutos. Los jugadores reciben la versión nueva al abrir el juego con conexión. La actualización conserva los datos del navegador.

Para probar en local, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` en la raíz. Abre http://127.0.0.1:8000/ para los niveles o http://127.0.0.1:8000/valle.html para el valle. En la consola de la campaña, `window.__ev(code)` sirve para las pruebas.

## Niveles y calibrado

Los niveles generados se calibran con el bot de `fuente/gen/strong.js`. Los dos primeros guardianes están ajustados a mano para poder vencerlos con los poderes aprendidos en la campaña. Si regeneras `0_10.json` o `0_20.json` revisa los movimientos y la resistencia, y ejecuta `node fuente/tests/aprendizaje.cjs` antes de publicar.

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

## 2.7 · Mente y trofeos

- **Mente** permite elegir una vida o un poder y uno de doce juegos. Se puede entrar sin vidas. **Retos** incluye ahora Maratón.
- Superar tres juegos distintos en cualquier número de días da un imán. El cofre del día sigue contando todos los juegos superados, incluso repetidos.
- En el mapa, el oro se consigue por número de jugadas. Usar herramientas está permitido. La primera vez da dos puntos de esfuerzo por nivel y profundidad. Los objetivos 1–30 están ajustados a mano con el bot de `fuente/gen/strong.js`. Los siguientes se calculan según la dificultad. La partida normal mantiene sus movimientos.
- La victoria permite volver directamente al mapa o ganar un poder con un juego mental. Se ha retirado la máquina de premios.
- `fuente/expedicion.js` y `fuente/expedicion.css` se integran mediante `fuente/build.py`. Se mantiene el guardado `mina-brillante-v1` con nuevos campos opcionales `records`, `lamps` y `trips`.
- Pruebas desde la raíz con `node fuente/tests/expedicion.cjs`. Para probar la interfaz con Chrome y Playwright, sirve la raíz en localhost y ejecuta `node fuente/tests/movil.cjs` con el paquete `playwright` disponible en Node. Las pruebas usan un perfil temporal.

## 2.8 · Mosaico

En **Retos → Mosaico**, encaja piezas en un tablero de 6 × 6. Mantén pulsado para ver la posición. Completar varias líneas en una misma jugada suma más puntos. Cada cinco líneas se gana un punto de esfuerzo. No se gastan vidas y el tablero se guarda después de cada colocación.

Se puede deshacer la última jugada si no cerró líneas ni cambió la bandeja. Cuando ya no cabe ninguna pieza, un ejercicio permite cambiar la bandeja por tres gemas sueltas una vez por partida. Reiniciar conserva el récord y el progreso de las cinco líneas.

El motor y la interfaz están en `fuente/mosaico.js` y `fuente/mosaico.css`. Ejecuta `node fuente/tests/mosaico.cjs` para comprobar los límites, los cruces y 500 partidas simuladas.

## 3.0 · Tres paisajes

La paleta de la barra superior o **Más → Cambiar aspecto** permite elegir entre Caverna, Cartografía y Observatorio. Se puede abrir directamente cada versión añadiendo `?estilo=cobre`, `?estilo=mapa` o `?estilo=cielo`. Todos los estilos comparten partida. Para adaptar la dirección artística, edita `fuente/caverna.css`, `fuente/estilos.css`, `fuente/estilos.js`, `fuente/ornamentos.svg` y `fuente/gemas.py`. Las seis ilustraciones WebP de fondo se incrustan durante el build para que funcionen sin red.

## 3.0 · Talentos y experiencia

- En **Árbol** hay seis ramas, 425 talentos que se pueden aprender y un centro. Aprenderlo todo cuesta 1.100 puntos de esfuerzo. Desde la 4.0 los antiguos oficios forman parte del mismo mapa.
- Elige un punto para ver la ruta de menor coste. Si incluye varios talentos, confirma la ruta. **Deshacer** devuelve la última compra individual. **Recuperar PE** devuelve los puntos del árbol. La lista muestra también los talentos menores. Las compras se guardan por identificador estable en `S.talents`.
- El motor de la campaña recibe las ventajas al iniciar un nivel. El multiplicador de regreso crece con la distancia entre el nivel repetido y la frontera alcanzada y con el esfuerzo acumulado. Se limita a 3,6 y solo se usa en niveles ya superados. Los efectos de daño y recogida fraccionarios se acumulan dentro del nivel. Los talentos de tiempo devuelven un máximo de seis movimientos por partida, además de las ayudas iniciales. Los poderes de los juegos mentales conservan el progreso por separado.
- `fuente/talentos.js` define efectos, grafo, costes y progresión. `fuente/constelaciones.js` y `fuente/constelaciones.css` implementan las vistas de mapa y lista. Para comprobar costes y efectos, usa `node fuente/tests/talentos.cjs`. Para medir dificultad con el bot sin herramientas, ejecuta `node fuente/tests/progresion.cjs 120`. La cifra indica las partidas por nivel y perfil. Las tasas del bot no predicen las de una persona.
- Con Playwright y el servidor local de la raíz, `node fuente/tests/arbol.cjs 8000` y `node fuente/tests/movil.cjs 8000` prueban la interfaz con perfiles desechables.

## 3.1 · Salón de juegos

**Juegos** reúne los retos periódicos, Mosaico y dos puzles sin reloj ni coste de vidas. En **Acueductos** gira las piezas para llevar el agua a todas las casillas. En **Astrolabio** retira parejas de fichas descubiertas y con un lateral libre. Cada tablero tiene una solución inicial. Si se agotan las parejas, se puede deshacer, reiniciar o ganar una redistribución con un juego mental. En Acueductos el ejercicio repara hasta tres piezas.

Se guardan el tablero en curso y la siguiente etapa de cada juego en `S.rooms`. Cada nivel completado da de uno a tres PE y de 15 a 25 monedas. Los símbolos se dibujan con `fuente/astros.svg`, las reglas están en `fuente/salas.js` y la interfaz en `fuente/salon.js` y `fuente/salon.css`. Pruebas con `node fuente/tests/salas.cjs` y, con el servidor y Playwright, `node fuente/tests/salon.cjs 8000`.

## 3.2 · Guardianes y comparativa

Abre [comparar.html](comparar.html) desde la raíz de la web o desde la carpeta descargada. Las pruebas se ejecutan en memoria y se reinician al recargar la página. Incluyen los tres paisajes con acceso directo a sus respectivos puzles, una partida de árbol con 95 PE y dos perfiles para probar el mismo guardián con una semilla común. El perfil de regreso ha invertido 63 PE y vuelve a la superficie desde la primera profundidad. Es una demostración y no altera la partida habitual.

El Centinela de cobre deja caer rocas, el Búho de hielo congela gemas y el León dorado encadena fichas. Para impedir las cadenas, activa un poder cuando el contador indique que falta una jugada. Los ataques se alternan por tramos de diez niveles y por profundidad. Ninguno añade objetivos obligatorios. El talento Guardia retrasa los ataques. La vida y el aviso del próximo ataque están encima de las gemas.

La pantalla de nivel está en `fuente/campana.js` y `fuente/campana.css`. La ilustración panorámica de los tres guardianes está incluida en el juego sin conexión. `fuente/muestra.js` contiene los perfiles de prueba. Verifica los ataques con `node fuente/tests/guardianes.cjs` y la comparación con `node fuente/tests/muestra.cjs 8000`.

## 3.3 · Partidas y dispositivos

En los niveles numerados se guarda la partida en el mismo registro que el inventario, al comenzar y tras cada acción. Si se cierra la aplicación, la siguiente apertura permite continuar. Los identificadores de las ayudas, las cargas de los talentos y la semilla del generador se restauran. Durante el reparto del premio se conserva el último tablero hasta haber completado la entrega. Las muestras, los retos temporales, el taller y el maratón no se reanudan con este mecanismo.

Los móviles en horizontal utilizan una segunda columna para controles. Las pantallas de victoria muestran la mejora frente al récord anterior y permiten ir al nivel siguiente. **Recoger el bonus** acelera la celebración y mantiene la puntuación y las monedas. La preferencia de movimiento reducido omite esta animación.

- `node fuente/tests/partida.cjs` compara los resultados al reanudar las jugadas de 240 tableros.
- `node fuente/tests/recuperar.cjs 8000` prueba el cierre durante una jugada, el gasto de herramientas, las vidas, una compra de movimientos y la recuperación de una victoria con Playwright.

## 3.4 · Fichas y viajes

- Cada paisaje tiene su propia colección. Las gemas conservan los colores y las siluetas al cambiar la apariencia. **Tableros** en [la comparativa](comparar.html#tableros) muestra la misma distribución inicial en los tres estilos. Para actualizar esas imágenes con el juego compilado, ejecuta `node fuente/tests/capturas.cjs 8000`.
- **Viajar** permite ir a cualquier galería desbloqueada, volver a niveles que todavía no tienen oro y consultar el récord que hace falta mejorar. **Renacer** se encuentra en **Viajar** y en **Más**.
- Cada grupo grande lleva un indicador del poder que crea. También se puede recorrer el tablero con las flechas y activar una casilla con Intro o espacio.
- La comparativa y el juego se pueden abrir sin conexión después de la primera carga. El gestor de caché está en `fuente/web/service-worker.js`. Los estilos y las muestras comparten una única copia del juego. Nuevo icono para la web y los recursos de Android.
- Pruebas con Playwright desde la raíz en `node fuente/tests/viaje.cjs 8000` y `node fuente/tests/offline.cjs 8000`.
## 3.5 · Observatorio y rutas guiadas

- Observatorio es el estilo inicial de las partidas sin una apariencia guardada. Las cinco tallas de `fuente/gemas.py` llevan un sol, una luna, Saturno, una estrella y un cometa grabados bajo el reflejo del cristal. Abre [el nivel 1 de prueba](index.html?estilo=cielo&prueba=libre&juego=mina) para verlas sin alterar tu partida.
- El nivel 1 empieza con dos rubíes iluminados. La pista se adapta a cada jugada.
- En **Árbol → Rutas guiadas** puedes elegir entre seis objetivos. El mapa recuerda el destino, enseña la siguiente mejora y calcula cuánto falta. Elegir un objetivo o cancelarlo no cuesta PE. Cada compra es voluntaria.
- **Menú → Ajustes** permite elegir entre tres tamaños de texto, activar las pistas automáticas y silenciar los sonidos. La vibración solo aparece en dispositivos compatibles. El juego adapta las animaciones a la preferencia del sistema. El borrado de la partida pide una segunda confirmación.
- **Más → Tu progreso** muestra las victorias, los intentos y la dificultad que has alcanzado en cada ejercicio. Las victorias se agrupan por nivel entre todas las profundidades. **Viajar** separa los récords de cada profundidad.
- En `fuente/tests/`, ejecuta `node observatorio.cjs 8000`, `node rutas.cjs 8000` y `node ajustes.cjs 8000` con Chrome, Playwright y el servidor de la raíz en marcha. El simulador de progresión usa semillas independientes y repetibles para el tablero y el jugador automático.

## 3.6 · Mapa de talentos y vista de escritorio

- El árbol muestra en oro las mejoras aprendidas. Los trazos discontinuos señalan el recorrido propuesto. **Ver los pasos** desglosa su coste y el saldo que quedará o los PE que faltan. La lista de ramas incluye el avance de cada una. En pantallas anchas también se puede cambiar de rama desde sus seis emblemas.
- Las ilustraciones vectoriales de los emblemas están en `fuente/insignias.svg`. Las piezas de los poderes, las estrellas, el pico, las botas y la vagoneta están en `fuente/reliquias.svg`. El generador integra todo en un archivo para jugar sin red.
- El tablero utiliza una columna lateral para los controles en escritorio. Los teléfonos bajos dejan espacio para la pista. Cambiar de tamaño conserva la partida en curso.
- Con Playwright y el servidor de la raíz, ejecuta `node fuente/tests/atlas.cjs 8000` en Chrome o `WEBKIT=1 node fuente/tests/atlas.cjs 8000` en WebKit. Comprueba los importes, el reintegro, la salida y las rotaciones en seis tamaños.
- Después de compilar la web y de actualizar las capturas si cambian las fichas, ejecuta `python3 fuente/web/paquete.py ../Entregas` desde la raíz para obtener el ZIP portátil. Incluye la web, la comparativa y una guía de uso. La clave de Android y las partidas personales quedan fuera del paquete.
## 3.7 · El valle de las estrellas

- **El valle** incluye la pared excavable, tres niveles, las obras y el planetario. El botón **Opinar** permite compartir un texto a través de una aplicación elegida por el jugador o copiarlo. En horizontal y en algunas pantallas estrechas también está disponible desde **?**. La opinión del valle no se envía al repositorio.
- **Mi partida** abre `mina.html`. La campaña conserva la clave `mina-brillante-v1` de la web 2.6, el árbol de oficios y la migración antigua de Android. El capítulo usa exclusivamente `valle-de-las-estrellas-prueba-v1`. Reiniciar el valle deja intactos los niveles, el inventario y los talentos de la campaña. El servidor local, el HTML portátil y GitHub Pages guardan en orígenes diferentes.
- La PWA almacena las dos páginas. También se incluyen en el ZIP portátil. Los enlaces antiguos de estilo o prueba en la portada se abren en `mina.html` con sus parámetros.
- `node fuente/valle/pruebas.cjs` comprueba las rutas y los saldos. Con Playwright disponible, `node fuente/valle/probar.cjs archivo mini` verifica el capítulo portátil. Con el servidor de la raíz en el puerto 8000, `node fuente/valle/probar.cjs webkit` prueba el capítulo en WebKit y `node fuente/tests/offline.cjs 8000` verifica la navegación sin conexión.
- `node fuente/tests/publicacion.cjs` usa un servidor temporal con el prefijo de Pages. Para reproducir la actualización desde la 2.6, pasa en `VERSION_ANTERIOR` una carpeta con su web completa. La prueba simula compartir sin enviar mensajes ni tocar partidas reales.
## 3.8 · El ferrocarril del valle

- El taller comprende 24 obras en seis estaciones. Se empieza con una victoria y 30 monedas. Completar la línea requiere 120 victorias, 24 señales, 4.355 monedas y seis trazados. A continuación hay pedidos de transporte que dan monedas y poderes.
- Las victorias nuevas cuentan desde la actualización, también al repetir un nivel o superar un evento o un tramo de maratón. El taller guarda el excedente entre obras. Los juegos de Mente dan una señal además del premio elegido. Acueductos y Astrolabio dan una por tablero completado, y Mosaico una cada cinco líneas. Las pruebas de la comparativa no afectan a la partida.
- El tren forma parte de `mina-brillante-v1` en la propiedad `tren`. La campaña guarda en la misma escritura las piezas, las victorias, las señales, el trazado en curso y el dinero. Los pagos se descuentan al confirmar el montaje. El prólogo solo consulta ese guardado y conserva sus monedas en `valle-de-las-estrellas-prueba-v1`. Reiniciar el prólogo conserva el tren.
- **Ruta** muestra las estaciones y sus ventajas permanentes. **Ver mi tren** permite recorrer los paisajes abiertos con todos los vagones montados. Tras montar la locomotora, **Pintar mi tren** permite probar acabados antes de pagar. Cambiar entre acabados comprados es gratuito. Si hay una partida de gemas pendiente, su recuperación tiene prioridad sobre el acceso directo al taller.
- La web sin conexión y el ZIP incluyen `fuente/tren/arte/{cobre,jardin,aurora}.webp`. Cada archivo contiene dos panoramas. Conserva la ruta al desplegar.
- `node fuente/tests/ferrocarril.cjs` prueba las reglas, las pistas, el pago único y los pedidos. Con servidor local en el puerto 8000, `node fuente/tests/tren.cjs 8000` y `WEBKIT=1 node fuente/tests/tren.cjs 8000` prueban la interfaz con una partida desechable. `node fuente/tests/recorrido.cjs 8000` juega la campaña desde cero hasta la última obra sin introducir recursos. Requiere varios minutos.
- `VERSION_ANTERIOR=/ruta/a/web-3.7 node fuente/tests/publicacion.cjs` simula un prólogo completado, un corte de conexión durante la actualización y un regreso al nivel 41.
## 3.9 · Los niveles primero

- La campaña se sirve en `index.html`. Los enlaces de la 3.8 a `mina.html` conservan parámetros y fragmento. El acceso directo al tren se abre una vez y la siguiente entrada muestra los niveles. Una partida en pausa tiene prioridad.
- Los datos de la mina siguen en `mina-brillante-v1`. El valle sigue en `valle-de-las-estrellas-prueba-v1`. Cada página escribe solo su partida. La mina consulta las obras y el valle lee el avance del tren. Las antiguas monedas locales del valle pasan a llamarse materiales y mantienen su saldo. Se conservan las actividades ya utilizadas.
- `?ensayo=1` usa `sessionStorage` para ambas partidas. Permite recorrer los hitos con una partida de prueba en la pestaña. **Menú → Salir de la prueba** vuelve a la partida habitual. `?prueba=guia` practica un solo tablero en memoria.
- La Noche Polar, la Ruta del Faro y el Jardín de Cristal alternan cada lunes a medianoche local. Una ruta a medias conserva su etapa hasta la siguiente visita. La completada se reinicia cuando vuelve su mapa. El guardado del tablero permite reanudar una etapa incluso si cambia la semana. Completar las tres etapas concede un cohete, una bomba, el mejor poder disponible, 115 monedas, tres puntos de esfuerzo y tres vías.
- `node fuente/tests/camino-modelo.cjs` comprueba la primera partida, los hitos, las obras, el calendario y 2.160 simulaciones de temporada. Los porcentajes son del simulador y sirven para ajustar las jugadas.
- Con Playwright y el servidor local, `node fuente/tests/camino.cjs 8000` recorre los doce primeros niveles, Parejas, la primera mejora, el puente, el tren y un evento. `WEBKIT=1 ENSAYO=1 node fuente/tests/camino.cjs 8000` comprueba además el aislamiento de la partida de prueba. `node fuente/tests/portada.cjs 8000` verifica la primera victoria con animaciones, el teclado y doce tamaños de pantalla. `node fuente/tests/offline.cjs 8000` prueba la PWA sin conexión.
- `VERSION_ANTERIOR=/ruta/a/web-3.8 node fuente/tests/publicacion.cjs` prueba también la actualización con una partida de nivel 41 y un corte de conexión. Se admiten las exportaciones 2.6 y 3.7.

## 4.0 · De los dos rubíes al primer guardián

- Las demostraciones de `fuente/camino/inicio.js` usan el motor del juego. Empiezas con un grupo de dos rubíes. El objetivo aparece tras el primer toque y los movimientos se enseñan en el nivel 2. En el 3 se ve qué rocas reciben el impacto. Los niveles 5, 11 y 21 enseñan a crear y activar cada poder. Los niveles ya abiertos se pueden recorrer con las flechas de su ficha. Las pistas valoran el hielo junto al grupo y dan prioridad al último obstáculo. Si queda un bloque de hielo aislado, se puede sugerir una herramienta gratuita sin gastarla.
- `Journey.powers` limita el tablero, las ayudas, la tienda y los premios a lo aprendido. La **Forja** incluye **Puntería** (3 PE) para orientar cohetes y **Elección** (5 PE) para crear un poder menor. **Ajustar** funciona durante el nivel, sin gastar movimientos. En la [prueba de Forja](https://rogermax.github.io/mina-brillante/?prueba=forja) las dos mejoras están aprendidas y el tablero del nivel 21 está preparado en memoria.
- Una exclamación señala que ya se puede aprender una mejora. Antes de un guardián se puede ir al árbol y volver a la ficha del nivel. `Talents.migrate` mueve los oficios de `S.tree` a `S.talents` respetando los rangos y costes. Los combates en curso de la 3.9 conservan el daño y reciben el nuevo margen de movimientos una sola vez.
- Las gemas redondeadas conservan los grabados de los tres paisajes. `fuente/camino/impacto.js` indica la dirección del daño y adapta los destellos al ajuste de movimiento del dispositivo. Los ejercicios conservan el espacio de las cartas y las pistas. La última jugada queda a la vista antes del resultado. El mercado admite precios con céntimos.
- `node fuente/tests/aprendizaje.cjs` comprueba las lecciones, el inventario permitido y los poderes. Compara 600 partidas por perfil con las mismas semillas. El jugador simulado a veces elige entre varias jugadas. Las tasas sirven para comparar ajustes y no predicen el resultado de una persona.
- Con Playwright y el servidor local de la raíz, ejecuta `node fuente/tests/pulido.cjs 8000` para comprobar las transiciones, las compras y los poderes, y `node fuente/tests/ejercicios.cjs 8000` para comprobar los doce juegos en cinco pantallas y seis dificultades. `node fuente/tests/pantallas.cjs 8000` compara la posición del tablero en 14 pantallas y dos tamaños de letra. Puedes anteponer `WEBKIT=1` a las tres pruebas.
- `VERSION_ANTERIOR=/ruta/a/web-3.9 node fuente/tests/publicacion.cjs` verifica la actualización de una partida durante el combate del nivel 10.
- `node fuente/tests/recorrido.cjs 8000` juega desde el inicio hasta terminar las 24 obras del tren, incluidos los puzles y las señales de Mente. Al volver a abrir la partida, se comprueban el nivel 121, las obras y el saldo.
