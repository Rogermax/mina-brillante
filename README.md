# Mina Brillante

[**Jugar a El valle olvidado**](https://rogermax.github.io/mina-brillante/) · [Abrir la mina clásica](https://rogermax.github.io/mina-brillante/mina.html)

Puzle de gemas en español, sin anuncios y sin prisas. En la web 4.9.0 la aventura empieza con un pico de madera y una mina abandonada. Los retos de lógica y memoria dan jugadas y poderes.

Si ya jugabas en `/prueba/`, continúa en el mismo navegador y dispositivo. Ambas direcciones comparten la partida del valle. Si jugabas a la campaña anterior, el botón **Mina clásica** de la portada recupera tus niveles. Desde **Menú → El valle olvidado** puedes volver. Las dos aventuras conservan su propio progreso.

**El valle olvidado** · Repara el taller, aprende a forjar un hacha con Inés y consigue seis vigas en la arboleda. El puente abre la octava galería, con cohetes. En la novena puedes vencer al guardián con tu pico de piedra o aprender a trabajar el hierro y regresar más fuerte. El oro de la victoria permite encender el observatorio.

**A un golpe.** [Apuntar a dos rocas](https://rogermax.github.io/mina-brillante/prueba/?probar=punteria) · [Medir el alcance de una bomba](https://rogermax.github.io/mina-brillante/prueba/?probar=polvora) · [Encender una cadena](https://rogermax.github.io/mina-brillante/prueba/?probar=cadena). Son ensayos sin guardar.

Tras las galerías 54, 58 y 62 llegan tres planos nuevos. [Una mecha larga](https://rogermax.github.io/mina-brillante/prueba/?probar=mecha) · [La roca de enfrente](https://rogermax.github.io/mina-brillante/prueba/?probar=enfrente) · [Carrera de relevos](https://rogermax.github.io/mina-brillante/prueba/?probar=relevos).

Tras la galería 14, Inés te propone elegir qué poder romperá todas las rocas en un solo tiro. La pista ilumina el recorrido del primer disparo. Un cohete alcanza su fila o columna y puede encender otro poder. Puedes repetir el mismo plano sin gastar jugadas o ir directamente a la siguiente galería.

El primer grupo válido de la siguiente galería nueva crea una bomba y recuperas el movimiento para lanzarla. Si el grupo ya daba una estrella, la conservas. Salir antes de mover y repetir una galería superada conservan el regalo. Hay doce ocasiones durante la campaña y otras en el lago, tras el primer encargo de una obra o expedición de cada dos.

**Lo nuevo de la 4.9.0.** Cada enlace es un ensayo sin guardar.

- [El reto de hoy](https://rogermax.github.io/mina-brillante/prueba/?probar=hoy): un tablero distinto cada día, igual para toda la familia, desde la tercera galería. Se pueden mandar los golpes por WhatsApp.
- [Estrellas](https://rogermax.github.io/mina-brillante/prueba/?probar=estrellas): hasta tres por galería, comparadas con los golpes de Inés. Cada quince estrellas dan una luciérnaga.
- [Cofres](https://rogermax.github.io/mina-brillante/prueba/?probar=cofres): cada cuatro victorias eliges uno de tres. Dan jugadas para la galería siguiente o, si quedan menos de tres luciérnagas, una más.
- [Volver una jugada atrás](https://rogermax.github.io/mina-brillante/prueba/?probar=deshacer): una vez por intento.
- [Inés te enseña](https://rogermax.github.io/mina-brillante/prueba/?probar=ensena): tras dos derrotas en la misma galería, la juega y explica cada golpe.
- [La mesa de gemas](https://rogermax.github.io/mina-brillante/prueba/?probar=mesa) y [la palabra del minero](https://rogermax.github.io/mina-brillante/prueba/?probar=palabra): un sudoku pequeño y unas letras desordenadas para ganar jugadas.
- [Mi mente](https://rogermax.github.io/mina-brillante/prueba/?probar=mente): cuenta los retos de memoria, lógica, palabras y atención, y deja entrenar el que quieras.
- [Fin de fiesta](https://rogermax.github.io/mina-brillante/prueba/?probar=fiesta), [golpes con más emoción](https://rogermax.github.io/mina-brillante/prueba/?probar=golpes), [un valle vivo](https://rogermax.github.io/mina-brillante/prueba/?probar=vivo) y [música suave](https://rogermax.github.io/mina-brillante/prueba/?probar=musica). El botón del sonido pasa de música y golpes a solo golpes y a silencio.
- En la mina clásica, los tableros normales cambian de sitio, de lado y de color desde la profundidad 4, con las mismas jugadas.

**El escondite.** Puedes ensayar con [cuatro animales](https://rogermax.github.io/mina-brillante/prueba/?probar=escondite), [seis](https://rogermax.github.io/mina-brillante/prueba/?probar=escondite6) u [ocho](https://rogermax.github.io/mina-brillante/prueba/?probar=escondite8) sin cambiar tu partida. Mira las cartas y tápalas cuando quieras. Encuentra los animales que te pide el juego, de uno en uno. «Volver a mirar» mantiene el animal que buscas y todos los aciertos.

En la aventura aparece en el álbum tras la galería 18. La primera invitación durante el viaje llega al ganar la 19. Puedes seguir directamente a la siguiente galería. Al descubrir cuatro, seis u ocho animales tendrás que encontrar uno, dos o tres, respectivamente. Cuentan las postales descubiertas aunque sigan sin montar.

Ganas una luciérnaga adicional de dos jugadas. Se usa antes que las del álbum. Para ganar otra en el escondite hay que haber usado la anterior y sumar cuatro victorias nuevas desde el último premio. Cuentan las galerías y los encargos del lago. Repetir una pantalla conserva la reserva y el contador.

**El plan de los maestros.** Sobre el paisaje del valle se ve quién te pide algo y cuánto falta. Al tocarlo se abre el plan de Inés, Tomás, Elia y Marina: lo que ya has hecho por cada uno, lo que te pide ahora y para qué, lo que conseguirás y el encargo siguiente. Los maestros que aún no conoces salen en sombra. Al cumplir un encargo, la tira lo anuncia hasta que abres el plan o sigues jugando. Todo se deduce del avance guardado, y `S.plan` solo recuerda los encargos ya vistos. Un encargo nuevo se añade en `masters`, en `fuente/olvidado/plan.js`. `node fuente/tests/plan.cjs` lo comprueba en toda la aventura.

[Al principio](https://rogermax.github.io/mina-brillante/prueba/?probar=plan) · [A un reto del pico de diamante](https://rogermax.github.io/mina-brillante/prueba/?probar=plandiamante) · [En el astillero](https://rogermax.github.io/mina-brillante/prueba/?probar=planbarco). Ensayos sin guardar.

**Postales del valle.** [Encontrar la primera postal](https://rogermax.github.io/mina-brillante/prueba/?probar=hallazgo) · [Ver la luciérnaga en la mina](https://rogermax.github.io/mina-brillante/prueba/?probar=luz) · [Abrir un álbum avanzado](https://rogermax.github.io/mina-brillante/prueba/?probar=album). Estos enlaces de ensayo dejan tu partida intacta.

Al ganar la tercera galería aparece el álbum. Puedes montar la postal al ganar o seguir directamente a la cuarta. Hay ocho animales por descubrir en las galerías 3, 8, 11, 18, 25 y 52, el muelle y la Aurora. También cuentan los lugares ya visitados y las postales que resolviste antes de tener álbum.

La primera vez que montas cada postal, en el álbum o al ganar jugadas, recibes una luciérnaga. Si agotas los turnos en una galería o encargo pendiente, una luciérnaga te da dos jugadas automáticamente. Se usa una como máximo por intento. Después aún puedes ganar jugadas con un reto. Repetir niveles superados conserva la reserva. Cada postal guarda las piezas que has colocado y puedes montarla otra vez por diversión.

**Junta fuerza.** En las galerías de roca 2 a 6 y en las diez rocas del tren, cada roca lleva un número. Toca un grupo lejos de las rocas y se funde en una sola gema, donde has tocado, que vale lo que sumaba el grupo. Junto a una roca, el grupo la rompe si su suma llega al número, y las gemas se gastan. Encima del tablero se ven las gemas que van a caer. Al apretar un grupo se lee cuánto suma y se marca qué romperá. El pico añade su parte a cada golpe. [Aprender la regla](https://rogermax.github.io/mina-brillante/prueba/?probar=fuerza) · [Los cimientos](https://rogermax.github.io/mina-brillante/prueba/?probar=fuerza6) · [Una roca del tren](https://rogermax.github.io/mina-brillante/prueba/?probar=fuerza29). Ensayos sin guardar.

**Capítulo III.** Vuelve a la roca del río con un pico de hierro. Aparecerá el paso al aserradero. En las galerías 10 a 13 puedes bajar ocho lingotes para reparar la rueda. [Probar directamente la mina de hierro](https://rogermax.github.io/mina-brillante/prueba/?probar=hierro).

**Los oficios del aserradero** · [Elegir una clase sin guardar](https://rogermax.github.io/mina-brillante/prueba/?probar=oficios). Inés enseña a fabricar bombas con seis gemas. Tomás enseña a sacar varios troncos con un golpe. Elige por dónde empezar. Las cinco galerías de Inés dan metal para la sierra y los seis claros de Tomás dan vigas para el canal. El primer encargo financia la otra clase y el segundo paga el aceite. Al encender el aserradero conservas las dos mejoras.

**Capítulo IV · El tren del valle.** El aserradero envía una carga de madera al ganar cada galería de la 19 a la 48. En las seis estaciones, un reto de series o sumas da un diamante. El segundo refuerza el pico, el cuarto añade una jugada y con los seis Inés forja el pico de diamante. Llévalo al río. [Ensayar el viaje](https://rogermax.github.io/mina-brillante/prueba/?probar=tren) · [Ensayar la forja del diamante](https://rogermax.github.io/mina-brillante/prueba/?probar=diamante). Ambos ensayos son temporales.

**Capítulo V · El cráter lunar.** Tras abrir la cámara celeste, viaja al cráter. Las galerías 49 a 66 esconden cuatro cartas. Toca grupos junto a los cristales con una luna. Cuando tengas los fragmentos, traza un camino de estrella en estrella con Elia. El segundo dibujo te enseña a crear una estrella con ocho gemas. Al completar los cuatro, Inés forja el pico de acero lunar. Rompe la puerta en la galería 67 y vuelve a las vetas anteriores para probar su alcance.

[Visitar el cráter](https://rogermax.github.io/mina-brillante/prueba/?probar=crater) · [Dibujar con Elia](https://rogermax.github.io/mina-brillante/prueba/?probar=carta) · [Probar la estrella](https://rogermax.github.io/mina-brillante/prueba/?probar=estrella) · [Forjar acero lunar](https://rogermax.github.io/mina-brillante/prueba/?probar=acero). Son ensayos sin guardar.

**El refugio del lago.** Cruza el portal y cumple cuatro encargos por obra. Repara el embarcadero, planta el jardín, abre la casa y monta el telescopio. En las vetas con una gema sobre el tablero, un grupo de ese color golpea el triple. Los encargos combinan roca, hierro, gemas, troncos, cristales y constelaciones.

**Expediciones.** Con el observatorio en marcha puedes seguir viajando. Los ocho paisajes vuelven a aparecer con nuevos tableros. Cada viaje termina en un sello de roca. Imbuir el pico conserva las obras y triplica su fuerza en sellos anteriores. Tras tres mejoras, hasta el sello más duro se abre de un golpe. Las primeras tres también rebajan los grupos necesarios para formar cohetes, bombas y estrellas en el lago a cuatro, cinco y siete gemas. En «Volver a jugar» elige «Lago» para repetir un sello.

[Ver las ruinas](https://rogermax.github.io/mina-brillante/prueba/?probar=refugio) · [Reparar el muelle ahora](https://rogermax.github.io/mina-brillante/prueba/?probar=muelle) · [Viajar desde la casa terminada](https://rogermax.github.io/mina-brillante/prueba/?probar=lago) · [Probar el primer baño de luz](https://rogermax.github.io/mina-brillante/prueba/?probar=imbuir). Los cuatro son ensayos sin guardar. Para continuar en el mismo dispositivo y navegador usa [la aventura](https://rogermax.github.io/mina-brillante/prueba/).

**La escuela del faro.** Tras el cuarto baño de luz, Marina te propone tres retos de espejos sin reloj. Gira cada espejo con un toque para llevar la luz del sol al faro. Las pistas se adaptan al recorrido. Se conserva cada giro. La clase enseña a apuntar un cohete suelto en fila o columna. Vuelve a tocar el cohete para cancelar. Dos poderes juntos conservan su explosión combinada. Desde entonces el primer encargo de cada viaje incluye un cohete y una jugada para lanzarlo.

[Conocer a Marina](https://rogermax.github.io/mina-brillante/prueba/?probar=faro) · [Practicar la puntería](https://rogermax.github.io/mina-brillante/prueba/?probar=cohete). Ensayos sin guardar.

**La Aurora.** Al terminar las expediciones de la quinta a la octava, el mismo botón te lleva a reparar la goleta. Con el casco recibes una bomba en el segundo encargo de cada viaje. Los mástiles dan otra jugada en cada tablero de gemas del lago. Las velas amplían las bombas de dos a tres casillas. Con la estrella de proa, el primer grupo válido de cada sello deja una estrella. Conservas el triple de fuerza al volver a los sellos anteriores.

En el séptimo viaje vuelve el faro. Cada tres viajes habrá una señal distinta con espejos, sin reloj y con pistas. El décimo viaje trae los sellos de marea, más duros. Desde el duodécimo hay lunas de hielo que piden dos golpes de acero lunar.

[Reparar el casco](https://rogermax.github.io/mina-brillante/prueba/?probar=astillero) · [Girar los espejos](https://rogermax.github.io/mina-brillante/prueba/?probar=senales) · [Probar la bomba](https://rogermax.github.io/mina-brillante/prueba/?probar=bomba) · [Encender la estrella de la Aurora](https://rogermax.github.io/mina-brillante/prueba/?probar=goleta) · [Abrir el sello](https://rogermax.github.io/mina-brillante/prueba/?probar=estela). Ensayos sin guardar.

**Gana jugadas.** Si te quedas sin jugadas, puedes recordar una secuencia o reconstruir una postal con dos toques por intercambio. Tras la clase de Tomás en el aserradero también puedes prepararle un pedido. Los retos se alternan y puedes cambiar de uno a otro. Sin reloj y con pistas gratuitas. Cada dificultad desbloquea la siguiente. Puedes volver a una más fácil. Se conserva cada intercambio al cerrar o cambiar de reto. Hay un premio por intento de galería.

| Dificultad | Fragua | Postal | Tomás | Jugadas |
|---|---:|---|---|---:|
| Fácil | 2 golpes | [Martín pescador · 4 piezas](https://rogermax.github.io/mina-brillante/prueba/?probar=postal) | [2 herramientas](https://rogermax.github.io/mina-brillante/prueba/?probar=encargo) | +2 |
| Media | 3 golpes | [El zorro · 9 piezas](https://rogermax.github.io/mina-brillante/prueba/?probar=postal9) | [3 herramientas](https://rogermax.github.io/mina-brillante/prueba/?probar=encargo3) | +4 |
| Difícil | 5 golpes | [La garza · 16 piezas](https://rogermax.github.io/mina-brillante/prueba/?probar=postal16) | [4 herramientas](https://rogermax.github.io/mina-brillante/prueba/?probar=encargo4) | +6 |

Estos seis enlaces permiten ensayar con una roca pendiente en la cuarta galería, sin guardar.

**El encargo de Tomás.** Tomás enseña las herramientas que necesita. Ocúltalas cuando quieras y dáselas en el mismo orden. «Volver a mirar» es gratis y conserva los aciertos. Si te equivocas, una ventana lo dice y su botón vuelve a enseñar el pedido. Empiezas por la primera. Al cerrar se conserva el mismo pedido. `node fuente/tests/encargo.cjs` comprueba el reto completo.

**Los retos de las estaciones.** Cada una de las seis estaciones del tren entrega su diamante tras tres retos: unas tablas o una serie, un pedido de Tomás y un tiro de Inés. Crecen por el camino, de dos tablas a tres, de seis gemas a diez y de tres herramientas a cinco. Fallar no cuesta nada y los retos resueltos se conservan al salir. En seis de las diez galerías de roca del viaje un color golpea el triple, así que el grupo más grande deja de ser siempre el mejor. El código está en `fuente/olvidado/estaciones.js` y `node fuente/tests/tren-valle.cjs` juega el viaje completo.

[Primera estación](https://rogermax.github.io/mina-brillante/prueba/?probar=estacion) · [Tercera](https://rogermax.github.io/mina-brillante/prueba/?probar=estacion3) · [Sexta](https://rogermax.github.io/mina-brillante/prueba/?probar=estacion6). Ensayos sin guardar.

El avance del valle se guarda en este navegador, separado de la mina clásica. Se puede cerrar en mitad de una galería y volver por el mismo enlace.

Puedes ensayar directamente [el taller](https://rogermax.github.io/mina-brillante/prueba/?probar=taller), [la clase](https://rogermax.github.io/mina-brillante/prueba/?probar=clase), [la arboleda](https://rogermax.github.io/mina-brillante/prueba/?probar=arboleda) o [el guardián](https://rogermax.github.io/mina-brillante/prueba/?probar=guardian). Estos enlaces abren una partida temporal sin leer ni cambiar tu avance.

[Comparar los cuatro picos](https://rogermax.github.io/mina-brillante/prueba/?picos). La misma veta y la misma disposición de gemas para cada herramienta. Es una prueba independiente que no escribe en ninguna partida.

## Mina clásica

[Probar el inicio en otra partida](https://rogermax.github.io/mina-brillante/mina.html?ensayo=1) · [Practicar solo el primer nivel](https://rogermax.github.io/mina-brillante/mina.html?prueba=guia) · [Poderes de Forja](https://rogermax.github.io/mina-brillante/mina.html?prueba=forja)

**Pruebas de la campaña clásica** · [Guardián del nivel 20](https://rogermax.github.io/mina-brillante/?prueba=escudo) · [Renacer desde el 51](https://rogermax.github.io/mina-brillante/?prueba=renacer) · [Elegir dificultad y movimientos](https://rogermax.github.io/mina-brillante/?prueba=rescate)

Las tres demostraciones usan datos de ejemplo en memoria. Puedes aceptar un renacimiento en la prueba sin cambiar tu partida habitual.

En la **mina clásica**, toca **Jugar el nivel** para entrar en la mina. Al ganar hay un único botón dorado. Normalmente abre el nivel siguiente. Algunas victorias ofrecen un ejercicio, una mejora o una obra. En ese caso, **Seguir al nivel** permite saltarla sin gastar nada. El saldo y el coste se ven antes de aceptar.

| Al superar | Se abre | Qué aporta a los niveles |
| --- | --- | --- |
| 2 | Mente | Encuentra tres parejas para llevarte un pico al nivel 3. En Mente puedes ganar vidas, herramientas y poderes. |
| 3 | Mejoras | El primer talento sugerido añade un movimiento a cada nivel. Los talentos se reúnen en un árbol que vuelve a empezar al renacer. También se abre la tienda. |
| 4 | Cohete | En el nivel 5 aprenderás a crearlo con cinco gemas iguales y a limpiar una línea. |
| 5 | Valle | El puente da un pico en niveles con rocas. El molino añade un movimiento en niveles con oro. La cúpula coloca el mejor poder disponible contra los guardianes. |
| 7 | Tren | Cada victoria aporta una vía desde el principio. Los juegos mentales dan señales. Invierte las monedas de los niveles para montar el tren y ganar mejoras permanentes. |
| 10 | Bomba | Vence al primer guardián. En el siguiente nivel, toca siete gemas juntas para crear una bomba. |
| 12 | Eventos | Cada semana hay tres etapas sin perder vidas. Sus poderes, puntos y monedas se reciben en la partida principal. |
| 17 | Topo minero | Si tienes 350 monedas y ninguna mascota, puedes adoptar un topo. Rompe hasta dos obstáculos al empezar. |
| 20 | Estrella | Invierte 6 PE en el árbol y vence al segundo guardián. Con nueve gemas juntas podrás recoger todas las de un color. |
| 30 | Renacer | Empieza otra mina, gana almas y vuelve con doble fuerza al nivel que dejaste pendiente. |

**Puedes mirar el tablero y salir sin gastar nada.** En la campaña, la primera jugada válida es la que recoge un grupo o activa un poder. Si abandonas a partir de ese momento pierdes una vida y los poderes elegidos. El tutorial inicial y los eventos siguen sin costar vidas.

**Si faltan movimientos**, toca Jugar para ganar más. Cambia la dificultad con − y +. Cada ejercicio conserva los niveles que has desbloqueado. Para elegir otro reto o pagar con monedas, toca **Otro juego o monedas**.

En **Menú** puedes volver al mapa, abrir la tienda o visitar el valle y el tren cuando estén disponibles. **Mejoras** recomienda un talento y deja consultar el árbol completo. **Mente → Más juegos y cofre** reúne Mosaico, Acueductos y Astrolabio. En **Ajustes → Cómo jugar** puedes repetir la práctica y consultar los hitos.

Este repositorio es la fuente de verdad del juego. Cualquier cambio (persona o IA) se hace aquí.

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html`, `valle.html`, `mina.html`, `sw.js`, `manifest.webmanifest`, `icon-*.png`, `.nojekyll` (raíz) | **Web publicada.** GitHub Pages sirve la raíz de `main`. Las genera el script. Edita las fuentes. |
| `fuente/olvidado/` | Aventura de la portada. Las fuentes generan también `prueba/`, con su propio servicio de caché. |
| `fuente/camino/` | Inicio, tutorial, desbloqueos, mapas semanales e ilustración de las minas. Las dos páginas comparten `avance.js`. |
| `fuente/tren/` | Reglas de la línea, ilustraciones de las estaciones, tren en SVG, taller y puzles de vías. El valle y la campaña comparten las reglas y el dibujo. |
| `fuente/valle/` | Obras opcionales. La campaña y el valle comparten `obras.css`, `arte/ruina.webp` y `arte/valle.webp`. Conserva las rutas de las imágenes al publicar. |
| `fuente/src.html` | La campaña clásica de `mina.html` contiene la interfaz, el mapa, la tienda, los retos y renacer (HTML+CSS+JS). Tiene marcadores `/*ENGINE*/`, `/*LEVELS*/`, `/*MOVES*/`, `/*EXGAMES*/` que rellena el build. |
| `fuente/engine.js` | Motor del tablero (gemas, poderes, hielo, cadenas, lava, jefe, daño por intensidad). Se usa en el juego y en Node para simular. |
| `fuente/levels.js`, `moves.json`, `stars.json` | Niveles 1-30 hechos a mano, sus movimientos y umbrales de estrellas. |
| `fuente/exgames.js`, `fuente/expedicion.js` y `fuente/camino/retos.js` | Ejercicios mentales, dificultades y recompensas. |
| `fuente/camino/profundidad.js` y `fuente/gen2/curva.cjs` | Economía de almas y reglas de campaña compartidas entre el juego y las simulaciones. |
| `fuente/gen/` | Generador antiguo de niveles (`gen/out/<n>.json`, nivel 31+ de la profundidad 0 si no hay versión gen2) y bot "listo" `gen/strong.js`. |
| `fuente/gen2/` | Generador actual: `gen2.js` crea niveles, `cal2.js` los calibra con el bot. Salida en `gen2/out/<profundidad>_<nivel>.json`. |
| `fuente/web/build_web.py` | Genera la web publicada en la raíz del repo. |
| `fuente/android/` | APK Android: un marco WebView que carga la URL de la web. |

## Construir y publicar la web

```bash
python3 fuente/web/build_web.py 4.9.0    # usar una nueva versión en la siguiente publicación
git status --short
# Revisa los cambios y añade las fuentes modificadas junto con la web generada.
git add index.html valle.html mina.html sw.js manifest.webmanifest icon-192.png icon-512.png .nojekyll
git commit -m "Mina Brillante 4.9.0" && git push origin main
```

`build_web.py` compila la aventura en `index.html` con las fuentes de `fuente/olvidado/`. También ejecuta `fuente/build.py` para la clásica (`mina.html`) y su valle original (`valle.html`). Genera `sw.js` con los paisajes de ambas aventuras. Requiere Python 3 con Pillow (`pip install pillow`).

Para cambiar **solo** `/prueba/`, ejecuta `python3 fuente/olvidado/generar.py`. Una publicación de la portada incorpora el código actual de la aventura. Las dos rutas usan `mb-olvidado-v1`. Conserva la compatibilidad del guardado y utiliza ejemplos temporales para los ensayos. La clásica usa `mina-brillante-v1`.

Tras el push, Pages tarda 1-2 minutos. Los jugadores reciben la versión nueva al abrir el juego con conexión. La actualización conserva los datos del navegador.

Para probar en local, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` en la raíz. Abre http://127.0.0.1:8000/ para la aventura, http://127.0.0.1:8000/mina.html para la clásica o http://127.0.0.1:8000/valle.html para su valle. En la consola de la campaña, `window.__ev(code)` sirve para las pruebas.

**Ventanas de resultado.** Al ganar o fallar un juego sale una ventana con lo que ha pasado y el botón de seguir dentro. Lo de debajo no responde. La aventura usa `outcome()` (`fuente/olvidado/resultado.js`) y la clásica `verdict()` (`fuente/camino/veredicto.js`). Cualquier reto nuevo debe terminar en una de ellas. `node fuente/tests/resultado.cjs` lo comprueba con el servidor local en el puerto 8842.

`node fuente/tests/publicacion.cjs` comprueba la actualización y el guardado clásico. Con `VERSION_ANTERIOR` apuntando a una copia anterior de la web también prueba el cambio de portada. `node fuente/tests/prueba-publicacion.cjs` comprueba las dos rutas del valle, el guardado compartido y el uso sin conexión. Ambas pruebas usan Chrome y Playwright en perfiles temporales.

`VERSION_ANTERIOR=/ruta/a/web-4.3.0 node fuente/tests/actualizacion-valle.cjs` juega la campaña del valle con la web anterior, publica la nueva en la misma dirección y continúa las partidas guardadas.

`node fuente/tests/cierre-movil.cjs` prueba cierres, dos pestañas y cortes de red. `node fuente/tests/cierre-campana.cjs` cierra el valle en cada guardado de la campaña. Los resultados están en [cierre-movil.md](fuente/tests/cierre-movil.md). Una pestaña con una partida antigua vuelve a leer el guardado antes de escribir. Si la red no contesta en 4 segundos se abre la copia descargada.

## Niveles y calibrado

Los tableros originales se calibraron con el bot de `fuente/gen/strong.js`. Los dos primeros guardianes están ajustados a mano para poder vencerlos con los poderes aprendidos en la campaña. Si regeneras `0_10.json` o `0_20.json` revisa los movimientos y la resistencia, y ejecuta `node fuente/tests/aprendizaje.cjs` antes de publicar.

```bash
cd fuente/gen2
node cal2.js <profundidad> <nivel>    # p. ej. node cal2.js 1 12  → gen2/out/1_12.json
```

- Profundidad 0: niveles 1-30 a mano (10, 20 y 30 son jefes de gen2) y 31-230 generados.
- Profundidades 1-3: niveles 1-60 cada una (en el juego, `DEPTH`).
- Las reglas de campaña de la 4.1 se aplican después de generar los tableros base. Para recalcular la tabla fija de movimientos desde la raíz, ejecuta `node fuente/gen2/curva.cjs 80`. Guarda `fuente/gen2/curva.json` con los cambios, reconstruye y vuelve a comprobar la web. El archivo admite una ruta de salida alternativa como segundo argumento.
- `node fuente/tests/equilibrio.cjs 48` valida los 410 tableros. Compara 48 partidas por perfil en los 389 tableros posteriores a las lecciones de la superficie y en las minas profundas. El bot elige la mejor jugada el 90 % de las veces y en el resto elige entre las cuatro primeras. Mide el combate sin aplicar el requisito del escudo. La última columna añade una sola ayuda de 8 movimientos al perfil con equipo.
- `node fuente/tests/aprendizaje.cjs` comprueba por separado la introducción y los primeros guardianes.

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
- El motor de la campaña recibe las ventajas al iniciar un nivel. El multiplicador de regreso crece con la distancia entre el nivel repetido y la frontera alcanzada y con el esfuerzo acumulado. Se limita a 3,6. La 4.1 añade una ventaja al avanzar en minas anteriores. Los efectos de daño y recogida fraccionarios se acumulan dentro del nivel. Los talentos de tiempo devuelven un máximo de seis movimientos por partida, además de las ayudas iniciales. Los poderes de los juegos mentales conservan el progreso por separado.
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

## 4.1 · Escudos, renacimiento y rescates

**Preparar un guardián.** En la superficie, el primer combate sirve de práctica. A partir del segundo se necesitan PE invertidos en el árbol. Antes de gastar se ven los talentos y el precio. También se puede elegir cualquier otra rama o jugar en Mente para reunir puntos. No se cobra por entrar al combate ni se exige gastar dos veces para repetir una victoria. Cada nivel tiene movimientos y objetivos fijos. Comprar una mejora conserva esa base.

| Guardián | 10 | 20 | 30 | 40 | 50 | 60 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| PE invertidos en la superficie | 0 | 6 | 18 | 36 | 56 | 80 |
| PE invertidos en la mina más profunda tras renacer | 4 | 12 | 24 | 36 | 56 | 80 |

Desde el 70, cada guardián añade 24 PE al requisito hasta un máximo de 360. En minas anteriores el límite baja a 18. Desde el nivel 11 de la superficie y en las minas más profundas puedes usar hasta tres herramientas de la mochila por intento, además de las que recibes gratis para ese tablero.

**Renacer.** Tras superar el nivel 30 de la mina más profunda puedes seguir avanzando o renacer. El premio sube de 4 almas en el 30 a 11 en el 200. Cada renacimiento abre dos huecos, hasta 18, y permite un rango más por mejora. Los 18 rangos cuestan 150 almas en total. Las mejoras de almas y del árbol que reducen el tamaño de los grupos tienen mínimos de 4, 6 y 8 gemas.

Al confirmar, empiezas en el nivel 1 de la siguiente profundidad con el árbol vacío, cero PE disponibles y todas las vidas. Se conservan las minas, los récords, el historial de esfuerzo, las monedas, los poderes, las herramientas, las mascotas, el progreso de Mente, el valle, el tren y las almas. En **Ver mapa** puedes cambiar de profundidad. Hasta superarlo, el nivel pendiente de cada mina anterior recibe el doble de daño y de recogida de gemas.

**Partidas anteriores.** Actualizar mantiene el tablero en curso, los talentos y el saldo. Si se compraron más rangos de almas de los que caben, se guardan en reserva y se pueden activar por turnos sin pagar. Al devolver compras antiguas se recupera su precio original, incluidas las 42 almas de una colección completa de la 4.0. El aviso previo explica que al comprar de nuevo se aplican los precios actuales.

**Juegos de Mente.** Cada uno de los doce juegos tiene cinco dificultades con recompensas de 3, 4, 5, 6 y 8 movimientos. El talento Rescate añade dos en la mina. Ganar en la dificultad más alta disponible abre la siguiente. Bajarla conserva las que ya se han abierto. Solo se puede cobrar un rescate por intento, con un ejercicio o con monedas. Fallar o salir del ejercicio permite volver a probarlo. En Maratón se permite un rescate por carrera.

**Medir la dificultad.** En **Menú → Progreso → Últimos intentos** se ven hasta 20 intentos recientes en la profundidad actual, los rescates con ejercicios o monedas y el nivel con más derrotas. La partida guarda los últimos 80 intentos de avanzar entre todas las profundidades. El resumen se copia únicamente cuando lo solicita el jugador. Repetir un nivel superado y salir voluntariamente quedan fuera de la tasa de victoria.

### Pruebas de la 4.1

- `node fuente/tests/renacer.cjs` verifica las compras, los precios originales, las reservas, los escudos, la progresión de los ejercicios y los registros de intentos.
- Con servidor local en el puerto 8000, `node fuente/tests/retos.cjs 8000` prueba las rutas de compra, la confirmación, el regreso, la dificultad de Parejas, la salida de un ejercicio y la recuperación del rescate. `WEBKIT=1` usa WebKit. `node fuente/tests/pantallas.cjs 8000` comprueba los selectores y el tablero en 14 tamaños.
- `VERSION_ANTERIOR=/ruta/a/web-4.0 node fuente/tests/publicacion.cjs` parte de una partida con el nivel 200 superado, 600 m, 42 almas gastadas y una partida a medias. Comprueba el cambio de versión, dos recargas y el modo sin conexión.
- `RAPIDO=1 node fuente/tests/recorrido.cjs 8000` recorre los 120 niveles y las 24 obras del tren con las recompensas que gana el propio jugador simulado. Solo se acortan las esperas de las animaciones en la pestaña de prueba.
- `RAPIDO=1 PROFUNDO=1 node fuente/tests/recorrido.cjs 8000` continúa la misma partida. Renace, activa dos rangos, reserva los PE hasta encontrar el primer escudo a 600 m, completa 60 niveles y regresa al 121 de la superficie.

Con la semilla 38127, ese recorrido de referencia necesitó 39 rescates y 10 reintentos para 120 victorias en la superficie. La segunda mina necesitó 14 rescates y 6 reintentos para 60 victorias con 158 PE invertidos. El jugador simulado siempre elige la mejor jugada que propone el motor y resuelve todas las parejas. Para ajustar el juego con partidas humanas, conviene consultar los intentos recientes en el propio dispositivo.

## 4.2 · Descubrir las mejoras jugando

- `fuente/camino/paseo.js` decide qué ofrecer después de una victoria. Solo avanzar en la campaña cuenta para `roadWins`. Las repeticiones conservan los premios de la mina. Una partida antigua puede recibir una recomendación desde su primera victoria tras actualizar.
- El botón de la propuesta especifica la acción. El puente usa materiales del valle. El tren y las mascotas usan monedas. El árbol usa puntos de esfuerzo. Si falta una señal del tren, el ejercicio permite conseguirla y continuar con la pieza. Renacer requiere confirmación.
- Las ganancias del molino y la cúpula se guardan al resolver su prueba. Si se aplaza la construcción se conservan las piezas. Las pantallas de victoria muestran cómo quedan las obras y el tren.
- La ficha de comparación entre jugadores se retiró. Menú → Progreso conserva las marcas de la partida y los últimos intentos. El árbol completo sigue siendo un mapa ampliable.

### Pruebas de la 4.2

Desde la raíz, sirve la web en el puerto 8000. Los recorridos de navegador usan Playwright y un perfil aislado. Añade `WEBKIT=1` para repetir las pruebas compatibles con el segundo motor.

- `ENSAYO=1 node fuente/tests/camino.cjs 8000` juega desde los dos rubíes hasta la llegada al 13 y recorre las etapas del evento.
- `node fuente/tests/paseo.cjs 8000` simula el final de 61 niveles para comprobar los botones de las victorias, los premios, los ejercicios y los saltos. Prueba también una partida en el nivel 201 con y sin talentos.
- `node fuente/tests/pantallas.cjs 8000` comprueba 14 tamaños, dos escalas de texto, los niveles, la tienda, el tren, las salas y las dificultades de rescate.
- `VERSION_ANTERIOR=/ruta/a/web-4.1 node fuente/tests/publicacion.cjs` ensaya la actualización con una partida avanzada y un tablero pendiente. `node fuente/tests/offline.cjs 8000` comprueba los recursos del valle y el uso sin conexión.
- `RAPIDO=1 PROFUNDO=1 node fuente/tests/recorrido.cjs 8000` juega 120 niveles, completa las 24 piezas del tren y tras renacer recorre 60 niveles más. Usa las reglas y los premios reales del juego.

## 4.2.1 · Salir antes de jugar

- La mochila reserva los poderes elegidos hasta la primera jugada válida. Salir antes conserva también la racha y no suma un intento. Los toques inválidos y la ayuda automática del topo no cuentan. Una herramienta no gasta movimientos, pero si se usa una de la mochila se consume.
- Si una mejora devuelve el movimiento, la jugada cuenta igualmente. Ganar o agotar los movimientos mantiene la devolución habitual de los poderes sin activar.
- Con el servidor local, `node fuente/tests/salida.cjs 8000` prueba las salidas y las recargas en Chrome. Para WebKit añade `WEBKIT=1`. La prueba `VERSION_ANTERIOR=/ruta/a/web-4.2 node fuente/tests/publicacion.cjs` comprueba también una selección ya cobrada en la versión anterior.

## El valle olvidado · Desarrollo y pruebas

La carpeta `fuente/olvidado/` contiene las fuentes del valle. Para actualizar solo `/prueba/`, ejecuta `python3 fuente/olvidado/generar.py` en la raíz y revisa `prueba/index.html` y `prueba/sw.js`. El comando con `--archivo` crea una copia independiente en la carpeta vecina `Entregas`, con las ilustraciones incorporadas.

Con el servidor de la raíz en el puerto 8842, ejecuta `node fuente/tests/veta.cjs 8842`. Admite `WEBKIT=1`, `ANIMACION=1` y `PRUEBA_URL`. Cada pico tiene el triple de potencia que el anterior. Un grupo válido transmite el golpe a las rocas por proximidad. La veta de prueba se abre en 18, 6, 2 o 1 jugadas.

La aventura usa su propia clave de guardado, `mb-olvidado-v1`. La dirección `/prueba/` tiene su propia caché para jugar sin red tras la primera descarga. `?picos` es un ensayo en memoria. Al llegar al final puedes repetir con las mejoras permanentes. Los materiales de una galería, las vigas y el pago de una clase se contabilizan una sola vez. No hay anuncios, esperas por vidas ni pérdida de equipo.

Con el mismo servidor se pueden ejecutar también `node fuente/tests/taller.cjs`, `node fuente/tests/fragua.cjs`, `node fuente/tests/arboleda.cjs`, `node fuente/tests/guardian.cjs`, `node fuente/tests/hierro.cjs` y `node fuente/tests/oficios.cjs`. Requieren Playwright y utilizan perfiles de prueba aislados. La prueba de la arboleda recorre todos los órdenes de corte legales. La del guardián comprueba tanto la ruta de piedra y cohetes como la del hierro, incluidas las recargas durante la clase. La de los oficios empieza por la herrera en Chrome y por el leñador en WebKit. Puedes elegir el orden con `PRIMERO=wood` o `PRIMERO=forge`.

Con el aserradero ya en marcha, `node fuente/tests/tren-valle.cjs` juega hasta la cámara celeste. `node fuente/tests/ritmo-valle.cjs` usa el motor directamente, sin navegador. Comprueba las pistas, la misma jugada en extremos distintos de un grupo y la recuperación en cada turno de las 39 galerías nuevas. `DETALLE=1 PARTIDAS=360 node fuente/tests/ritmo-valle.cjs` muestra también un perfil de intentos al azar por galería. Son decisiones simuladas y no datos de usuarios.

`node fuente/tests/luna.cjs` parte de la cámara celeste, verifica todas las ramas de las cartas y llega al portal. Admite `WEBKIT=1` y `ANIMACION=1`. `PARTIDAS=360 node fuente/tests/ritmo-lunar.cjs` comprueba con el motor que las pistas permiten superar las galerías con diamante y repetirlas con acero y compara esa estrategia con otras decisiones simuladas.

`node fuente/tests/refugio.cjs` parte del portal y juega 24 encargos con dos mejoras del pico y repeticiones. `ENCARGOS=10000 node fuente/tests/ritmo-refugio.cjs` verifica las soluciones y las diferencias de fuerza al volver. El contador de galerías se queda en 67. El refugio usa `lake` en el mismo guardado con el número de obras y mejoras, el progreso del viaje y el plano de un claro o una carta si están a medias. Las vetas en curso usan la misma instantánea del motor que la campaña. Los encargos se generan localmente con una semilla por posición. Conserva el orden de las tablas de `rutas.js` al extenderlas para que los sellos antiguos sigan siendo comparables.

`node fuente/tests/faro.cjs` carga una partida con el cuarto viaje terminado. Comprueba los tres retos de la clase, la persistencia a mitad de un reto, el disparo de prueba sin coste, el cohete de regalo y los enlaces temporales. `node fuente/tests/ritmo-refugio.cjs` incluye la comprobación del primer cohete y de una solución guiada al llevarlo en el tablero.

`node fuente/tests/astillero.cjs` recorre los 16 encargos siguientes en una partida de prueba desde el regreso de la quinta expedición. Comprueba los premios, los giros de espejo al recargar, la fuerza del pico en un sello anterior y los enlaces temporales. `ENCARGOS=20000 node fuente/tests/ritmo-refugio.cjs` prueba los regalos y las señales, el uso de pistas y las repeticiones con uno, dos y tres grados de ventaja. En partidas anteriores, un claro o una carta a medias tienen prioridad sobre la nueva señal hasta terminar ese encargo.

`node fuente/tests/progreso-lago.cjs` compara los mismos mil sellos desde el viaje 10 al volver con uno, dos y tres grados de ventaja. Juega con las pistas, con decisiones al azar y con la regla de tocar siempre un poder o el grupo mayor. Comprueba en cada grupo inicial cuándo basta un golpe. También verifica la pista desde todas las orientaciones posibles en los tres ejercicios y las primeras 2.500 señales de viaje.

`node fuente/tests/postales.cjs` agota la cuarta galería jugando. Comprueba los intercambios, las pistas, la vuelta a la secuencia, los tres premios, las recargas durante la celebración y que el tablero conserva las mismas gemas y el mismo azar.

`node fuente/tests/album.cjs` juega hasta el primer hallazgo, carga una postal a medias y comprueba la reserva al ganar, repetir, agotar las jugadas y recargar durante el vuelo. También verifica la llegada al álbum desde una partida antigua del lago, los premios únicos y los tres ensayos temporales.

`node fuente/tests/escondite.cjs` juega la primera galería del tren, busca animales, prueba un error y el repaso, y comprueba la reserva y las recargas en mitad de la búsqueda y al cobrar. Incluye una partida avanzada del lago, la espera entre premios y los tres enlaces de ensayo. Admite `WEBKIT=1`, `ANIMACION=1`, `CAPTURAS` y `PRUEBA_URL`.

`node fuente/tests/tiro.cjs` juega hasta recibir el primer reto de Inés. Comprueba el fallo, la pista, el premio al recargar, las repeticiones, el viaje por el lago y los tres ensayos. `node fuente/tests/ritmo-tiro.cjs` comprueba todos los disparos de los once diseños y sus variantes, que ningún reto guardado cambie de tablero, las doce galerías con premio y las pistas de dos mil encargos con la bomba activa.

Para revisar las primeras etapas con ese servidor, `node fuente/tests/episodio.cjs` juega desde el principio hasta la apertura de la mina de hierro y verifica que los cuatro atajos conservan la partida. Con `CAPTURAS=/ruta/a/carpeta` guarda 18 pantallas. `node fuente/tests/pantallas-valle.cjs` comprueba los tamaños de pantalla y los cambios de texto en las ayudas. `node fuente/tests/prueba-publicacion.cjs` levanta su propio servidor y prueba la vuelta a la campaña sin conexión. Puedes indicarle una carpeta anterior de la prueba con `PRUEBA_PREVIA` o probar una web publicada con `PRUEBA_URL`.

### Mejoras de la 4.9.0

Cada una vive en su archivo de `fuente/olvidado/` (`fiesta`, `estrellas`, `hoy`, `deshacer`, `mesa`, `ensena`, `cofres`, `vivo`, `musica`, `palabra`, `mente` y `golpes`), se registra con `night(id, nombre, texto, ensayo)` y se consulta con `mejora(id)`. En la web van todas encendidas. `?probar=noche` abre una lista con interruptores para comparar. Ver `noche.js`. `node fuente/tests/hoy.cjs` y `node fuente/tests/frescura.cjs` comprueban los tableros diarios y los de la clásica.

### Junta fuerza · 4.8.0

Un tablero usa la regla si su nivel trae `sum`, con el número de cada roca de arriba abajo. Las gemas guardan su valor en `v` y las próximas de cada columna están en `G.next`. La pista (`plan`, en `reglas.js`) juega por adelantado varias continuaciones y devuelve una sola casilla, porque importa dónde se toca. Una galería a medias guardada con la regla anterior vuelve a empezar y conserva el resto de la partida. No cambian el guardián, el hierro, las bombas de Inés, las gemas por recoger, el cráter ni el lago.

`node fuente/tests/fuerza.cjs` la juega con toques en tres tamaños de móvil, con el servidor en el puerto 8842. La dificultad por galería está en `fuente/tests/perfiles-valle-tabla.md`.
