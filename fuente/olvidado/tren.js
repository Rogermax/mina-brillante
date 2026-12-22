// El aserradero carga madera por cada victoria. Una estación se cobra una
// sola vez, después de resolver el encargo de su andén.
const firstRail=chapters.length;
const routes=[
 {name:'Estación de Cobre',art:'cobre',jobs:'rhg',
  task:{target:9,choices:[6,5,4,8]}},
 {name:'El viaducto',art:'cobre',jobs:'hrgh',
  task:{pattern:[2,3,2,2,null,2],choices:[1,3,0],answer:3}},
 {name:'La gruta de cristal',art:'jardin',jobs:'rghrg',
  task:{target:15,choices:[6,10,7,9]}},
 {name:'El invernadero',art:'jardin',jobs:'hgrhg',
  task:{pattern:[1,0,2,1,0,null],choices:[2,0,3],answer:2}},
 {name:'El faro del sur',art:'aurora',jobs:'rghgrh',
  task:{target:21,choices:[12,13,9,7]}},
 {name:'La cúpula polar',art:'aurora',jobs:'grhrghr',
  task:{pattern:[3,2,0,null,2,0],choices:[1,2,3],answer:3}}
];
const topography={
 r:[
  ['......','.2..2.','.2..2.','.2..2.','.2222.','......'],
  ['.2..2.','.2..2.','..22..','..22..','.2..2.','.2..2.'],
  ['......','..22..','.2222.','.2222.','..22..','......'],
  ['...2..','.2.2.2','.2...2','2...2.','2.2.2.','..2...'],
  ['2....2','2.22.2','......','......','2.22.2','2....2'],
  ['..2...','..22..','..222.','.222..','..22..','...2..'],
  ['......','.2222.','2....2','2....2','.2222.','......'],
  ['......','2.22.2','.2..2.','.2..2.','2.22.2','......'],
  ['2....2','.....2','.2222.','.2222.','2.....','2....2'],
  ['......','..22..','.2222.','22..22','2....2','.2..2.']
 ],
 h:[
  ['o.....','....o.','..2...','..2.2.','......','......'],
  ['....o.','.o....','..2..o','...2..','......','......'],
  ['..o..o','o.....','..22..','.2..2.','......','......'],
  ['o..o..','.....o','1....1','..11..','......','......'],
  ['.o.o.o','......','.2...2','..2.2.','......','......'],
  ['..o.o.','.o...o','..22..','......','......','......'],
  ['o..o..','..o..o','.2..2.','2....2','......','......'],
  ['.o..o.','o....o','..22..','.2..2.','......','......'],
  ['o.o.o.','.....o','.2.2..','..2.2.','......','......'],
  ['o.o..o','.o..o.','..22..','......','......','......']
 ],
 g:[
  ['......','......','......','......','......','......'],
  ['......','..2...','......','...2..','......','......'],
  ['......','.2..2.','......','......','.2..2.','......'],
  ['......','......','..22..','..22..','......','......'],
  ['......','...2..','..2...','....2.','.2....','......']
 ]
};
const pluralGem=['rubíes','zafiros','esmeraldas','topacios','amatistas'];
function expressStage(station,type,k,seed,moves,target,colors){
 const pool=topography[type],map=pool[k%pool.length];
 const base={rail:true,station,seed,moves,colors,map,loot:[0,0]};
 if(type==='g'){
  const parcel=k%colors;
  return {...base,parcel,gems:{[parcel]:target},title:'Recoge '+pluralGem[parcel],
   tip:'Busca grupos de '+pluralGem[parcel]+'.'};
 }
 if(type==='h')return {...base,haul:map.join('').split('o').length-1,
  title:'Baja el hierro',tip:'Toca grupos al lado o debajo del hierro.'};
 return {...base,forge:true,title:'Rompe las rocas',hp:target,
  tip:'Junta seis gemas y usa la bomba.'};
}
function railKit(n){
 return {forge:true,wood:true,tip:n>=2,carriage:n>=4};
}
// Semilla, jugadas, objetivo y colores en el orden del viaje.
const settings=[
 [30133,10,11,3],[37390,8,0,4],[44006,9,18,3],
 [51036,8,0,4],[59770,10,10,3],[65009,9,21,3],[72073,9,0,4],
 [83812,10,13,4],[86028,9,22,3],[93010,10,0,4],[100072,10,13,3],[107199,9,15,4],
 [114010,10,0,4],[121021,9,17,4],[129029,10,13,4],[135000,11,0,4],[142026,9,16,4],
 [149182,11,15,3],[156003,10,17,4],[163018,12,0,4],[170002,10,16,4],[177195,11,13,3],[184000,13,0,4],
 [191020,10,14,5],[199586,11,15,3],[205004,13,0,4],[212964,11,12,3],[219055,10,13,5],[226012,14,0,4],[233784,11,12,3],
];
const progressByType={r:0,h:0,g:0};
for(const [station,route] of routes.entries()){
 route.first=chapters.length;
 for(const type of route.jobs){
  const index=chapters.length-firstRail;
  const params=settings[index];
  chapters.push(expressStage(station,type,progressByType[type]++,...params));
 }
 route.end=chapters.length;
}

