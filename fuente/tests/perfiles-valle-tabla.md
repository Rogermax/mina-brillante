# Perfiles del valle · tabla completa

Generado con `node fuente/tests/perfiles-valle.cjs`. Semilla 20261224, 200 secuencias por galería. Dos ejecuciones idénticas.

«Gana 6 (2)» son 6 jugadas usadas y 2 restantes. «Falta» es la resistencia, el recorrido del hierro o las gemas que quedan. «Reto» es el premio mínimo de 2, 4 o 6 jugadas que da la victoria si se sigue jugando igual, y «con pistas» si a partir de ahí se siguen las pistas. El asterisco marca un estado preparado. Ese perfil no llega por sí solo a la galería sin retos.

«Empates» repite la misma estrategia con los empates al azar. Mide si el resultado fijo depende de la costumbre de elegir arriba a la izquierda.

| Galería | Zona | Pico | Jugadas | 1 · Azar | 2 · Grupo grande | Empates | 3 · Objetivo | Empates | 4 · Pistas | Cualquier casilla iluminada |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 · La roca del río | Taller | madera | 24 | 100 % | Gana 2 (22) | 100 % | Gana 2 (22) | 100 % | Gana 2 (22) | 100 % |
| 2 · La entrada | Taller | madera | 8 | 100 % | Gana 6 (2) | 100 % | Gana 6 (2) | 100 % | Gana 6 (2) | 100 % |
| 3 · Las dos orillas | Taller | madera | 7 | 100 % | Gana 5 (2) | 100 % | Gana 4 (3) | 100 % | Gana 4 (3) | 100 % |
| 4 · El filón de oro | Taller | madera | 8 | 97 % | Gana 8 (0) | 100 % | Gana 6 (2) | 100 % | Gana 6 (2) | 100 % |
| 5 · Las tres columnas | Taller | madera | 9 | 66 % | Gana 7 (2) | 100 % | Gana 7 (2) | 100 % | Gana 7 (2) | 100 % |
| 6 · Los cimientos | Taller | madera | 9 | 55 % | **Pierde 9** · falta 1 · reto +2 · con pistas +2 | 48,5 % | Gana 8 (1) | 100 % | Gana 8 (1) | 100 % |
| 7 · La roca del río | Río | piedra | 8 | 100 % | * Gana 6 (2) | 100 % | Gana 6 (2) | 100 % | Gana 6 (2) | 100 % |
| 8 · La otra orilla | Río | piedra | 8 | 85 % | * Gana 7 (1) | 100 % | Gana 7 (1) | 100 % | Gana 7 (1) | 98,5 % |
| 9 · piedra · El guardián | Río | piedra | 7 | 0,5 % | * Gana 15 (0) | 52 % | Gana 12 (1) | 26,5 % | Gana 15 (0) | 46,5 % |
| 9 · hierro · El guardián | Río | hierro | 7 | 100 % | * Gana 8 (5) | 100 % | Gana 5 (2) | 100 % | Gana 8 (5) | 100 % |
| 7 · regreso con hierro · La roca del río | Río | hierro | 8 | 100 % | * Gana 2 (6) | 100 % | Gana 2 (6) | 100 % | Gana 2 (6) | 100 % |
| 10 · El primer lingote | Mina de hierro | hierro | 6 | 97,5 % | * Gana 2 (4) | 100 % | Gana 2 (4) | 100 % | Gana 2 (4) | 100 % |
| 11 · Las dos vías | Mina de hierro | hierro | 7 | 66,5 % | * **Pierde 7** · falta 3 · reto +4 · con pistas +2 | 75 % | Gana 6 (1) | 100 % | Gana 4 (3) | 100 % |
| 12 · El cargadero | Mina de hierro | hierro | 9 | 10 % | * **Pierde 9** · falta 1 · reto +2 · con pistas +2 | 48 % | **Pierde 9** · falta 1 · reto no basta · con pistas +4 | 0 % | Gana 7 (2) | 100 % |
| 13 · El último envío | Mina de hierro | hierro | 10 | 13 % | * **Pierde 10** · falta 1 · reto +4 · con pistas +2 | 18 % | * Gana 8 (2) | 88 % | Gana 6 (4) | 100 % |
| 14 · El corazón del hierro | La sierra | trueno | 8 | 61 % | * Gana 7 (1) | 100 % | * Gana 6 (2) | 100 % | Gana 7 (1) | 100 % |
| 15 · El yunque | La sierra | trueno | 9 | 38 % | * Gana 8 (1) | 70 % | * Gana 8 (1) | 100 % | Gana 8 (1) | 100 % |
| 16 · Dos vetas | La sierra | trueno | 11 | 36,5 % | * Gana 9 (2) | 100 % | * Gana 10 (1) | 100 % | Gana 9 (2) | 100 % |
| 17 · El crisol | La sierra | trueno | 11 | 13 % | * Gana 9 (2) | 63,5 % | * Gana 11 (0) | 86,5 % | Gana 9 (2) | 100 % |
| 18 · El último diente | La sierra | trueno | 12 | 18 % | * Gana 11 (1) | 100 % | * Gana 11 (1) | 100 % | Gana 11 (1) | 100 % |
| 19 · Rompe las rocas | Tren 1 | trueno | 10 | 37 % | * Gana 8 (2) | 100 % | * Gana 6 (4) | 100 % | Gana 8 (2) | 100 % |
| 20 · Baja el hierro | Tren 1 | trueno | 8 | 33,5 % | * **Pierde 8** · falta 3 · reto +6 · con pistas +2 | 0 % | * Gana 8 (0) | 100 % | Gana 5 (3) | 100 % |
| 21 · Recoge rubíes | Tren 1 | trueno | 9 | 47 % | * Gana 5 (4) | 100 % | * Gana 7 (2) | 100 % | Gana 7 (2) | 100 % |
| 22 · Baja el hierro | Tren 2 | trueno | 8 | 35,5 % | * Gana 4 (4) | 100 % | * Gana 4 (4) | 100 % | Gana 6 (2) | 100 % |
| 23 · Rompe las rocas | Tren 2 | trueno | 10 | 36,5 % | * Gana 10 (0) | 100 % | * Gana 9 (1) | 100 % | Gana 10 (0) | 100 % |
| 24 · Recoge zafiros | Tren 2 | trueno | 9 | 35,5 % | * Gana 8 (1) | 100 % | * Gana 8 (1) | 100 % | Gana 7 (2) | 100 % |
| 25 · Baja el hierro | Tren 2 | trueno | 9 | 16 % | * **Pierde 9** · falta 2 · reto no basta · con pistas +2 | 8,5 % | * Gana 8 (1) | 100 % | Gana 7 (2) | 100 % |
| 26 · Rompe las rocas | Tren 3 | trueno | 10 | 16 % | * Gana 10 (0) | 92 % | * Gana 10 (0) | 100 % | Gana 10 (0) | 100 % |
| 27 · Recoge esmeraldas | Tren 3 | trueno | 9 | 26 % | * Gana 9 (0) | 100 % | * Gana 5 (4) | 100 % | Gana 7 (2) | 100 % |
| 28 · Baja el hierro | Tren 3 | trueno | 10 | 22,5 % | * **Pierde 10** · falta 2 · reto no basta · con pistas +6 | 0 % | * Gana 10 (0) | 100 % | Gana 7 (3) | 100 % |
| 29 · Rompe las rocas | Tren 3 | trueno | 10 | 19,5 % | * Gana 9 (1) | 100 % | * Gana 8 (2) | 100 % | Gana 9 (1) | 100 % |
| 30 · Recoge topacios | Tren 3 | trueno | 9 | 38 % | * **Pierde 9** · falta 3 · reto +2 · con pistas +2 | 0 % | * Gana 7 (2) | 100 % | Gana 7 (2) | 100 % |
| 31 · Baja el hierro | Tren 4 | trueno | 10 | 22,5 % | * **Pierde 10** · falta 3 · reto no basta · con pistas +2 | 14,5 % | * Gana 10 (0) | 85 % | Gana 8 (2) | 100 % |
| 32 · Recoge rubíes | Tren 4 | trueno | 9 | 24 % | * **Pierde 9** · falta 4 · reto +4 · con pistas +2 | 56 % | * Gana 6 (3) | 100 % | Gana 7 (2) | 100 % |
| 33 · Rompe las rocas | Tren 4 | trueno | 10 | 24,5 % | * Gana 9 (1) | 100 % | * Gana 9 (1) | 100 % | Gana 9 (1) | 100 % |
| 34 · Baja el hierro | Tren 4 | trueno | 11 | 31 % | * **Pierde 11** · falta 2 · reto no basta · con pistas +2 | 33 % | * Gana 8 (3) | 98,5 % | Gana 7 (4) | 100 % |
| 35 · Recoge zafiros | Tren 4 | trueno | 9 | 28 % | * Gana 6 (3) | 100 % | * Gana 7 (2) | 100 % | Gana 7 (2) | 100 % |
| 36 · Rompe las rocas | Tren 5 | trueno | 12 | 16,5 % | * Gana 12 (0) | 18 % | * Gana 12 (0) | 65 % | Gana 12 (0) | 100 % |
| 37 · Recoge esmeraldas | Tren 5 | trueno | 11 | 14 % | * **Pierde 11** · falta 2 · reto +4 · con pistas +2 | 51,5 % | * Gana 11 (0) | 100 % | Gana 11 (0) | 100 % |
| 38 · Baja el hierro | Tren 5 | trueno | 13 | 26 % | * **Pierde 13** · falta 3 · reto no basta · con pistas +2 | 8 % | * Gana 11 (2) | 90,5 % | Gana 8 (5) | 100 % |
| 39 · Recoge topacios | Tren 5 | trueno | 11 | 41,5 % | * **Pierde 11** · falta 2 · reto +4 · con pistas +2 | 52 % | * Gana 7 (4) | 100 % | Gana 8 (3) | 100 % |
| 40 · Rompe las rocas | Tren 5 | trueno | 12 | 20,5 % | * Gana 10 (2) | 100 % | * **Pierde 12** · falta 11 · reto +2 · con pistas +2 | 40 % | Gana 10 (2) | 100 % |
| 41 · Baja el hierro | Tren 5 | trueno | 14 | 21 % | * **Pierde 14** · falta 3 · reto no basta · con pistas +2 | 5 % | * Gana 11 (3) | 66,5 % | Gana 9 (5) | 100 % |
| 42 · Recoge topacios | Tren 6 | trueno | 11 | 13 % | * **Pierde 11** · falta 4 · reto +4 · con pistas +2 | 15 % | * **Pierde 11** · falta 2 · reto +2 · con pistas +2 | 77,5 % | Gana 10 (1) | 100 % |
| 43 · Rompe las rocas | Tren 6 | trueno | 12 | 12 % | * Gana 10 (2) | 100 % | * Gana 10 (2) | 100 % | Gana 10 (2) | 100 % |
| 44 · Baja el hierro | Tren 6 | trueno | 14 | 22 % | * **Pierde 14** · falta 2 · reto no basta · con pistas +2 | 12 % | * Gana 11 (3) | 80,5 % | Gana 9 (5) | 100 % |
| 45 · Rompe las rocas | Tren 6 | trueno | 12 | 17,5 % | * Gana 12 (0) | 100 % | * Gana 9 (3) | 100 % | Gana 12 (0) | 100 % |
| 46 · Recoge amatistas | Tren 6 | trueno | 11 | 18,5 % | * Gana 10 (1) | 71,5 % | * Gana 7 (4) | 100 % | Gana 7 (4) | 100 % |
| 47 · Baja el hierro | Tren 6 | trueno | 15 | 14,5 % | * **Pierde 15** · falta 6 · reto no basta · con pistas +4 | 4 % | * Gana 14 (1) | 71,5 % | Gana 11 (4) | 100 % |
| 48 · Rompe las rocas | Tren 6 | trueno | 12 | 15 % | * Gana 11 (1) | 67 % | * Gana 12 (0) | 100 % | Gana 11 (1) | 100 % |
| 7 · regreso con diamante · La roca del río | Río | diamante | 9 | 100 % | * Gana 1 (8) | 100 % | * Gana 1 (8) | 100 % | Gana 1 (8) | 100 % |
| 49 · El primer cristal | Cráter 1 | diamante | 5 | 82 % | * Gana 4 (1) | 100 % | * Gana 2 (3) | 100 % | Gana 2 (3) | 100 % |
| 50 · A ambos lados | Cráter 1 | diamante | 5 | 73,5 % | * **Pierde 5** · falta 1 · reto +6 · con pistas +2 | 0 % | * Gana 3 (2) | 100 % | Gana 3 (2) | 100 % |
| 51 · Un arco de luz | Cráter 1 | diamante | 7 | 65,5 % | * **Pierde 7** · falta 1 · reto +6 · con pistas +2 | 57 % | * Gana 5 (2) | 100 % | Gana 4 (3) | 100 % |
| 52 · La corona | Cráter 1 | diamante | 9 | 33,5 % | * **Pierde 9** · falta 3 · reto no basta · con pistas +2 | 17,5 % | * Gana 6 (3) | 100 % | Gana 7 (2) | 100 % |
| 53 · Doble capa | Cráter 2 | diamante | 9 | 55,5 % | * **Pierde 9** · falta 1 · reto +2 · con pistas +2 | 28,5 % | * Gana 6 (3) | 100 % | Gana 6 (3) | 100 % |
| 54 · Las escaleras | Cráter 2 | diamante | 9 | 36 % | * Gana 9 (0) | 100 % | * Gana 6 (3) | 100 % | Gana 7 (2) | 100 % |
| 55 · El espejo | Cráter 2 | diamante | 10 | 28 % | * Gana 8 (2) | 52 % | * Gana 5 (5) | 97,5 % | Gana 8 (2) | 100 % |
| 56 · La espiral | Cráter 2 | diamante | 11 | 21 % | * Gana 10 (1) | 52 % | * Gana 8 (3) | 100 % | Gana 7 (4) | 100 % |
| 57 · La estrella | Cráter 3 | diamante | 7 | 55 % | * **Pierde 7** · falta 1 · reto +4 · con pistas +4 | 47,5 % | * Gana 3 (4) | 100 % | Gana 3 (4) | 100 % |
| 58 · El lucero | Cráter 3 | diamante | 10 | 51,5 % | * **Pierde 10** · falta 1 · reto +4 · con pistas +2 | 0 % | * Gana 5 (5) | 100 % | Gana 5 (5) | 100 % |
| 59 · Dos lunas | Cráter 3 | diamante | 11 | 31,5 % | * Gana 6 (5) | 100 % | * Gana 11 (0) | 47 % | Gana 8 (3) | 100 % |
| 60 · La luna nueva | Cráter 3 | diamante | 11 | 31 % | * **Pierde 11** · falta 1 · reto +2 · con pistas +2 | 0 % | * Gana 9 (2) | 100 % | Gana 10 (1) | 100 % |
| 61 · El cinturón | Cráter 3 | diamante | 13 | 18 % | * **Pierde 13** · falta 7 · reto no basta · con pistas +4 | 5,5 % | * Gana 9 (4) | 90 % | Gana 9 (4) | 100 % |
| 62 · Hielo azul | Cráter 4 | diamante | 12 | 21 % | * **Pierde 12** · falta 3 · reto no basta · con pistas +6 | 0 % | * **Pierde 12** · falta 1 · reto +2 · con pistas +2 | 67 % | Gana 9 (3) | 100 % |
| 63 · La grieta | Cráter 4 | diamante | 12 | 25 % | * **Pierde 12** · falta 5 · reto no basta · con pistas +4 | 9,5 % | * Gana 10 (2) | 94 % | Gana 7 (5) | 100 % |
| 64 · El laberinto | Cráter 4 | diamante | 11 | 15 % | * **Pierde 11** · falta 8 · reto no basta · con pistas no basta | 36 % | * **Pierde 11** · falta 1 · reto +2 · con pistas +2 | 59 % | Gana 9 (2) | 100 % |
| 65 · La oscuridad | Cráter 4 | diamante | 15 | 26 % | * Gana 15 (0) | 45,5 % | * Gana 12 (3) | 85 % | Gana 12 (3) | 100 % |
| 66 · El eclipse | Cráter 4 | diamante | 16 | 4,5 % | * **Pierde 16** · falta 4 · reto no basta · con pistas +4 | 7 % | * Gana 15 (1) | 47 % | Gana 14 (2) | 100 % |
| 67 · La puerta lunar | Puerta | acero lunar | 4 | 100 % | * Gana 3 (1) | 100 % | * Gana 3 (1) | 100 % | Gana 3 (1) | 100 % |

