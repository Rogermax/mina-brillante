# Doce problemas candidatos para Inés

Diseños de 5 × 5 para «A un golpe», con los símbolos, rocas, cohetes y bombas de la versión 4.3.0. **No están integrados.** El juego no lee estos archivos.

```sh
node fuente/tests/validar-ines.cjs            # comprobar
node fuente/tests/validar-ines.cjs --informe  # volver a sacar las tablas
```

## Los tres más claros

Uno de cada grupo, marcados con ★. La elección es de diseño, sin pruebas con personas.

- **Mecha larga** (enseñar). Tres opciones y una sola idea, que un cohete enciende una bomba lejana y no al revés.
- **La roca de enfrente** (anticipar). La bomba tienta porque rompe cuatro de cinco. Se ve enseguida qué roca falta.
- **Carrera de relevos** (encadenar). Los cuatro disparos equivocados dejan rocas distintas, así que cada fallo explica algo.

## Qué se comprueba

- Cada disparo se ejecuta con `rangeBoard` y `MINA.tap` del juego, en las ocho orientaciones. Hay una única solución y coincide con la marca de pista.
- Ningún candidato repite otro ni uno de los ocho actuales, contando giros y reflejos. Al girar un cuarto de vuelta se intercambian los cohetes. El validador se prueba también con copias giradas y reflejadas, dos soluciones, una pista mal puesta y poderes contiguos.
- Se rompen exactamente las rocas que ilumina la onda. El motor también golpea las rocas pegadas al poder lanzado y ningún candidato depende de esa regla, que no se ve.
- No hay poderes contiguos, porque se fusionan en otro distinto. Cada explosión de la solución hace falta y todo disparo rompe algo.
- En el grupo de anticipar, el disparo que más rocas rompe por sí solo siempre es una trampa.

## Orden

Primero, las explosiones seguidas que tiene la solución (pasos). A igualdad, las que hay que imaginar para revisar todas las opciones. Mide el tablero, no la dificultad para una persona.

| N.º | Plano | Grupo | Poderes | Rocas | Pasos | Explosiones por revisar | Solución |
|---:|---|---|---:|---:|---:|---:|---|
| 1 | De lado a lado | enseñar | 3 | 3 | 1 | 3 | cohete ↔ F3C2 |
| 2 | Las esquinas de la bomba | enseñar | 3 | 3 | 1 | 3 | bomba F3C3 |
| 3 | Mecha larga ★ | enseñar | 3 | 3 | 2 | 4 | cohete ↔ F3C2 |
| 4 | La chispa | enseñar | 3 | 3 | 2 | 4 | bomba F2C2 |
| 5 | El balcón | anticipar | 4 | 4 | 2 | 5 | cohete ↕ F5C3 |
| 6 | Menos es más | anticipar | 4 | 5 | 2 | 5 | cohete ↔ F3C5 |
| 7 | La roca de enfrente ★ | anticipar | 4 | 5 | 2 | 8 | cohete ↔ F2C4 |
| 8 | El rodeo | anticipar | 4 | 5 | 2 | 8 | cohete ↕ F2C1 |
| 9 | Carrera de relevos ★ | encadenar | 5 | 5 | 4 | 12 | cohete ↔ F1C2 |
| 10 | La escalera | encadenar | 5 | 5 | 4 | 12 | bomba F2C3 |
| 11 | La vuelta al tablero | encadenar | 5 | 5 | 4 | 13 | cohete ↕ F3C1 |
| 12 | La serpiente | encadenar | 6 | 6 | 5 | 18 | cohete ↔ F2C5 |

### 1. De lado a lado

El cohete recorre toda la fila. La bomba se queda a dos casillas.

```text
.....
...b.
2H2.2
.....
v....
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↔ F3C2** | nada | Rompe todas |
| bomba F2C4 | nada | No alcanza F3C1 |
| cohete ↕ F5C1 | nada | No alcanza F3C3, F3C5 |

### 2. Las esquinas de la bomba

La bomba alcanza las diagonales cercanas, dos pasos en total.

```text
.....
.2..b
..B2.
.2...
.v...
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **bomba F3C3** | nada | Rompe todas |
| bomba F2C5 | nada | No alcanza F2C2, F4C2 |
| cohete ↕ F5C2 | nada | No alcanza F3C4 |

### 3. Mecha larga

Un cohete enciende una bomba lejana. La bomba no llega hasta él.

```text
.....
...2.
2H..b
...2.
...v.
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↔ F3C2** | bomba F3C5 | Rompe todas |
| bomba F3C5 | nada | No alcanza F3C1 |
| cohete ↕ F5C4 | nada | No alcanza F3C1 |

### 4. La chispa

Una bomba enciende el cohete que tiene cerca.

```text
.2...
.B...
2.h.2
.....
....v
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **bomba F2C2** | cohete ↔ F3C3 | Rompe todas |
| cohete ↔ F3C3 | nada | No alcanza F1C2 |
| cohete ↕ F5C5 | nada | No alcanza F1C2, F3C1 |

### 5. El balcón

La bomba de abajo rompe tres rocas. El cohete rompe dos y enciende la de arriba.

