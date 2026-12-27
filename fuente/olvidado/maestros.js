// Cada maestro cobra al elegir la clase, una sola vez. El alumno puede
// equivocarse o volver otro día sin perder los aciertos de la lección.
const lessons={
 forge:{name:'Inés',title:'Pico de trueno',kind:'smith',benefit:'Crea bombas',action:'Fabricar la sierra',
  text:'«Te enseñaré a hacer bombas con seis gemas. Así sacaremos metal para la sierra».',
  puzzles:[
   {pattern:[1,0,1,0,1,null],choices:[2,0,1],answer:0},
   {pattern:[1,3,2,1,3,null],choices:[1,0,2],answer:2},
   {pattern:[2,2,3,2,null,3],choices:[2,3,0],answer:2}
  ]},
 wood:{name:'Tomás',title:'Hacha gemela',kind:'logger',benefit:'Encadena cortes',action:'Preparar las vigas',
  text:'«Con un solo golpe sacarás varios troncos. Nos hacen falta vigas para el canal».',
  puzzles:[
   {target:7,choices:[2,3,4,6]},
   {target:11,choices:[5,9,3,6]},
   {target:16,choices:[7,8,11,9]}
  ]}
};
const tuition=12;
let course=null;
function jobHome(more){
 const n=S.north;
 if(n.running)return n.departed?railHome(more):millOpen(more);
 if(n.saw&&n.sluice)return story({kind:'sawmill',kicker:'El último encargo',title:'La puesta en marcha',
  words:'Ya llegan el agua y la madera. Compra aceite para la sierra.',extra:mats(0,12),action:'Abrir el aserradero',start:openMill});
 if(n.job){
  if(!n.tools[n.job])return jobOffer(n.job);
  return n.job==='forge'?forgeOrder(more):woodOrder(more);
 }
 if(n.saw||n.sluice)return jobOffer(n.saw?'wood':'forge');
 chooseMaster();
}
function chooseMaster(){
 show('teachers',`${header('El aserradero')}
 <div class="teachers">
 <div class="eyebrow">Oficios del valle</div>
 <h1>¿Qué mejoras primero?</h1>
 <div class="choice">
 ${Object.entries(lessons).map(([id,l])=>`<button class="mentor ${id==='wood'?'woodcraft':id}" aria-label="${l.name} · ${l.title} · ${l.benefit}" data-job="${id}">
  <span class="portrait"></span><span class="trade"><strong>${id==='forge'?'Pico':'Hacha'}</strong>
  <span>${l.benefit}</span></span></button>`).join('')}
 </div>
 <p>Luego podrás aprender el otro oficio.</p>
 </div>`);
 root.querySelectorAll('[data-job]').forEach(el=>el.onclick=()=>jobOffer(el.dataset.job));
 live('Elige qué mejorar primero. Después podrás aprender el otro oficio.');
}
function jobOffer(id){
 const n=S.north,l=lessons[id],paid=n.job===id,choice=!n.saw&&!n.sluice&&!paid;
 story({kind:l.kind,kicker:l.name+(id==='wood'?' · Leñador':' · Herrera'),title:l.title,
  words:paid?'Tu clase está pagada. Llevas '+n.round+' de 3 aciertos.':l.text,
  action:paid?'Continuar la clase':'Aprender por '+tuition+' de oro',
  other:choice?'Elegir otro oficio':'Volver a jugar',alt:choice?chooseMaster:gallery,
  start:()=>{
   if(n.tools[id]||n.job&&n.job!==id)return;
   if(!paid){
    if(S.coins<tuition)return;
    n.job=id;n.round=0;S.coins-=tuition;writeSave();
   }
   nextExercise();
  }});
}
function exitCourse(){
 if(!course||course.locked)return;
 course=null;home();
}
const beamNumber=k=>`<span class="numberBoard"><i></i><b>${k}</b><i></i></span>`;
function nextExercise(){
 const n=S.north,l=lessons[n.job],task=l.puzzles[n.round],forge=n.job==='forge';
 drawExercise(task,forge,'Clase de '+l.name,n.round,l.puzzles.length);
}
function drawExercise(task,forge,heading,round,total,delivery=false){
 const pick=task.pick||2,few=pick===2?'dos números':'tres números';
 const row=course={task,forge,selected:[],locked:false,delivery};
 const options=task.choices.map((k,i)=>`<button class="answer" data-answer="${i}" aria-label="${forge?ORE.gems[k]:'Tabla de '+k}">
  ${forge?icon('cielo-g'+k):beamNumber(k)}</button>`).join('');
 const puzzle=forge?`<div class="pattern" role="group" aria-label="Serie de gemas">${task.pattern.map(k=>k===null?'<span class="unknown" aria-label="Hueco">?</span>':`<span aria-label="${ORE.gems[k]}">${icon('cielo-g'+k)}</span>`).join('')}</div>`:
  `<div class="measure" aria-label="Suma">${Array.from({length:pick},()=>'<span class="addend">?</span>').join(' + ')} = <strong>${task.target}</strong></div>`;
 resize.disconnect();
 show(forge?'forge':'forest',`${header(heading,true)}
 <div class="study">
 <div class="rhythm" aria-label="Aciertos">${Array.from({length:total},(_,i)=>`<i class="${i<round?'ok':''}"></i>`).join('')}</div>
 <h1>${forge?'¿Qué gema falta?':pick===2?'Elige dos tablas':'Elige tres tablas'}</h1>
 <div class="bench ${forge?'runes'+(task.pattern.length>6?' long':''):'boards'+(task.choices.length>4?' many':'')}">${puzzle}<div class="answers">${options}</div></div>
 <div id="hint"></div></div>`);
 on('#back',exitCourse);hint(forge?'Busca el dibujo que se repite.':'Toca '+few+' que sumen '+task.target+'.');
 for(const el of root.querySelectorAll('.answer'))el.onclick=()=>{if(course===row&&!row.locked)checkAnswer(row,el)};
}
async function checkAnswer(row,el){
 const {task,forge,selected}=row;
 const n=S.north,l=lessons[n.job];
 const value=task.choices[+el.dataset.answer];
 const pick=task.pick||2,few=pick===2?'dos números':'tres números',numbers=()=>selected.map(b=>task.choices[+b.dataset.answer]);
 const paint=()=>{const n=numbers();root.querySelectorAll('.addend').forEach((s,i)=>s.textContent=n[i]??'?')};
 if(selected.includes(el)){
  selected.splice(selected.indexOf(el),1);el.classList.remove('chosen');paint();el.setAttribute('aria-pressed','false');
  hint('Toca '+few+' que sumen '+task.target+'.');return;
 }
 selected.push(el);el.classList.add('chosen');el.setAttribute('aria-pressed','true');
 if(!forge){
  paint();
  if(selected.length<pick){tone(440);hint(selected.length===1?'Elige la segunda tabla.':'Elige la tercera tabla.');return}
 }
 row.locked=true;
 const sum=forge?0:numbers().reduce((a,b)=>a+b,0);
 if(forge?value!==task.answer:sum!==task.target){
  tone(155,.27,.055,0,'triangle',115);
  selected.forEach(b=>b.classList.add('wrong'));
  hint(forge?'Mira el principio y prueba otra gema.':'Suman '+sum+'. Busca la suma '+task.target+'.');
  await sleep(900);
  outcome({title:forge?'Esa no encaja':'Suman '+sum,
   text:forge?'Mira el principio de la serie y prueba otra gema.':'Busca '+(pick===2?'dos':'tres')+' tablas que sumen '+task.target+'.',
   action:'Probar otra vez',go:()=>{
    selected.forEach(b=>{b.classList.remove('chosen','wrong');b.setAttribute('aria-pressed','false')});
    selected.length=0;paint();row.locked=false;
    hint(forge?'Busca el dibujo que se repite.':'Toca '+few+' que sumen '+task.target+'.');
   }});
  return;
 }
 if(forge)Q('.unknown').innerHTML=icon('cielo-g'+value);
 if(row.delivery)return taskStop(selected);
 Q('.rhythm').children[n.round].classList.add('ok');
 const done=++n.round===l.puzzles.length;
 if(done)n.tools[n.job]=true;
 writeSave();
 for(const button of selected)sparks(button,['#ffdb79','#fff8c4','#9cd8ae'],15,.9);
 hint(done?'¡'+l.title+(forge?' conseguido!':' conseguida!'):forge?'¡Encaja en la serie!':'¡Exacto! Suman '+sum+'.');
 chord(done?[349,440,523,659,880]:[440,554,659]);
 await sleep(done?900:1100);
 if(!done){course=null;return nextExercise()}
 outcome({won:true,title:'¡'+l.title+(forge?' conseguido!':' conseguida!'),art:forge?tool(2):tool(2,true),
  text:forge?'Con seis gemas o más crearás una bomba.':'Con un solo golpe sacarás varios troncos.',
  action:'Volver al aserradero',go:()=>{course=null;home()}});
}
function installPart(name,selector,cls,message){
 const n=S.north;
 if(n[name])return;
 n[name]=true;n.job='';n.round=0;
 if(name==='sluice')S.wood-=northWoods.length;
 busy=true;writeSave();
 return reveal(selector,cls,message).then(()=>{busy=false;home()});
}
function openMill(){
 if(!S.north.saw||!S.north.sluice||S.north.running||S.coins<12)return;
 S.coins-=12;
 return installPart('running','.millRoof','running','¡El aserradero vuelve a trabajar!');
}
function millOpen(more){
 story({...more,kind:'sawmill',kicker:'Capítulo III completado',title:'El aserradero',
  words:'La sierra ya corta madera. Cada victoria en la mina enviará una carga en tren.',
  action:'Preparar el tren',start:()=>{S.north.departed=true;writeSave();home()}});
}

