// Cada estación guarda su diamante tras tres retos distintos: unas tablas o
// una serie, un pedido de Tomás y un tiro de Inés. Crecen a lo largo del
// viaje. S.north.stop cuenta los resueltos, así que salir no pierde ninguno.
const stationPreviews=['estacion','estacion3','estacion6'];
const stationShots=200000;
const stationTasks=[
 {task:{target:9,choices:[6,5,4,8]},tools:3,
  plan:['.....','...b.','2H2.2','.....','v....']},
 {task:{pattern:[2,3,2,2,null,2],choices:[1,3,0],answer:3},tools:3,
  plan:['.2...','.B...','2.h.2','.....','....v']},
 {task:{target:15,pick:3,choices:[6,2,7,4,9,8]},tools:4,
  plan:['.2b2.','.....','..2b.','h.2..','..V..']},
 {task:{pattern:[0,1,0,2,0,1,0,null],choices:[1,0,2],answer:2},tools:4,
  plan:['2..b.','.2...','b..2H','.2...','2b...']},
 {task:{target:21,pick:3,choices:[9,3,8,5,7,11]},tools:5,
  plan:['2....','V....','2..v.','.2...','b22h.']},
 {task:{pattern:[2,0,3,3,2,0,null,3,2,0],choices:[2,0,3],answer:3},tools:5,
  plan:['..2v.','.2v.H','2....','b..h2','..b22']}
];
const stopKinds=['task','order','shot'];
const stopsDone=()=>S.north.stop||0;
const atStation=()=>{
 const i=S.north?.diamonds||0;
 return routes[i]&&S.done===routes[i].end?i:-1;
};
function stopMeter(){
 const n=stopsDone();
 return `<div class="rhythm stops" role="img" aria-label="${n} de ${stopKinds.length} retos">
  ${stopKinds.map((_,i)=>`<i class="${i<n?'ok':i===n?'seen':''}"></i>`).join('')}</div>`;
}
function stationClass(){
 const i=atStation();
 if(i<0)return;
 const {task,tools}=stationTasks[i],n=stopsDone();
 if(stopKinds[n]==='order')startOrder(ORDER.random(tools),home,()=>{
  const last=finishStop();
  return {message:last?'La estación te entrega su diamante.':stopText(),art:last?icon('prism'):stopMeter(),action:last?'Ver mi diamante':'Siguiente reto',next:last?home:stationClass};
 },'Volver al valle');
 else if(stopKinds[n]==='shot')startShot(stationShots+i);
 else drawExercise(task,!!task.pattern,'Reto de la estación',n,stopKinds.length,true);
}
const stopText=()=>{
 const left=stopKinds.length-stopsDone();
 return left===1?'Queda un reto para el diamante.':'Quedan '+left+' retos para el diamante.';
};
// Guardar antes de animar. Devuelve si este reto entrega el diamante.
function finishStop(){
 const n=S.north,i=atStation();
 if(i<0)return false;
 n.stop=stopsDone()+1;
 const last=n.stop===stopKinds.length;
 if(last){
  delete n.stop;
  n.diamonds=i+1;n.receipt=true;Object.assign(n.tools,railKit(n.diamonds));
 }
 writeSave();
 return last;
}
function stopOutcome(last){
 outcome({won:true,mind:'logica',title:last?'¡Diamante conseguido!':'¡Reto resuelto!',text:last?'La estación te entrega su diamante.':stopText(),
  art:last?icon('prism'):stopMeter(),action:last?'Ver mi diamante':'Siguiente reto',go:last?home:stationClass,
  ...(last?{}:{other:'Volver al valle',alt:home})});
}
function previewStation(){
 const i=[0,2,5][stationPreviews.indexOf(chapterPreview)];
 Object.assign(S.north,{wheel:true,saw:true,sluice:true,running:true,departed:true,diamonds:i,tools:railKit(i)});
 S.done=routes[i].end;S.grove=groves.length+northWoods.length;
}
// El ejercicio se queda resuelto a la vista antes de la ventana.
async function taskStop(chosen){
 const last=finishStop();
 for(const b of chosen)sparks(b,['#93f5ff','#bde3fd','#fff4ba'],16,1);
 Q('.rhythm').children[0]?.classList.add('ok');
 hint('¡Exacto!');chord([440,554,659]);await sleep(1100);
 course=null;stopOutcome(last);
}