## Hasta dónde llega cada campaña

| Perfil | Ruta | Retos al perder | Resultado | Galerías que necesitaron ayuda |
|---|---|---|---|---|
| 2 · Grupo grande | Salta lo opcional | No | Se detiene en la 6 | Ninguna |
| 2 · Grupo grande | Salta lo opcional | Sí | Se detiene en la 28 tras 6 intentos | 6 reto, 11 reto, 12 luciérnaga, 13 reto, 20 reto, 25 reto luciérnaga |
| 2 · Grupo grande | Acepta las clases | No | Se detiene en la 6 | Ninguna |
| 2 · Grupo grande | Acepta las clases | Sí | Se detiene en la 28 tras 6 intentos | 6 reto, 11 reto, 12 luciérnaga, 13 reto, 20 reto, 25 reto luciérnaga |
| 3 · Objetivo | Salta lo opcional | No | Se detiene en la 12 | Ninguna |
| 3 · Objetivo | Salta lo opcional | Sí | Se detiene en la 12 tras 6 intentos | Ninguna |
| 3 · Objetivo | Acepta las clases | No | Se detiene en la 12 | Ninguna |
| 3 · Objetivo | Acepta las clases | Sí | Se detiene en la 12 tras 6 intentos | Ninguna |

## Acciones obligatorias entre galerías

