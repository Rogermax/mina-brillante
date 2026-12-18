// Un nivel alcanzado se conserva aunque se practique uno inferior. Los
// valores de cada fila son parámetros de los generadores, no multiplicadores.
const Challenges=(()=>{
 const levels={
  parejas:[1,3,6,9,10],ruta:[1,3,5,7,10],cambio:[1,3,5,8,12],
  vel:[1,3,5,8,11],mem:[1,3,5,8,11],calc:[1,3,7,9,11],
  pal:[1,4,6,8,10],tinta:[1,4,5,8,12],serie:[1,3,5,9,13],
  balanza:[1,3,5,7,9],logica:[1,3,5,7,9],reloj:[1,3,5,7,11]
 };
 const prize=[3,4,5,6,8];
 function status(id,record){
  const steps=levels[id];
  // Respetar la dificultad previa. El guardado de la 4.0 usaba decimales.
  const prior=steps.reduce((n,d,i)=>record.d>=d?i+1:n,1);
  const ceiling=Math.max(1,Math.min(5,Math.trunc(record.unlocked||prior)));
  const tier=Math.max(1,Math.min(ceiling,Math.trunc(record.chosen||ceiling)));
  return {ceiling,tier,d:steps[tier-1]};
 }
 const reward=(tier,bonus=0)=>prize[tier-1]+bonus;
 const need=(n,tier)=>tier===5?Math.ceil(n*.8):tier===4?Math.ceil(n*.66):Math.floor(n/2)+1;
 function record(data,id,tier,pass){
  const before=status(id,data).ceiling;
  const up=pass&&tier===before&&before<prize.length;
  data.unlocked=before+Number(up);
  data.chosen=up?tier+1:tier;
  data.d=Math.max(data.d||1,levels[id][data.unlocked-1]);
  return up;
 }
 function summary(id,tier){
  const data={
   parejas:['3 parejas','4 parejas','6 parejas · 2 fallos','6 parejas · 1 fallo','8 parejas · 1 fallo'],
   ruta:['Un rubí en 3 × 3','Un rubí en 4 × 4','Dos rubíes en 4 × 4','Dos rubíes en 5 × 5','Tres rubíes en 5 × 5'],
   cambio:['Suma dos números','Suma tres números','Tres números mayores','Suma cuatro números','Suma cinco números'],
   mem:['3 brotes','4 brotes','5 brotes','6 brotes','8 brotes'],
   calc:['Sumas pequeñas','Dos precios','Tres precios','Precios por kilo','Precios con céntimos'],
   vel:['Sin distracciones','Menos tiempo','Una distracción','Dos distracciones','Cuatro distracciones'],
   pal:['Elige entre tres','Familias y letras','Cuatro opciones','Familias parecidas','Palabras largas'],
   tinta:['Busca la tinta','Más colores cruzados','Botones mezclados','Cambia la regla','Atención a cada regla'],
   serie:['Sumar o restar','También multiplicar','Pasos crecientes','Dos reglas','Series combinadas'],
   balanza:['Dos figuras','Tres figuras','Dos pesadas','Busca la diferencia','Tres pesadas'],
   logica:['Dos personas','Tres personas','Cuatro personas','Puestos intermedios','Cinco personas'],
   reloj:['Horas y cuartos','Minutos exactos','Una rebaja','Repartir la cuenta','Dos rebajas']
  };
  return data[id]?.[tier-1]||['Inicial','Fácil','Intermedio','Avanzado','Experto'][tier-1];
 }
 return {levels,prize,status,reward,need,record,summary};
})();
if(typeof module!=='undefined')module.exports=Challenges;