const teeth=()=>jobProgress('Dientes de sierra',S.done-firstForge,ironStages.length,'tooth');
const rafters=()=>jobProgress('Vigas del canal',S.wood,northWoods.length,'beam');
function forgeOrder(more){
 const first=S.done===firstForge;
 if(S.done<firstForge+ironStages.length)return story({...more,kind:first?'smith':'oreCart',
  kicker:first?'Inés · Nueva técnica':'Encargo de Inés',title:first?'¡Pico de trueno!':'La sierra',
  words:first?'«Prueba tu pico en la mina. Con el metal haremos una sierra».':'Cada galería te da un diente de sierra.',
  extra:teeth(),action:first?'Probar la bomba':'Jugar la galería '+(S.done+1),start:()=>mine(S.done)});
 story({kind:'sawmill',kicker:'Encargo de Inés',title:'La sierra está lista',extra:teeth(),
  action:'Instalar la sierra',start:()=>installPart('saw','.workshopSide','toothed','¡Sierra instalada!')});
}
function woodOrder(more){
 const first=S.grove===groves.length;
 if(S.grove<groves.length+northWoods.length)return story({...more,kind:first?'logger':'grove',
  kicker:first?'Tomás · Nueva técnica':'Encargo de Tomás',title:first?'¡Hacha gemela!':'El canal',
  words:first?'«Un golpe arrastra los troncos libres que apuntan al mismo lado».':'Despeja un claro para conseguir otra viga.',
  extra:rafters(),action:first?'Probar el hacha':'Ir al claro '+(S.grove+1),start:()=>enterWood()});
 story({kind:'sawmill',kicker:'Encargo de Tomás',title:'El canal del río',extra:rafters(),
  action:'Construir el canal',start:()=>installPart('sluice','.channel','flow','¡Ya corre el agua!')});
}
function orderDelivery(title,progress,coins,action,next){
 sheet(title,`${progress}<p>${icon('i-coin')} +${coins} de oro</p>
  ${mainButton('continue',next?action:'Ir al aserradero')}
  ${next?mainButton('valley','Volver al valle','quiet'):''}`,home);
 on('#continue',next||home);on('#valley',home);
}
function forgeWon(g){
 clearTurn();
 orderDelivery(S.done===firstForge+1?'¡El primer diente!':S.done===firstForge+ironStages.length?'¡Sierra completa!':'¡Otro diente de sierra!',teeth(),g.L.loot[1],'Seguir en la mina',
  S.done<firstForge+ironStages.length?()=>mine(S.done):null);
}
function timberWon(){
 orderDelivery('¡Viga conseguida!',rafters(),2,'Ir al siguiente claro',
  S.wood<northWoods.length?()=>enterWood():null);
}