Botones que cobran o cambian el equipo en la campaña guiada que salta lo opcional. Los pulsa el código del juego.

| Antes de la galería | Acción | Coste | Pico después |
|---|---|---|---|
| 7 | Reparar el taller | 16 de piedra, 24 de oro | madera |
| 7 | Recoger el pico | Sin coste | piedra |
| 8 | Aprender por 12 de oro | 12 de oro | piedra |
| 8 | Reparar el puente | 6 de vigas | piedra |
| 10 | Encender el valle | 20 de oro | piedra |
| 10 | Usar los materiales | 3 de piedra, 10 de oro | piedra |
| 10 | Clase de hierro | Sin coste | hierro |
| 14 | Reparar la rueda | 8 de hierro | hierro |
| 14 | Aprender por 12 de oro | 12 de oro | hierro |
| 14 | Ejercicio superado | Sin coste | trueno |
| 19 | Aprender por 12 de oro | 12 de oro | trueno |
| 19 | Ejercicio superado | Sin coste | trueno |
| 19 | Construir el canal | 6 de vigas | trueno |
| 19 | Abrir el aserradero | 12 de oro | trueno |
| 22 | Ejercicio superado | Sin coste | trueno |
| 26 | Ejercicio superado | Sin coste | trueno |
| 36 | Ejercicio superado | Sin coste | trueno |
| 49 | Forjar el pico de diamante | Sin coste | diamante |
| 57 | Dibujo de La copa | Sin coste | diamante |
| 67 | Forjar el pico lunar | Sin coste | acero lunar |

