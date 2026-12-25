// Capítulo III. La primera visita con hierro a la roca del río abre el norte.
// El progreso anterior mantiene los mismos índices y la misma clave.
const firstLoad=gate+1;
const shipments=[
 {title:'El primer lingote',seed:6721,moves:6,colors:3,teach:17,
  map:['.....','..o..','.....','.....','.....'],
  layout:['22112','01122','21010','11022','20211']},
 {title:'Las dos vías',seed:2501,moves:7,colors:3,
  map:['.o...','...o.','..2..','.....','.....']},
 {title:'El cargadero',seed:6869,moves:9,colors:4,
  map:['....o.','.o....','..22..','..22..','......','......']},
 {title:'El último envío',seed:1870,moves:10,colors:4,
  map:['.o....','...o..','..1..o','.1..1.','......','......']}
].map((l,i)=>({...l,haul:l.map.join('').split('o').length-1,loot:[0,i===0?2:i===3?4:3],powers:1,
 tip:'Toca grupos al lado o debajo del hierro.'}));
const wheelCost=shipments.reduce((n,l)=>n+l.haul,0);
chapters.push(...shipments);
const firstForge=chapters.length;
function newNorth(){
 return {iron:0,wheel:false,job:'',tools:{},saw:false,sluice:false,running:false};
}
function previewNorth(){
 Object.assign(S,{done:firstLoad,coins:0,stone:0,wood:0,restored:true,tier:2,bridge:true,stars:true,
  axe:true,paid:true,grove:groves.length,records:{6:6,7:7,8:5},north:newNorth()});
 if([...moonPreviews,...lakePreviews].includes(chapterPreview))return previewMoon();
 if(chapterPreview==='tren'||chapterPreview==='diamante')return previewRail();
 if(chapterPreview==='oficios'){
  S.north.wheel=true;S.done=firstForge;S.coins=12;
 }
}
function findMine(used){
 S.north=newNorth();clearTurn();anticipate('hierro');
 sheet('¡Un pasadizo!',`<p>Antes, ${one(S.records[workshop]||6,'golpe')}. Ahora, <strong>${used}</strong>. Tras la roca hay una mina de hierro.</p>
 ${mainButton('continue','Explorar la mina')}`,home);
 on('#continue',home);
}
function jobProgress(label,n,total,art){
 return `<div class="order">${icon(art)}<span>${label}</span><strong>${n} de ${total}</strong></div>
 <div class="steps" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${i<n?'full':''}"></i>`).join('')}</div>`;
}
const wheelTrack=()=>jobProgress('Hierro',S.north.iron,wheelCost,'ingot');
function northHome(more){
 const n=S.north;
 if(!n.wheel){
  if(S.done<firstForge)return story({...more,kind:'oreCart',kicker:'Capítulo III',title:'La mina de hierro',
   words:'El aserradero está parado. Baja el hierro para reparar su rueda.',
   extra:wheelTrack(),action:S.done===firstLoad?'Bajar el primer lingote':'Jugar la galería '+(S.done+1),start:()=>mine(S.done)});
  return story({kind:'sawmill',kicker:'El aserradero',title:'La rueda del molino',words:'El hierro ya está listo para reforzar el eje.',extra:wheelTrack(),action:'Reparar la rueda',start:fitWheel});
 }
 return jobHome(more);
}
async function fitWheel(){
 const n=S.north;
 if(n.wheel||n.iron<wheelCost)return;
 n.iron-=wheelCost;n.wheel=true;busy=true;writeSave();
 await reveal('.wheel','turned','¡Eje reparado!');
 busy=false;home();
}
function loadWon(g){
 const n=S.north;
 n.iron+=g.L.haul;
 const next=S.done<firstForge;
 clearTurn();
 sheet(next?'¡Carga completa!':'¡Entrega completada!',`${wheelTrack()}
  <p>${icon('i-coin')} +${g.L.loot[1]} de oro</p>
  ${mainButton('continue',next?'Siguiente carga':'Ir al aserradero')}
  ${next?mainButton('valley','Volver al valle','quiet'):''}`,home);
 on('#continue',()=>next?mine(S.done):home());on('#valley',home);
}
function millView(){
 const n=S.north;
 return `<div class="millWorks ${n.job==='forge'?'onSaw':n.job==='wood'?'onWater':''} ${n.wheel?'turned':''} ${n.saw?'toothed':''} ${n.sluice?'flow':''} ${n.running?'running':''}">
  <div class="wheel"></div><div class="workshopSide"></div><div class="channel"></div>
  <div class="millRoof"></div><i class="warmLight"></i>
 </div>`;
}
// Cada lingote recogido conserva la identidad que tenía antes de caer.
// Se ve llegar a la vía y salir antes de actualizar la cuadrícula.
async function landCargo(previous,frames){
 const loads=frames.filter(f=>f.fx?.type==='gold').flatMap(f=>f.cl);
 if(!loads.length)return;
 const arrivals=[];
 for(const load of loads){
  const from=tile(previous.findIndex(c=>c?.id===load.id)),to=tile(load.i);
  if(!from||!to)continue;
  const ingot=from.firstElementChild;
  const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
  from.classList.add('depart');
  if(motion()){
   from.style.zIndex=3;
   const anim=ingot.animate([{translate:'0px 0px'},{translate:'0px '+(b.y-a.y)+'px'}],{duration:285,easing:'ease-in',fill:'forwards'});
   arrivals.push(anim.finished.catch(()=>{}));
  }
 }
 await Promise.all(arrivals);
 chord([523,659,784]);
 for(const load of loads){
  const el=tile(load.i);sparks(el,['#8bd9ff','#fff8e9','#ffbd5b'],20,.96);
  if(motion()){
   flare(el,'#91e8ff',1.33);
   const target=Q('.metric .icon');
   const a=el.getBoundingClientRect(),b=target.getBoundingClientRect();
   const ore=document.createElement('span');
   ore.innerHTML=icon('ingot');ore.className='flight';
   Object.assign(ore.style,{width:a.width+'px',height:a.height+'px',left:a.x+'px',top:a.y+'px'});
   document.body.append(ore);
   const x=b.x-a.x+(b.width-a.width)/2,y=b.y-a.y+(b.height-a.height)/2;
   ore.animate([{translate:'0px 0px',scale:.9},{translate:(x*.35)+'px '+(y*.74)+'px',scale:.98,offset:.49},
    {translate:x+'px '+y+'px',scale:.27}],{duration:420,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>ore.remove();
  }
  el?.classList.add('flash');
 }
 await sleep(motion()?425:175);
 sparks(Q('.metric .icon'),['#ffba61','#ffe79a','#fff3d3'],11,.85);
 root.querySelectorAll('.depart').forEach(el=>{el.firstElementChild.style.visibility='hidden'});
}

// El metal de cada galería forma un diente de la sierra. La enseñanza
// de Inés permanece al volver a las galerías anteriores.
const ironStages=[
 {title:'El corazón del hierro',seed:6831,moves:8,hp:10,colors:3,teach:14,
  map:['......','..22..','.2..2.','.2..2.','.2..2.','..22..'],
  layout:['211221','122211','110022','210021','110022','212211']},
 {title:'El yunque',seed:1074,moves:9,hp:9,colors:3,
  map:['......','.2222.','..22..','..22..','.2222.','......']},
 {title:'Dos vetas',seed:797,moves:11,hp:10,colors:3,
  map:['.2..2.','.2..2.','.2..2.','.2..2.','.2..2.','.2..2.']},
 {title:'El crisol',seed:6371,moves:11,hp:10,colors:4,
  map:['......','2....2','22..22','.2..2.','.2222.','......']},
 {title:'El último diente',seed:6119,moves:12,hp:9,colors:4,
  map:['......','.2..2.','22..22','2....2','22..22','.2..2.']}
].map((l,i)=>({...l,forge:true,loot:[0,i<3?2:3],tip:'Con seis gemas o más creas una bomba.'}));
chapters.push(...ironStages);