function previewRail(){
 const last=chapterPreview==='diamante',diamonds=last?routes.length:0;
 Object.assign(S.north,{wheel:true,saw:true,sluice:true,running:true,departed:true,diamonds,tools:railKit(diamonds)});
 S.done=last?chapters.length:firstRail;S.grove=groves.length+northWoods.length;
}
const stationArt=i=>'rail stop'+i;
function diamondCount(){
 const count=S.north.diamonds||0;
 return `<div class="stones" role="img" aria-label="${count} de 6 diamantes">
  ${routes.map((_,i)=>icon('prism',i<count?'paid':'empty')).join('')}</div>`;
}
function railMeter(i,animate=false){
 const route=routes[i],n=S.done-route.first,total=route.jobs.length;
 return `<div class="railMeter">
 <div class="road" aria-hidden="true" style="--before:${Math.max(n-1,0)/total};--now:${n/total}">
  <div class="carriage ${animate?'travel':''}">${icon('locomotive')}</div>
 </div>
 <div class="roadText"><span>${route.name}</span><b>${n} de ${total}</b></div>
 </div>`;
}
function railHome(more){
 const n=S.north,i=n.diamonds||0;
 if(S.tier===3)return vaultHome(more);
 if(i===routes.length)return story({...more,kind:'smith',kicker:'La fragua de Inés',title:'Seis diamantes',
  words:'«Con ellos puedo hacerte un pico que atraviese la roca del río de un golpe».',
  extra:diamondCount(),action:'Forjar el pico de diamante',start:makeDiamond});
 if(n.receipt){
  const words=i===2?'Has reforzado la punta del pico. Cada golpe rompe más roca.':
   i===4?'El tren ya trae provisiones. Ganas una jugada en cada galería.':
   i===routes.length-1?'¡Solo falta un diamante para forjar el pico!':
   'El tren ha entregado la madera. Te faltan '+(routes.length-i)+' diamantes para el pico.';
  return story({...more,kind:stationArt(i-1),kicker:routes[i-1].name,
   title:i===1?'¡El primer diamante!':i===2?'¡Pico reforzado!':i===4?'¡Una jugada más!':'¡Otro diamante!',
   words,extra:diamondCount(),action:'Siguiente estación',start:()=>{n.receipt=false;writeSave();home()}});
 }
 const route=routes[i],stop=S.done===route.end;
 if(stop)return story({...more,kind:stationArt(i),kicker:'El tren ha llegado',title:route.name,
  words:'Queda un reto para cobrar el diamante de esta estación.',
  extra:diamondCount(),action:'Resolver el reto',start:stationClass});
 story({...more,kind:stationArt(i),kicker:'Estación '+(i+1)+' de '+routes.length,
  title:i===0&&S.done===firstRail?'El tren del valle':'En marcha',
  words:S.done===firstRail?'Gana tres galerías. En la estación te espera un diamante.':
    'Cada victoria envía madera. Cada estación te da un diamante para el pico.',
  extra:railMeter(i),action:'Jugar la galería '+(S.done+1),start:()=>mine(S.done)});
}
function sendFreight(i){
 const final=S.done===routes[i].end;
 clearTurn();
 sheet(final?'¡Llegamos!':'¡Tablas a bordo!',`${railMeter(i,true)}
 ${mainButton('continue',final?'Entrar en la estación':'Siguiente galería')}
 ${final?'':mainButton('valley','Volver al valle','quiet')}`,home);
 tone(655,.38,.061,0,'sine',712);tone(494,.31,.043,.15,'sine',523);
 on('#continue',()=>final?home():mine(S.done));on('#valley',home);
}
function stationClass(){
 const route=routes[S.north.diamonds||0];
 if(!route||S.done!==route.end)return;
 drawExercise(route.task,!!route.task.pattern,'Reto de la estación',0,1,true);
}
async function stampTicket(){
 const n=S.north,i=n.diamonds||0;
 if(!routes[i]||routes[i].end!==S.done)return;
 n.diamonds=i+1;n.receipt=true;
 Object.assign(n.tools,railKit(n.diamonds));writeSave();
 const jewel=Q('.rhythm');
 jewel.innerHTML=icon('prism');hint('¡Diamante conseguido!');
 sparks(jewel,['#93f5ff','#bde3fd','#fff4ba'],20,1.14);
 chord([392,494,587,784,988]);await sleep(1590);
 course=null;home();
}
async function makeDiamond(){
 if(S.tier===3||S.north.diamonds!==routes.length)return;
 S.tier=3;S.north.receipt=false;writeSave();busy=true;
 Q('.actions').innerHTML=`<div class="celebrate">¡Pico de diamante!</div>`;live('¡Pico de diamante!');
 const gems=Q('.stones');
 if(motion())for(const [i,el] of [...gems.children].entries()){
  el.animate([{translate:'0px'},{translate:((2.5-i)*el.clientWidth)+'px 0px',scale:.4,opacity:0}],
   {duration:565,fill:'forwards',easing:'ease-in'});
 }
 thud(2);await sleep(580);
 gems.innerHTML=tool(3);sparks(gems,['#8ae6ff','#fffcc0','#ffffff'],36,1.6);forgeNote(3);
 await sleep(1450);busy=false;home();
}
function vaultHome(more){
 if(!S.north.secret)return story({...more,kicker:'El valle olvidado',title:'Vuelve al río',
  words:'Hay luz tras la roca. Ábrela de un golpe.',
  extra:`<div class="held">${tool(3)} Pico de diamante</div>`,action:'Romper la roca',start:()=>mine(workshop)});
 story({kind:'vault',kicker:'Capítulo IV completado',title:'La cámara celeste',
  words:'Has recuperado el valle. Tu pico de diamante te acompaña en todas las galerías.',
  action:'Volver a jugar',start:gallery});
}
function findVault(used){
 S.north.secret=true;clearTurn();
 sheet('¡De un solo golpe!',`<div class="prize">${tool(3)}</div>
  <p>Con piedra necesitaste ${one(S.records[workshop]||6,'golpe')}. Con diamante, ${used}. Dentro hay una puerta.</p>
  ${mainButton('continue','Entrar en la cámara')}`,home);
 on('#continue',home);
}
