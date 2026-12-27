# ¿Hasta dónde llego jugando siempre igual?

## Actualización · Junta fuerza, 4.8.0

La [tabla](perfiles-valle-tabla.md) mide ya las quince galerías de roca con números. Las pistas ganan las 67. Quien toca siempre el grupo más grande gana 30 de 67 y se detiene en la 6, también si gana retos. Quien toca siempre junto al objetivo gana 56 y se detiene en la 6, o en la 29 si gana retos. Con los empates al azar, el grupo más grande gana el 86 % en la 2, el 17 % en la 6 y ninguna vez en la 48.

## Actualización · Los dos arreglos, aplicados

El resto del informe describe la 4.3.0. La [tabla](perfiles-valle-tabla.md) y el comando miden ya el juego con los cambios. La tabla original está en el commit `107f255`.

- **Guardián.** `ORE.tap` trata todo el grupo por igual. Con piedra y pistas, tocar cualquier casilla iluminada gana siempre (antes, el 46,5 %).
- **Galería 12.** Semilla **6869**, no la 6855 propuesta abajo. Con la 6855, quien busca el grupo más grande se atascaba en la 12 aunque ganara retos, cuando antes llegaba a la 28. La 6869 es la primera caída posterior a la 6854 en la que ningún perfil sale peor.

| Galería 12 | 6854, antes | 6855, descartada | 6869, aplicada |
|---|---|---|---|
| Azar | 10 % | 28,5 % | 29 % |
| Grupo grande | Pierde, basta un reto de 2 | Pierde, no basta un reto | Pierde, basta un reto de 2 |
| Grupo grande, empates al azar | 48 % | 8,5 % | 72,5 % |
| Objetivo | Pierde | Gana, sobra 1 | Gana, sobra 1 |
| Objetivo, empates al azar | 0 % | 100 % | 100 % |
| Pistas | Gana, sobran 2 | Gana, sobran 2 | Gana, sobran 2 |

Tocar siempre el objetivo llega ahora a la 40 sin retos (antes, a la 12) y termina la campaña si se ganan retos al perder.

## Informe original

Tanda 1 sobre la 4.3.0 (`23798ba`).

**La dificultad general está bien. Recomiendo dos arreglos concretos, uno en el guardián y otro en la galería 12, y dejar el resto como está.**

```sh
node fuente/tests/perfiles-valle.cjs
```

Tarda algo más de un minuto. Con `TABLA=fuente/tests/perfiles-valle-tabla.md` guarda [la tabla por galería](perfiles-valle-tabla.md), que incluye los toques de cada partida. Semilla 20261224 y 200 secuencias por galería. El comando se ejecuta dos veces desde cero y falla si algo difiere.

## Resultado

| Manera de jugar | Se detiene sin retos | Galerías que gana, vistas una a una |
|---|---:|---:|
| 1 · Al azar | No aplica | Del 0,5 % al 100 % de las veces |
| 2 · Grupo más grande o poder visible | 6 | 37 de 67 |
| 3 · Tocar el objetivo | 12 | 62 de 67 |
| 4 · Seguir las pistas | Llega al final | 67 de 67 |

El guardián se cuenta aquí con pico de piedra. Más allá de donde se detiene cada perfil, las galerías se estudian desde un estado preparado, con las herramientas que tendría quien llega jugando. La tabla las marca con un asterisco.

| Tipo de galería | Grupo grande | Objetivo |
|---|---:|---:|
| 1 a 9 | 8 de 9 | 9 de 9 |
| Bajar hierro | 2 de 14 | 13 de 14 |
| Romper rocas, 14 a 48 | 15 de 15 | 14 de 15 |
| Recoger gemas | 5 de 10 | 9 de 10 |
| Cráter | 6 de 18 | 16 de 18 |
| Puerta lunar | 1 de 1 | 1 de 1 |

En las rocas de la 14 a la 48, elegir el grupo más grande da exactamente los mismos toques que la pista. Lo que obliga a cambiar de idea es el hierro.

## Tres anomalías

**1. En el guardián, la pista solo vale si se toca la casilla adecuada.** Con pico de piedra se ilumina un grupo entero, pero el cohete nace donde se toca. Tocando la primera casilla se gana en 15 jugadas, sin que sobre ninguna. Tocando cualquier casilla iluminada se gana el 46,5 % de las veces. Basta un desvío para perder. En el quinto toque se iluminan dos casillas, `f4c4` gana y `f4c5` pierde. Desde la 10 esto ya está resuelto, porque todo el grupo cuenta igual. En la 8 ocurre muy poco (98,5 %). Confirmado en Chromium con toques reales.

**2. En la 12, El cargadero, hacer lo que dice el consejo lleva a perder.** El consejo es «Toca grupos al lado o debajo del hierro». Quien lo sigue pierde las 200 veces, también con los empates al azar. El último lingote se queda a una casilla de la salida, sin ningún grupo alrededor. Seguir igual con 2, 4 o 6 jugadas más no basta. Con 4 jugadas y las pistas sí se gana. Es cosa de esa caída de gemas. Con el mismo mapa y 60 semillas seguidas, solo 2 dan un 0 %. Confirmada la derrota en Chromium, dos veces.

> Toques: `f3c5 f3c5 f3c1 f2c3 f5c1 f1c1 f2c4 f1c3 f1c5`. Semilla 6854, pico de hierro, 9 usadas, 0 restantes.

