# Cerrar el móvil en cualquier momento

Tanda 3 del plan, sobre la 4.3.0 (`23798ba`). Chrome de escritorio con pantalla táctil de 390 × 844, servidor local y perfiles temporales.

**Resultado.** El valle olvidado conserva todos los premios, pagos y tableros al cerrar. La pérdida grave está en la mina clásica con dos pestañas. La corrección va en un commit aparte.

## Fallos

| Gravedad | Fallo | Estado |
|---|---|---|
| **Alta** | Mina clásica. Una pestaña antigua borra los niveles y las monedas ganados en otra. Ocurre al tocar Jugar o solo con ocultarla. | Corregido en fuentes |
| **Alta** | Valle anterior (`valle.html`). Una pestaña antigua borra una obra construida en otra. | Corregido en fuentes |
| **Media** | Con cobertura pero sin respuesta de internet, el juego ya descargado se queda en blanco. Medido durante 20 segundos en las tres páginas. | Corregido en fuentes. Abre la copia a los 4 segundos |
| **Baja** | El valle olvidado. Una pestaña antigua, o una página recuperada con «atrás», sigue mostrando el avance anterior. No borra nada, pero el siguiente toque se descarta. | Corregido en fuentes. Se actualiza al volver a ella |
| **Baja** | Cerrar con «A un golpe» en pantalla pierde esa invitación a ganar una bomba. Lo mismo pasa al tocar «Volver al valle». Las postales y el escondite siguen en el álbum. | Sin cambios. Es una decisión de diseño |
| **Límite** | Un apagado brusco pierde los últimos segundos. En casi todas las repeticiones Chrome perdió lo guardado hasta 4 segundos antes y conservó lo de 6 segundos antes. | Depende del navegador |

El límite del apagado se mide matando el proceso de Chrome en Linux. No se ha medido en Android. Salir a la pantalla de inicio o bloquear el móvil no es lo mismo que matar el proceso.

### Reproducir el fallo grave

1. Abrir `mina.html` en dos pestañas, las dos en el nivel 12 y con 100 monedas.
2. En la segunda, ganar el nivel 12. Pasa al 13, con 261 monedas. Cerrarla.
3. En la primera, que aún muestra el 12, tocar **Jugar el nivel 12**.
4. Recargar. Antes de la corrección vuelve al nivel 12 con 100 monedas.

La clásica escribía sin mirar si había un guardado más reciente. Ahora compara antes de escribir, como ya hacía El valle olvidado. Si no coincide, vuelve a leer la partida.

## Puntos de interrupción del plan

| Punto | Resultado |
|---|---|
| Antes del primer grupo válido | Mismo tablero y misma bomba pendiente al recargar y al cerrar. Tras el primer grupo hay una sola bomba. |
| Tras ganar, antes de continuar | Los materiales se entregan una sola vez. |
| Pagar una clase o reparar el taller | Coste y mejora se escriben juntos. |
| Postal o bomba de Inés | Un solo premio. |
| De `/prueba/` a la portada y a `mina.html` | La galería se reanuda, también al volver atrás. La clásica conserva su nivel y sus monedas. |
| Dos pestañas | El valle rechaza a la antigua. La clásica y `valle.html` no lo hacían. |
| Red cortada tras la primera descarga | Abren las tres páginas con la partida en marcha. |

`cierre-campana.cjs` juega desde el primer toque hasta el noveno viaje del lago y anota los 1.310 guardados distintos. Entre dos escrituras no hay otro estado que un cierre pueda encontrar. Abre el juego en 1.309 de ellos, todos menos el último, y comprueba el tablero y el siguiente premio o pago. En 28 solo desaparece la invitación opcional que estaba en pantalla.

El robot sigue las pistas, así que casi no pierde. Las jugadas extra tras perder se prueban aparte con la fragua y con una postal.

## Repetir

La corrección cambia fuentes. Hay que generar la web antes de probarla.

```sh
python3 fuente/web/build_web.py 4.3.0 && python3 fuente/olvidado/generar.py
node fuente/tests/cierre-movil.cjs      # 15 casos y el apagado brusco
node fuente/tests/cierre-campana.cjs    # unos 5 minutos. CADA=10 prueba uno de cada diez
```

Con la web de la 4.3.0 publicada, `cierre-movil.cjs` muestra 8 fallos. `WEB=ruta` permite probar otra copia. `CHROMIUM=ruta` usa otro navegador.