```text
.2b2.
.....
..2b.
h.2..
..V..
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↕ F5C3** | bomba F1C3 | Rompe todas |
| bomba F1C3 | nada | No alcanza F4C3 |
| bomba F3C4 | nada | No alcanza F1C2 |
| cohete ↔ F4C1 | nada | No alcanza F1C2, F1C4, F3C3 |

### 6. Menos es más

La bomba rompe cuatro. El cohete solo rompe una y enciende esa bomba.

```text
2..b.
.2...
b..2H
.2...
2b...
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↔ F3C5** | bomba F3C1 | Rompe todas |
| bomba F1C4 | nada | No alcanza F1C1, F2C2, F4C2, F5C1 |
| bomba F3C1 | nada | No alcanza F3C4 |
| bomba F5C2 | nada | No alcanza F1C1, F2C2, F3C4 |

### 7. La roca de enfrente

La bomba rompe cuatro rocas, pero la quinta pide empezar lejos.

```text
22...
b..H2
22...
.....
v...h
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↔ F2C4** | bomba F2C1 | Rompe todas |
| bomba F2C1 | nada | No alcanza F2C5 |
| cohete ↕ F5C1 | bomba F2C1 | No alcanza F2C5 |
| cohete ↔ F5C5 | cohete ↕ F5C1, bomba F2C1 | No alcanza F2C5 |

### 8. El rodeo

La cadena más larga deja una roca. La corta las rompe todas.

```text
2....
V....
2..v.
.2...
b22h.
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↕ F2C1** | bomba F5C1 | Rompe todas |
| cohete ↕ F3C4 | cohete ↔ F5C4, bomba F5C1 | No alcanza F1C1 |
| bomba F5C1 | nada | No alcanza F1C1 |
| cohete ↔ F5C4 | bomba F5C1 | No alcanza F1C1 |

### 9. Carrera de relevos

Cada relevo rompe una roca que los demás no alcanzan.

```text
.H2.v
....2
...2.
.h.v2
..2.b
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↔ F1C2** | cohete ↕ F1C5, bomba F5C5, cohete ↕ F4C4 | Rompe todas |
| cohete ↕ F1C5 | bomba F5C5, cohete ↕ F4C4 | No alcanza F1C3 |
| cohete ↔ F4C2 | cohete ↕ F4C4 | No alcanza F1C3, F2C5, F5C3 |
| cohete ↕ F4C4 | nada | No alcanza F1C3, F2C5, F4C5, F5C3 |
| bomba F5C5 | cohete ↕ F4C4 | No alcanza F1C3, F2C5 |

### 10. La escalera

Cada disparo equivocado se queda en un escalón distinto.

```text
.v2..
..B..
.....
2h.v2
.2.2b
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **bomba F2C3** | cohete ↕ F1C2, cohete ↔ F4C2, cohete ↕ F4C4 | Rompe todas |
| cohete ↕ F1C2 | cohete ↔ F4C2, cohete ↕ F4C4 | No alcanza F1C3 |
| cohete ↔ F4C2 | cohete ↕ F4C4 | No alcanza F1C3, F5C2 |
| cohete ↕ F4C4 | nada | No alcanza F1C3, F4C1, F4C5, F5C2 |
| bomba F5C5 | cohete ↕ F4C4 | No alcanza F1C3, F4C1, F5C2 |

### 11. La vuelta al tablero

La cadena baja por un lado, cruza y sube por el otro.

```text
2..b.
....2
V....
...2b
h2.v2
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↕ F3C1** | cohete ↔ F5C1, cohete ↕ F5C4, bomba F1C4 | Rompe todas |
| bomba F1C4 | nada | No alcanza F1C1, F4C4, F5C2, F5C5 |
| bomba F4C5 | cohete ↕ F5C4, bomba F1C4 | No alcanza F1C1, F5C2 |
| cohete ↔ F5C1 | cohete ↕ F5C4, bomba F1C4 | No alcanza F1C1 |
| cohete ↕ F5C4 | bomba F1C4 | No alcanza F1C1, F5C2, F5C5 |

### 12. La serpiente

Cinco explosiones seguidas. Hay que seguirlas hasta el final.

```text
..2v.
.2v.H
2....
b..h2
..b22
```

| Disparo | Enciende | Resultado |
|---|---|---|
| **cohete ↔ F2C5** | cohete ↕ F2C3, bomba F5C3, cohete ↔ F4C4, bomba F4C1 | Rompe todas |
| cohete ↕ F1C4 | cohete ↔ F4C4, bomba F4C1 | No alcanza F1C3, F2C2, F5C5 |
| cohete ↕ F2C3 | bomba F5C3, cohete ↔ F4C4, bomba F4C1 | No alcanza F2C2 |
| bomba F4C1 | nada | No alcanza F1C3, F2C2, F4C5, F5C4, F5C5 |
| cohete ↔ F4C4 | bomba F4C1 | No alcanza F1C3, F2C2, F5C4, F5C5 |
| bomba F5C3 | cohete ↔ F4C4, bomba F4C1 | No alcanza F1C3, F2C2 |

F es la fila y C la columna, contadas desde arriba a la izquierda como en el juego. ↔ recorre la fila y ↕ la columna.

## Si se integran

- Añadirlos al final de `shotPlans`. Los dos primeros puestos tienen un texto propio y no giran.
- Con los tres al final, los planos 0 a 7 quedan iguales. Desde el 8 **cambia el tablero de cada número**, porque `rangeBoard` reparte los giros según la cantidad de planos. Quien tenga a medias un reto con `S.range` de 8 o más vería otro tablero al volver. No pierde premio ni jugadas. Para evitarlo hay que conservar el reparto antiguo para ese reto guardado.
- `ritmo-tiro.cjs` recorre 50 planos y con once diseños habría que subirlo a 74. En memoria, los 74 salen distintos y con una solución.