**3. Repetir sin cambiar de idea deja parado a quien busca el grupo más grande.** El tablero es siempre el mismo, así que la misma partida da la misma derrota. Con retos al perder pasa de la 6 a la 28 y ahí se queda, incluso con 6 jugadas del reto y 2 de una luciérnaga. Si tras ganar esas 6 jugadas sigue las pistas, gana. La galería 28 es de hierro y su consejo sí funciona.

> Toques: `f5c4 f3c2 f1c5 f4c5 f4c4 f5c4 f3c2 f2c2 f3c2 f2c1`. Semilla 93010, pico de trueno reforzado, 10 usadas, 0 restantes. Los toques de los intentos con ayuda continúan desde ahí.

## Cambios probados en memoria

| | A · Guardián, piedra | B · Galería 12 | C · Galería 40 |
|---|---|---|---|
| Cambio | Todo el grupo iluminado vale igual | Semilla 6855 en lugar de 6854 | Una jugada más |
| Azar | 0,5 % → 0 % | 10 % → 28,5 % | 20,5 % → 63,5 % |
| Grupo grande | Gana → Gana | Pierde → Pierde | Gana → Gana |
| Grupo grande, empates al azar | 52 % → 52 % | 48 % → 8,5 % | 100 % → 100 % |
| Objetivo | Gana → Gana | **Pierde → Gana** | Pierde → Pierde |
| Objetivo, empates al azar | 26,5 % → 26,5 % | **0 % → 100 %** | 40 % → 77,5 % |
| Pistas | Gana, sobran 0 → 0 | Gana, sobran 2 → 2 | Gana, sobran 2 → 3 |
| Cualquier casilla iluminada | **46,5 % → 100 %** | 100 % → 100 % | 100 % → 100 % |

La 6855 es simplemente la semilla siguiente. No la he elegido entre las mejores.

Con A y B aplicados en una copia temporal, `ritmo-valle.cjs` y `ritmo-lunar.cjs` siguen pasando. Los dos primeros toques guiados no cambian. Volver con un pico tres grados superior sigue abriendo de un golpe las galerías 1 a 9, incluido el guardián con el cambio A. Para la 12 no existe todavía un pico tan alto.

## Tres decisiones que recomiendo

1. **Aplicar A.** En `ORE.tap`, de `reglas.js`, añadir `G.L.guard` a la lista de galerías donde todo el grupo cuenta igual. A cambio, el cohete puede aparecer en una casilla del grupo distinta de la tocada, como ya pasa desde la 10.
2. **Aplicar B.** En `norte.js`, cambiar `seed:6854` por `seed:6855`. Premia seguir el consejo. Quien busca el grupo grande lo tendrá más difícil.
3. **Mantener las jugadas de todas las galerías.** Descarto C. Haría de la 40 la galería del tren más fácil de ganar al azar, y con un reto de 2 jugadas ya se supera. El guardián de piedra también se queda igual de duro, porque el juego ofrece forjar hierro y con hierro ganan los cuatro perfiles.

## Qué es obligatorio entre galerías

Los perfiles recorren los menús reales y el juego decide accesos, pagos y premios. El oro y la piedra de las galerías anteriores bastan siempre.

| Antes de | Qué exige el juego | Cómo se consigue |
|---|---|---|
| 7 | Reparar el taller, 16 de piedra y 24 de oro. Da el pico de piedra | Galerías 1 a 6 |
| 8 | Clase del hacha, 12 de oro, y seis vigas para el puente | Vuelta al río y arboleda |
| 10 | Observatorio, 20 de oro | Guardián |
| 10 | **Clase de hierro**, 10 de oro y 3 de piedra, y volver a la roca del río | Galería 8 |
| 14 | Rueda, 8 de hierro, y clase de Inés, 12 de oro | Galerías 10 a 13 |
| 19 | Clase de Tomás, 12 de oro, seis vigas del canal y aceite, 12 de oro | Galerías 14 a 18 y claros de Tomás |
| 22, 26, 31, 36, 42 y 49 | Reto de la estación. Los diamantes 2 y 4 mejoran el equipo | Cada tramo del tren |
| 49 | Pico de diamante y volver a la roca del río | Seis diamantes |
| 53, 57, 62 y 67 | Dibujo de Elia. El segundo enseña la estrella | Cada tramo del cráter |
| 67 | Pico de acero lunar | Cuatro constelaciones |

La única clase que se puede posponer es la del hierro, y solo hasta vencer al guardián. Por eso las rutas «acepta las clases» y «salta lo opcional» solo se diferencian en la 9. Ninguno de los dos perfiles cambia por ello el punto en que se detiene. Inés y Tomás se pueden elegir en cualquier orden, pero ambos son obligatorios.

## Cómo se ha medido

- `valle-sin-pantalla.cjs` carga los mismos módulos que `generar.py`, con el registro de toques, los menús y el guardado reales. Solo sustituye el dibujo y las esperas. Las lecciones de ritmo y las postales se dan por resueltas.
- `perfiles-jugadores.cjs` contiene los cuatro perfiles. Los empates se resuelven arriba a la izquierda. Los toques obligatorios se respetan.
- El perfil 3 usa un poder si alcanza el objetivo y, si no, el grupo más grande de los que lo tocan. Cuando ninguno lo toca, elige el más grande del tablero. Una persona quizá buscaría otra salida.
- «Empates al azar» es otra estrategia, no 200 observaciones de la primera. Sirve para ver si un resultado depende de esa costumbre.
- Los retos, las luciérnagas y la bomba de Inés van aparte en la tabla.
- Son simulaciones. No predicen cómo juega una persona. Lo más útil de observar en familia es qué se intenta en la 12 después de la primera derrota.
