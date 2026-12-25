'use strict';
// Doce planos candidatos para «A un golpe». El juego no lee este archivo:
// los tres elegidos están copiados en latePlans.
// Mismos símbolos que shotPlans en ../olvidado/tiro.js: 2 roca, h y v
// cohetes, b bomba. La mayúscula marca la salida para la pista.
// El orden es el de juego propuesto. validar-ines.cjs lo comprueba.
module.exports=[
 {id:'linea',group:'enseñar',title:'De lado a lado',
  idea:'El cohete recorre toda la fila. La bomba se queda a dos casillas.',
  plan:['.....','...b.','2H2.2','.....','v....']},
 {id:'rombo',group:'enseñar',title:'Las esquinas de la bomba',
  idea:'La bomba alcanza las diagonales cercanas, dos pasos en total.',
  plan:['.....','.2..b','..B2.','.2...','.v...']},
 {id:'mecha',group:'enseñar',title:'Mecha larga',
  idea:'Un cohete enciende una bomba lejana. La bomba no llega hasta él.',
  plan:['.....','...2.','2H..b','...2.','...v.']},
 {id:'chispa',group:'enseñar',title:'La chispa',
  idea:'Una bomba enciende el cohete que tiene cerca.',
  plan:['.2...','.B...','2.h.2','.....','....v']},
 {id:'balcon',group:'anticipar',title:'El balcón',
  idea:'La bomba de abajo rompe tres rocas. El cohete rompe dos y enciende la de arriba.',
  plan:['.2b2.','.....','..2b.','h.2..','..V..']},
 {id:'menos',group:'anticipar',title:'Menos es más',
  idea:'La bomba rompe cuatro. El cohete solo rompe una y enciende esa bomba.',
  plan:['2..b.','.2...','b..2H','.2...','2b...']},
 {id:'cuatro',group:'anticipar',title:'La roca de enfrente',
  idea:'La bomba rompe cuatro rocas, pero la quinta pide empezar lejos.',
  plan:['22...','b..H2','22...','.....','v...h']},
 {id:'rodeo',group:'anticipar',title:'El rodeo',
  idea:'La cadena más larga deja una roca. La corta las rompe todas.',
  plan:['2....','V....','2..v.','.2...','b22h.']},
 {id:'relevo',group:'encadenar',title:'Carrera de relevos',
  idea:'Cada relevo rompe una roca que los demás no alcanzan.',
  plan:['.H2.v','....2','...2.','.h.v2','..2.b']},
 {id:'escalera',group:'encadenar',title:'La escalera',
  idea:'Cada disparo equivocado se queda en un escalón distinto.',
  plan:['.v2..','..B..','.....','2h.v2','.2.2b']},
 {id:'vuelta',group:'encadenar',title:'La vuelta al tablero',
  idea:'La cadena baja por un lado, cruza y sube por el otro.',
  plan:['2..b.','....2','V....','...2b','h2.v2']},
 {id:'serpiente',group:'encadenar',title:'La serpiente',
  idea:'Cinco explosiones seguidas. Hay que seguirlas hasta el final.',
  plan:['..2v.','.2v.H','2....','b..h2','..b22']}
];
// Uno por grupo, para enseñar, anticipar y encadenar.
module.exports.picks=['mecha','cuatro','relevo'];
