# Tres maneras de jugar

Ensayo para elegir una regla de base en la que cada toque importe. No forma parte de la web publicada ni lee partidas guardadas.

```sh
python3 fuente/ensayos/jugadas/generar.py /tmp/ensayo/index.html   # un solo HTML
node fuente/ensayos/jugadas/prueba.cjs /tmp/ensayo/index.html      # toques reales en Chromium
node fuente/ensayos/jugadas/simular.cjs 400 [suma|color|poder] [1-4]
```

- **Junta fuerza (`suma`).** El grupo se funde donde tocas y suma. Una roca se rompe si el grupo que la toca llega a su número.
- **Cada roca, su color (`color`).** Una roca se rompe con un grupo de su color y del tamaño que pide.
- **Poderes que se suman (`poder`).** Los grupos no rompen roca. Cuatro gemas dan un cohete (golpe 1), seis una bomba (golpe 2) y dos poderes pegados golpean 3.

## Partidas ganadas, tableros 2 a 4

400 partidas por tablero (100 para «Piensa»), con caídas distintas.

| Regla | Al azar | Grupo más grande | Pegado al objetivo | Rompe si puede | Piensa |
|---|---|---|---|---|---|
| Junta fuerza | 3-19 % | 5-39 % | 6-39 % | 5-40 % | 60-98 % |
| Su color | 2-6 % | 9-21 % | 14-33 % | 9-35 % | 76-85 % |
| Poderes | 0-2 % | 0 % | 0-1 % | 4-15 % | 89-94 % |

«Piensa» prueba continuaciones de cada toque a 6 o 7 jugadas sin conocer las gemas ocultas. Es un programa: mide si pensar sirve, no si divierte.

**El juego actual.** Las diez rocas del tren de la 4.5.0, con pico de trueno y 100 caídas distintas cada una: al azar 18 %, grupo más grande 12 %, pegado 20 %. Elegir apenas cambia nada, porque el golpe vale lo mismo toques donde toques. En las seis rocas de color triple de la 4.6.0, tocar siempre ese color gana el 87 %: es una regla nueva, pero también se juega sin pensar.

**Descartado.** Unos gólems que bajaban hacia el suelo: tocar siempre el grupo pegado ganaba del 58 al 100 %.
