// Cada pieza de la Aurora corresponde a un grado ya ganado. Al recuperar
// una partida antigua no hay que repetir las expediciones anteriores.
const boatWork=[
 {goal:'Abre el camino al viejo astillero.',name:'La vieja goleta',action:'Reparar el casco',title:'¡Casco reparado!',
  detail:'Con la bodega lista podrás llevar bombas en la Aurora.',
  benefit:'Recibes una bomba al empezar el segundo encargo de cada viaje.'},
 {goal:'Traza el rumbo para alzar los mástiles.',name:'Los mástiles',action:'Alzar los mástiles',title:'¡Viento a favor!',
  detail:'Aprovecha la madera para ganar una jugada en el lago.',
  benefit:'Tienes una jugada más en cada tablero de gemas del lago.'},
 {goal:'Enciende la señal para izar las velas.',name:'Las velas',action:'Izar las velas',title:'¡Más alcance!',
  detail:'Usa la fuerza del viento para ampliar las explosiones.',
  benefit:'Tus bombas llegan una casilla más lejos en el lago.'},
 {goal:'Recupera la estrella de la Aurora.',name:'La estrella de proa',action:'Encender la estrella',title:'¡La Aurora navega!',
  detail:'La luz de la estrella te ayudará a abrir los sellos.',
  benefit:'Al llegar a un sello, tu primer grupo de gemas creará una estrella.'}
];
const boatPreviews=['astillero','goleta','senales','bomba','estela'];
function boatPreview(n){
 n.light={count:1,gift:false};
 const [rank,step]=({astillero:[4,4],goleta:[7,4],senales:[6,2],bomba:[7,1],estela:[8,3]})[chapterPreview];
 n.built=rank+works.length;n.step=step;
 if(step===4)n.pending=8;
}
const dockAt=n=>boatWork[n.built-works.length-firstBeacon];
const atDock=n=>n.step===4&&dockAt(n);
const docked=n=>n.step===4&&lakeRank()>=8&&lakeRank()%2===0;
const nextLakeTask=()=>{
 const n=S.lake;
 // Respetar también los planos de la versión anterior guardados justo
 // donde ahora puede tocar una prueba de espejos.
 return n.plan?.logs?'w':n.plan?.stars?'a':n.signal?'m':routeType(lakeIndex());
};
function schooner(){
 const stage=Math.min(4,Math.max(0,lakeRank()-firstBeacon));
 return `<div class="vessel phase${stage}">
  ${['hull','spars','canvas','emblem'].map((cls,j)=>`<div class="${cls} ${j<stage?'fixed':''}"></div>`).join('')}
  <i class="sparkPoint"></i><b class="polaris"></b></div>`;
}
function yardHome(more){
 const n=S.lake,rank=lakeRank(),part=rank-firstBeacon,arrived=n.boatGift;
 const work=boatWork[arrived?part-1:part];
 if(arrived)return story({...more,kind:'shipyard',kicker:'Acero lunar · Grado '+rank,
  title:work.title,words:work.benefit,
  action:part===boatWork.length?'Zarpar':'Seguir el viaje',start:()=>{
   delete n.boatGift;writeSave();goLake();
  }});
 story({...more,kind:'shipyard',kicker:'Astillero · '+(part+1)+' de 4',
  title:work.name,words:work.detail,action:work.action,start:repairShip});
}
async function repairShip(){
 const n=S.lake,part=lakeRank()-firstBeacon;
 if(busy||!atDock(n))return;
 busy=true;
 advanceLight(n);n.boatGift=true;writeSave();
 const el=Q('.vessel'),actions=Q('.actions');
 actions.style.minHeight=actions.offsetHeight+'px';
 const msg=boatWork[part].title;
 actions.innerHTML=`<div class="celebrate">${msg}</div>`;live(msg);
 thud(1);await sleep(220);thud(2);
 el.children[part].classList.add('fixed');
 await sleep(420);sparks(Q('.sparkPoint'),['#ffd674','#ebffe9','#5ce6dc'],40,1.35);
 forgeNote(4);await sleep(1360);busy=false;home();
}