## Bomba de Inés

Las doce galerías con invitación, si se gana la bomba en el reto anterior.

| Galería | Grupo grande | Con bomba | Objetivo | Con bomba | Pistas con bomba |
|---|---|---|---|---|---|
| 15 | Gana | Gana | Gana | Gana | Gana |
| 18 | Gana | Gana | Gana | Gana | Gana |
| 21 | Gana | Gana | Gana | Gana | Gana |
| 27 | Gana | Gana | Gana | Gana | Gana |
| 33 | Gana | Gana | Gana | Gana | Gana |
| 39 | Pierde | Gana | Gana | Gana | Gana |
| 45 | Gana | Gana | Gana | Gana | Gana |
| 51 | Pierde | Gana | Gana | Gana | Gana |
| 55 | Gana | Pierde | Gana | Gana | Gana |
| 59 | Gana | Gana | Gana | Gana | Gana |
| 63 | Pierde | Pierde | Gana | Gana | Gana |
| 66 | Pierde | Gana | Gana | Gana | Gana |

## Volver con un pico tres grados superior

| Galería | Golpes la primera vez | Golpes al volver |
|---|---|---|
| 1 | 2 | 1 |
| 2 | 6 | 1 |
| 3 | 4 | 1 |
| 4 | 6 | 1 |
| 5 | 7 | 1 |
| 6 | 8 | 1 |
| 7 | 6 | 1 |
| 8 | 7 | 1 |
| 9 · piedra | 15 | 1 |

## Cambios simulados

### A · El guardián. Todo el grupo iluminado vale igual

| Galería 9 · piedra | Antes | Después |
|---|---|---|
| 1 · Azar | 0,5 % | 0 % |
| 2 · Grupo grande | Gana 15 (0) | Gana 15 (0) |
| 2 · Empates al azar | 52 % | 52 % |
| 3 · Objetivo | Gana 12 (1) | Gana 12 (1) |
| 3 · Empates al azar | 26,5 % | 26,5 % |
| 4 · Pistas | Gana 15 (0) | Gana 15 (0) |
| 4 · Cualquier casilla iluminada | 46,5 % | 100 % |
| Pistas al volver con acero lunar | Gana 1 (6) | Gana 1 (6) |

| Galería 9 · hierro | Antes | Después |
|---|---|---|
| 1 · Azar | 100 % | 100 % |
| 2 · Grupo grande | Gana 8 (5) | Gana 8 (5) |
| 2 · Empates al azar | 100 % | 100 % |
| 3 · Objetivo | Gana 5 (2) | Gana 5 (2) |
| 3 · Empates al azar | 100 % | 100 % |
| 4 · Pistas | Gana 8 (5) | Gana 8 (5) |
| 4 · Cualquier casilla iluminada | 100 % | 100 % |
| Pistas al volver con acero lunar | Gana 1 (6) | Gana 1 (6) |

### B · El cargadero. Otra caída de gemas (semilla 6855)

| Galería 12 | Antes | Después |
|---|---|---|
| 1 · Azar | 10 % | 28,5 % |
| 2 · Grupo grande | **Pierde 9** · falta 1 | **Pierde 9** · falta 1 |
| 2 · Empates al azar | 48 % | 8,5 % |
| 3 · Objetivo | **Pierde 9** · falta 1 | Gana 8 (1) |
| 3 · Empates al azar | 0 % | 100 % |
| 4 · Pistas | Gana 7 (2) | Gana 7 (2) |
| 4 · Cualquier casilla iluminada | 100 % | 100 % |
| Pistas al volver con acero lunar | Gana 7 (2) | Gana 7 (2) |

### C · Galería 40. Una jugada más

| Galería 40 | Antes | Después |
|---|---|---|
| 1 · Azar | 20,5 % | 63,5 % |
| 2 · Grupo grande | Gana 10 (2) | Gana 10 (3) |
| 2 · Empates al azar | 100 % | 100 % |
| 3 · Objetivo | **Pierde 12** · falta 11 | **Pierde 13** · falta 2 |
| 3 · Empates al azar | 40 % | 77,5 % |
| 4 · Pistas | Gana 10 (2) | Gana 10 (3) |
| 4 · Cualquier casilla iluminada | 100 % | 100 % |
| Pistas al volver con acero lunar | Gana 3 (9) | Gana 3 (10) |

### El cargadero con otras caídas

Mismo mapa y mismas jugadas con las semillas 6854 a 6913. Las pistas ganan en 58 de 60. Tocar siempre junto al hierro, con los empates al azar, gana siempre en 42, al menos la mitad de las veces en 56 y nunca en 2 (6854, 6910).

## Acciones para reproducir

Fila y columna de cada toque desde el tablero inicial. `VER=12:objetivo node fuente/tests/perfiles-valle.cjs` dibuja cada paso.

| Galería | 2 · Grupo grande | 3 · Objetivo | 4 · Pistas |
|---|---|---|---|
| 1 | f1c1 f5c4 | f1c1 f5c4 | f1c1 f5c4 |
| 2 | f4c4 f1c4 f3c4 f2c4 f1c3 f2c5 | f4c4 f1c4 f3c4 f2c4 f3c4 f1c2 | f4c4 f1c4 f3c4 f2c4 f1c3 f2c5 |
| 3 | f1c5 f1c3 f1c3 f1c4 f1c3 | f1c5 f5c4 f2c5 f2c4 | f1c5 f5c4 f2c5 f2c4 |
| 4 | f1c5 f3c1 f1c4 f3c1 f1c3 f4c2 f4c1 f2c4 | f1c5 f3c1 f4c2 f2c3 f3c2 f3c4 | f1c5 f3c1 f4c2 f2c3 f3c2 f3c4 |
| 5 | f1c6 f1c5 f2c1 f1c1 f1c3 f1c1 f3c3 | f1c6 f1c5 f2c1 f1c1 f1c3 f1c1 f5c2 | f1c6 f1c5 f2c1 f1c1 f1c3 f1c1 f3c3 |
| 6 | f4c6 f6c3 f1c3 f1c3 f2c3 f1c1 f3c3 f1c3 f2c1 | f4c6 f6c3 f1c3 f1c3 f2c3 f3c3 f3c1 f5c3 | f4c6 f6c3 f1c3 f1c3 f2c3 f3c3 f3c1 f5c3 |
| 7 | f5c4 f1c1 f1c2 f1c2 f4c1 f3c4 | f5c4 f2c5 f1c4 f2c4 f4c1 f2c4 | f5c4 f1c1 f1c2 f1c2 f4c1 f3c4 |
| 8 | f1c3 f5c3 f1c1 f2c1 f3c3 f1c1 f1c1 | f1c3 f5c3 f1c1 f3c3 f3c4 f4c4 f1c3 | f1c3 f5c3 f1c1 f2c1 f3c3 f1c1 f1c1 |
| 9 · piedra | f1c1 f1c1 f6c2 f6c2 f4c4 f1c3 f1c3 f1c3 f2c3 f1c1 f1c3 f4c3 f2c4 f3c3 f2c4 | f1c1 f6c2 f1c2 f1c3 f2c2 f2c1 f1c3 f3c3 f2c3 f4c3 f1c5 f3c4 | f1c1 f1c1 f6c2 f6c2 f4c4 f1c3 f1c3 f1c3 f2c3 f1c1 f1c3 f4c3 f2c4 f3c3 f2c4 |
| 9 · hierro | f1c1 f1c1 f6c2 f6c2 f1c3 f4c3 f2c2 f3c3 | f1c1 f6c2 f1c3 f2c5 f2c2 | f1c1 f1c1 f6c2 f6c2 f1c3 f4c3 f2c2 f3c3 |
| 7 · regreso con hierro | f5c4 f2c5 | f5c4 f1c3 | f5c4 f2c5 |
| 10 | f3c3 f2c2 | f3c3 f2c2 | f4c3 f2c2 |
| 11 | f2c1 f1c2 f1c1 f4c1 f1c1 f3c1 f1c2 | f2c1 f1c2 f1c1 f1c3 f1c4 f1c1 | f2c1 f4c2 f4c3 f4c2 |
| 12 | f3c5 f3c5 f2c5 f3c1 f2c3 f3c3 f3c3 f3c5 f3c5 | f3c5 f3c5 f3c1 f2c3 f5c1 f1c1 f2c4 f1c3 f1c5 | f1c4 f3c5 f3c5 f3c1 f2c1 f5c1 f4c1 |
| 13 | f1c3 f1c4 f2c4 f3c1 f3c3 f1c3 f3c3 f1c4 f1c5 f3c5 | f1c3 f1c4 f1c2 f3c1 f3c3 f4c4 f5c4 f3c5 | f1c3 f3c1 f1c4 f2c3 f4c4 f6c5 |
| 14 | f3c3 f5c3 f1c1 f2c1 f4c3 f6c3 f3c1 | f3c3 f5c3 f1c1 f2c1 f4c3 f4c4 | f3c3 f5c3 f1c1 f2c1 f4c3 f6c3 f3c1 |
| 15 | f3c5 f4c5 f1c6 f2c6 f1c5 f2c1 f3c2 f3c1 | f3c5 f4c5 f1c6 f2c6 f2c1 f4c2 f1c2 f1c1 | f3c5 f4c5 f1c6 f2c6 f1c5 f2c1 f3c2 f3c1 |
| 16 | f2c3 f3c3 f2c2 f3c2 f1c3 f3c3 f3c3 f5c3 f1c4 | f2c3 f3c3 f2c2 f3c2 f1c3 f1c4 f1c4 f5c1 f5c1 f1c4 | f2c3 f3c3 f2c2 f3c2 f1c3 f3c3 f3c3 f5c3 f1c4 |
| 17 | f1c2 f2c2 f1c1 f1c3 f1c3 f3c3 f3c3 f6c3 f2c3 | f1c2 f2c2 f4c1 f4c2 f4c1 f4c3 f5c6 f1c5 f1c5 f2c2 f4c2 | f1c2 f2c2 f1c1 f1c3 f1c3 f3c3 f3c3 f6c3 f2c3 |
| 18 | f1c4 f2c4 f1c4 f3c4 f1c6 f1c5 f5c5 f1c5 f3c6 f1c5 f3c3 | f1c4 f2c4 f1c4 f3c4 f1c6 f1c5 f5c5 f4c3 f3c3 f3c3 f2c5 | f1c4 f2c4 f1c4 f3c4 f1c6 f1c5 f5c5 f1c5 f3c6 f1c5 f3c3 |
| 19 | f1c3 f4c3 f1c2 f1c1 f1c1 f3c2 f4c2 f2c1 | f1c3 f4c3 f1c2 f1c1 f3c4 f1c3 | f1c3 f4c3 f1c2 f1c1 f1c1 f3c2 f4c2 f2c1 |
| 20 | f2c2 f6c2 f1c1 f1c1 f1c4 f2c4 f4c1 f4c1 | f2c2 f6c2 f1c1 f1c4 f2c4 f1c5 f3c4 f4c1 | f2c1 f4c5 f2c2 f1c2 f3c5 |
| 21 | f4c4 f6c4 f3c2 f4c2 f1c2 | f1c3 f2c3 f1c3 f5c1 f1c1 f1c1 f1c1 | f1c3 f5c1 f1c2 f2c3 f1c3 f1c3 f1c3 |
| 22 | f4c2 f6c2 f2c4 f6c4 | f4c2 f6c2 f2c4 f6c4 | f4c6 f2c4 f4c5 f4c2 f6c4 f3c3 |
| 23 | f3c5 f4c5 f2c1 f6c1 f4c3 f1c4 f2c4 f1c3 f4c3 f3c3 | f3c5 f4c5 f2c1 f4c3 f2c1 f2c1 f4c1 f4c1 f3c6 | f3c5 f4c5 f2c1 f6c1 f4c3 f1c4 f2c4 f1c3 f4c3 f3c3 |
| 24 | f1c4 f3c4 f1c3 f1c3 f1c1 f2c1 f1c3 f3c3 | f1c4 f3c4 f2c3 f1c2 f5c4 f2c5 f5c5 f1c2 | f1c4 f1c3 f5c4 f3c3 f1c5 f4c5 f1c1 |
| 25 | f3c1 f6c1 f1c4 f1c3 f2c6 f3c2 f3c4 f2c2 f3c2 | f3c1 f6c1 f1c4 f1c3 f2c6 f3c2 f3c4 f5c6 | f3c1 f2c6 f3c3 f5c6 f6c1 f3c1 f3c4 |
| 26 | f1c2 f5c2 f1c2 f1c2 f1c2 f1c3 f3c3 f1c5 f1c4 f1c4 | f1c2 f5c2 f1c2 f1c4 f2c2 f2c2 f1c1 f4c2 f2c5 f1c5 | f1c2 f5c2 f1c2 f1c2 f1c2 f1c3 f3c3 f1c5 f1c4 f1c4 |
| 27 | f1c4 f4c4 f1c1 f2c1 f3c4 f3c4 f1c1 f1c4 f1c5 | f1c4 f4c4 f3c3 f6c4 f3c5 | f1c4 f1c3 f4c4 f2c3 f4c1 f1c1 f3c1 |
| 28 | f5c4 f3c2 f1c5 f4c5 f4c4 f5c4 f3c2 f2c2 f3c2 f2c1 | f5c4 f3c2 f4c5 f3c5 f5c5 f2c2 f1c2 f6c1 f1c4 f5c2 | f5c4 f4c6 f4c5 f4c1 f1c5 f3c2 f1c2 |
| 29 | f2c3 f4c3 f2c3 f3c3 f2c1 f2c1 f1c1 f3c1 f1c4 | f2c3 f4c3 f2c3 f3c3 f2c1 f3c1 f3c2 f1c4 | f2c3 f4c3 f2c3 f3c3 f2c1 f2c1 f1c1 f3c1 f1c4 |
| 30 | f5c2 f6c2 f1c4 f2c4 f2c1 f2c1 f4c4 f5c3 f1c2 | f2c6 f1c2 f1c2 f1c5 f1c2 f1c4 f3c4 | f2c6 f1c2 f1c2 f1c5 f1c2 f1c4 f3c4 |
| 31 | f2c4 f3c2 f5c2 f1c2 f1c2 f1c5 f2c5 f6c3 f1c3 f1c4 | f2c4 f3c2 f5c2 f2c5 f2c6 f2c5 f1c5 f4c5 f5c5 f5c3 | f2c4 f3c2 f5c2 f4c5 f3c6 f4c1 f4c5 f6c3 |
| 32 | f1c2 f1c3 f2c3 f3c6 f3c4 f4c2 f2c2 f5c5 f4c6 | f1c2 f1c3 f1c1 f2c3 f3c1 f1c5 | f1c2 f1c3 f1c1 f3c1 f3c3 f2c4 f3c1 |
| 33 | f1c5 f5c5 f3c1 f3c1 f1c3 f4c5 f1c3 f1c2 f1c3 | f1c5 f5c5 f3c1 f3c1 f1c3 f4c5 f1c3 f1c2 f1c5 | f1c5 f5c5 f3c1 f3c1 f1c3 f4c5 f1c3 f1c2 f1c3 |
| 34 | f5c4 f6c4 f1c6 f2c5 f3c5 f5c2 f1c1 f2c1 f1c2 f1c1 f2c1 | f5c4 f6c4 f1c6 f2c5 f3c5 f5c2 f6c3 f4c5 | f3c2 f4c3 f3c5 f4c6 f3c5 f4c4 f5c4 |
| 35 | f4c2 f4c2 f2c2 f5c2 f2c4 f6c4 | f1c6 f6c4 f4c2 f4c2 f1c3 f1c3 f2c1 | f1c6 f6c4 f4c2 f4c2 f1c3 f1c3 f2c1 |
| 36 | f1c1 f4c1 f1c5 f2c5 f1c4 f1c4 f1c3 f1c3 f1c3 f3c3 f1c4 f4c4 | f1c1 f4c1 f1c5 f2c5 f1c4 f1c4 f1c3 f1c3 f1c3 f3c3 f1c4 f4c4 | f1c1 f4c1 f1c5 f2c5 f1c4 f1c4 f1c3 f1c3 f1c3 f3c3 f1c4 f4c4 |
| 37 | f4c3 f5c3 f2c5 f2c5 f3c5 f4c1 f3c2 f3c1 f6c1 f1c2 f1c2 | f1c4 f2c4 f3c1 f1c2 f1c2 f4c3 f5c3 f2c3 f6c1 f2c5 f3c5 | f1c4 f3c1 f2c4 f1c1 f2c2 f1c1 f1c4 f3c4 f3c4 f4c1 f5c1 |
| 38 | f5c1 f5c1 f1c2 f1c1 f1c2 f1c2 f6c1 f1c1 f1c3 f1c3 f2c2 f2c2 f2c4 | f5c1 f5c1 f1c2 f1c1 f6c1 f2c2 f3c3 f3c2 f3c4 f3c3 f5c4 | f3c3 f4c1 f4c4 f5c4 f5c1 f2c1 f2c2 f3c3 |
| 39 | f1c2 f1c5 f1c3 f4c5 f1c5 f1c6 f1c2 f2c3 f1c2 f2c1 f1c1 | f1c2 f1c3 f5c4 f4c5 f1c6 f2c6 f1c5 | f1c2 f1c3 f5c4 f4c5 f1c6 f1c5 f4c5 f2c4 |
| 40 | f5c1 f6c1 f1c1 f1c1 f2c2 f3c3 f3c5 f4c5 f1c5 f3c3 | f5c1 f6c1 f1c1 f1c4 f3c2 f3c4 f1c2 f1c5 f3c5 f4c3 f1c4 f2c2 | f5c1 f6c1 f1c1 f1c1 f2c2 f3c3 f3c5 f4c5 f1c5 f3c3 |
| 41 | f5c4 f3c1 f2c1 f3c1 f3c3 f1c4 f1c4 f1c5 f2c5 f2c4 f2c2 f2c2 f2c2 f2c2 | f5c4 f3c1 f2c1 f3c1 f3c2 f3c6 f2c6 f3c5 f3c3 f3c4 f4c5 | f3c1 f3c6 f5c4 f2c1 f4c1 f5c2 f4c3 f4c4 f2c4 |
| 42 | f5c2 f4c2 f5c2 f1c1 f1c1 f1c1 f1c1 f1c4 f1c4 f1c5 f3c3 | f2c2 f1c1 f3c1 f2c2 f1c2 f4c2 f1c2 f1c2 f1c1 f1c1 f3c1 | f2c2 f1c1 f3c1 f2c2 f1c2 f4c2 f1c2 f5c2 f5c1 f1c2 |
| 43 | f1c2 f1c2 f1c2 f3c2 f2c3 f3c3 f4c3 f2c5 f5c5 f3c4 | f1c2 f1c2 f1c2 f3c2 f2c3 f3c3 f4c3 f2c5 f5c5 f3c4 | f1c2 f1c2 f1c2 f3c2 f2c3 f3c3 f4c3 f2c5 f5c5 f3c4 |
| 44 | f2c1 f2c2 f5c2 f2c1 f1c2 f1c2 f2c3 f4c4 f6c4 f2c3 f3c3 f1c3 f2c3 f3c3 | f2c1 f2c2 f1c5 f1c5 f1c4 f2c5 f2c4 f3c4 f2c2 f4c2 f5c5 | f2c1 f2c2 f4c2 f1c5 f4c5 f5c6 f4c4 f5c4 f5c3 |
| 45 | f5c2 f6c2 f1c4 f2c4 f1c2 f1c1 f1c1 f1c2 f3c2 f4c1 f4c1 f1c5 | f5c2 f6c2 f1c4 f2c4 f1c2 f1c1 f4c1 f2c3 f4c5 | f5c2 f6c2 f1c4 f2c4 f1c2 f1c1 f1c1 f1c2 f3c2 f4c1 f4c1 f1c5 |
| 46 | f1c3 f1c4 f4c4 f3c1 f4c2 f1c1 f2c1 f4c2 f6c2 f1c2 | f1c3 f5c2 f2c2 f4c2 f6c4 f4c3 f1c3 | f1c3 f5c2 f2c2 f6c4 f1c3 f4c2 f1c3 |
| 47 | f4c2 f1c3 f5c4 f5c3 f2c5 f3c5 f4c5 f6c5 f1c4 f1c4 f2c4 f2c4 f2c4 f1c4 f1c6 | f4c2 f1c3 f5c4 f5c3 f2c5 f3c5 f4c5 f4c4 f5c4 f2c2 f1c2 f3c2 f3c1 f5c2 | f4c2 f5c1 f1c3 f4c5 f5c6 f1c6 f5c4 f4c4 f5c2 f3c1 f4c2 |
| 48 | f4c4 f6c4 f1c4 f1c5 f1c5 f1c4 f1c4 f1c3 f4c3 f2c5 f4c5 | f4c4 f6c4 f1c4 f1c5 f1c5 f4c4 f1c3 f3c3 f1c3 f4c3 f3c2 f5c5 | f4c4 f6c4 f1c4 f1c5 f1c5 f1c4 f1c4 f1c3 f4c3 f2c5 f4c5 |
| 7 · regreso con diamante | f5c4 | f5c4 | f5c4 |
| 49 | f3c2 f1c4 f1c3 f4c3 | f3c2 f4c4 | f3c2 f4c4 |
| 50 | f4c3 f3c2 f5c2 f1c1 f4c1 | f4c3 f3c2 f1c3 | f4c3 f3c2 f1c3 |
| 51 | f1c2 f1c1 f3c1 f1c4 f2c6 f3c6 f1c6 | f1c2 f1c1 f1c4 f3c5 f2c4 | f3c5 f5c1 f4c1 f1c3 |
| 52 | f1c6 f1c4 f1c3 f1c3 f1c4 f1c2 f1c6 f2c5 f3c5 | f1c6 f1c4 f1c3 f1c5 f3c2 f5c3 | f6c3 f1c3 f4c2 f2c2 f3c2 f1c4 f3c4 |
| 53 | f1c1 f2c1 f1c1 f2c1 f3c3 f2c1 f1c1 f4c1 f2c2 | f1c1 f2c1 f3c1 f2c2 f2c3 f5c3 | f4c3 f1c3 f3c1 f6c1 f3c6 f1c1 |
| 54 | f5c2 f5c2 f4c4 f6c4 f3c1 f5c1 f4c1 f4c1 f2c5 | f5c2 f5c2 f1c1 f1c1 f2c5 f1c5 | f3c4 f5c2 f1c1 f1c1 f1c5 f5c2 f2c3 |
| 55 | f4c1 f5c2 f2c3 f4c4 f5c3 f3c1 f1c2 f1c4 | f4c1 f2c2 f2c3 f3c4 f1c5 | f4c1 f2c2 f2c4 f2c3 f1c4 f3c3 f4c3 f6c3 |
| 56 | f4c1 f3c3 f5c3 f3c4 f5c4 f1c4 f1c3 f2c4 f1c3 f1c3 | f4c1 f3c3 f5c3 f3c4 f1c3 f1c2 f4c5 f3c5 | f3c3 f4c1 f3c2 f5c2 f2c3 f4c3 f1c4 |
| 57 | f3c2 f4c2 f1c3 f2c3 f2c1 f3c1 f3c4 | f3c2 f4c2 f1c5 | f3c2 f4c2 f1c5 |
| 58 | f3c2 f3c2 f3c1 f4c1 f4c4 f5c4 f3c1 f5c1 f5c2 f6c2 | f3c2 f3c2 f3c1 f4c3 f1c5 | f3c2 f3c2 f3c1 f4c3 f1c5 |
| 59 | f4c3 f6c3 f1c4 f3c4 f1c3 f3c3 | f4c3 f3c3 f4c4 f1c4 f2c3 f1c3 f1c1 f1c5 f2c2 f1c4 f2c6 | f4c3 f1c3 f4c4 f2c5 f1c2 f2c2 f1c4 f1c6 |
| 60 | f3c3 f6c3 f4c2 f6c2 f2c4 f5c4 f1c4 f4c4 f1c4 f3c4 f1c6 | f3c3 f6c3 f4c2 f2c4 f3c3 f1c4 f3c2 f3c2 f4c2 | f3c3 f3c2 f5c2 f3c1 f2c2 f2c1 f1c1 f1c5 f1c5 f3c5 |
| 61 | f4c1 f3c2 f2c2 f1c2 f1c3 f2c2 f2c4 f1c1 f1c3 f1c2 f1c2 f2c1 f1c5 | f4c1 f3c2 f2c2 f1c2 f1c5 f2c4 f4c6 f5c1 f5c5 | f4c1 f4c6 f5c1 f6c4 f2c1 f3c5 f1c4 f1c3 f1c5 |
| 62 | f1c2 f2c2 f1c4 f4c1 f3c1 f1c3 f2c3 f3c3 f4c2 f1c4 f1c3 f1c3 | f1c2 f1c2 f3c2 f4c1 f2c6 f2c6 f5c5 f2c3 f5c1 f2c2 f4c1 f4c2 | f1c2 f2c2 f4c1 f2c3 f4c3 f3c4 f5c4 f1c5 f4c1 |
| 63 | f1c3 f2c1 f3c2 f3c2 f1c3 f1c2 f2c2 f1c3 f2c3 f1c6 f2c3 f1c4 | f1c3 f2c1 f3c2 f3c2 f1c3 f1c2 f5c2 f5c5 f5c3 f5c3 | f1c3 f4c2 f3c2 f5c5 f1c5 f2c1 f6c2 |
| 64 | f4c6 f1c6 f1c4 f1c6 f2c6 f1c5 f1c3 f1c4 f1c4 f1c3 f2c6 | f4c6 f1c6 f1c4 f5c5 f1c6 f1c5 f1c3 f3c3 f1c3 f3c3 f4c2 | f4c6 f1c6 f5c5 f5c6 f3c3 f1c1 f4c3 f6c6 f3c5 |
| 65 | f3c3 f1c3 f1c3 f2c4 f3c2 f1c3 f1c3 f1c5 f1c4 f1c4 f1c3 f1c3 f3c4 f3c3 f4c3 | f3c3 f1c3 f1c3 f2c4 f3c2 f1c3 f1c4 f4c2 f4c4 f4c5 f1c2 f2c2 | f3c3 f3c3 f5c2 f5c5 f1c4 f1c4 f2c4 f6c4 f2c2 f3c3 f5c3 f2c2 |
| 66 | f5c6 f1c1 f1c1 f2c1 f2c2 f2c1 f2c2 f3c1 f3c2 f3c1 f4c1 f1c1 f2c3 f2c4 f3c4 f1c6 | f5c6 f1c1 f1c1 f2c1 f2c2 f2c1 f1c6 f4c2 f4c2 f6c2 f1c5 f1c5 f1c4 f1c2 f1c3 | f5c6 f1c1 f1c1 f2c1 f2c2 f2c3 f4c2 f1c6 f2c4 f6c1 f4c2 f4c1 f3c4 f3c5 |
| 67 | f5c4 f1c1 f1c1 | f5c4 f1c5 f4c1 | f5c4 f1c1 f1c1 |
