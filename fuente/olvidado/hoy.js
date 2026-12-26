// El reto de hoy. Un tablero distinto cada día, igual para toda la familia y
// con las mismas herramientas para todos, da igual por dónde vaya cada uno.
// No se puede perder: se cuentan los golpes. El mensaje para compartir solo
// lleva el resultado y el enlace al juego.
const gameLink='https://rogermax.github.io/mina-brillante/';
night('hoy','El reto de hoy','Un tablero nuevo cada día, igual para toda la familia. Mandas tus golpes por WhatsApp y a ver quién lo hace en menos.',()=>{
 previewPlanStage();
});
function previewPlanStage(){
 S.done=workshop-1;
 for(const c of chapters.slice(0,S.done)){S.stone+=c.loot[0];S.coins+=c.loot[1]}
}
const dayId=(d=new Date())=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const dayDate=id=>new Date(Math.floor(id/10000),Math.floor(id/100)%100-1,id%100,12);
const dayName=id=>dayDate(id).toLocaleDateString('es-ES',{day:'numeric',month:'long'});
const canToday=()=>mejora('hoy')&&!lab&&S.done>=3;
const todayRun=()=>S.today?.day===dayId()?S.today:null;
// Tableros comprobados con fuente/tests/hoy.cjs: Inés los abre en 5 a 12
// golpes. Cada lista tiene un largo primo con siete para que un día de la
// semana los recorra todos antes de repetir.
/*TABLA*/const todaySeeds={s:[2,3,5,7,10,12,13,14,18,19,20,22,28,30,31,38,41,43,48,49,51,54,56,57,60,63,65,70,74,75,79,80,87,88,89,90,91,95,96,99,102,103,105,109,112,113,114,115,116,117,118,119,122,124,126,128,131,132,133,136,138,140,141,142,144,148,149,150,151,155,156,159,160,161,162,163,165,166,168,170,171,172,174,175,177,179,180,182,183],d:[2,4,5,6,10,13,14,15,17,18,19,20,24],h:[1,2,3,4,5,7,8,9,10,13,14,16,17],g:[1,3,4,15,17,19,20,25,27,29,32,34,36]};/*FIN*/
const dayKind=id=>({0:'d',2:'h',4:'g'})[dayDate(id).getDay()]||'s';
function todayStage(id){
 const kind=dayKind(id),list=todaySeeds[kind];
 return {...todayBoard(kind,list[Math.round(Date.UTC(Math.floor(id/10000),Math.floor(id/100)%100-1,id%100)/864e5)%list.length]),daily:id};
}
function todayBoard(kind,salt){
 let s=salt*7919+17>>>0;
 const dice=()=>{s=(Math.imul(s^s>>>15,0x2c1b3c6d)+0x9e3779b9)>>>0;return (s^s>>>13)>>>0;};
 const roll=n=>dice()%n;
 for(let k=0;k<5;k++)dice();
 const base={title:'El reto de hoy',seed:dice()&0x7fffffff,colors:4,moves:40,tip:''};
 if(kind==='h'){
  const map=topography.h[roll(topography.h.length)];
  return {...base,map,haul:map.join('').split('o').length-1,tip:'Baja todo el hierro en pocos golpes.'};
 }
 if(kind==='g'){
  const parcel=roll(4);
  return {...base,map:topography.g[roll(topography.g.length)],parcel,gems:{[parcel]:16},tip:'Recoge '+pluralGem[parcel]+' en pocos golpes.'};
 }
 // Las rocas no se tocan entre sí y dejan libres el techo y el suelo.
 const count=kind==='d'?5:4,spots=[];
 for(let k=0;spots.length<count&&k<200;k++){
  const i=6*(1+roll(4))+roll(6);
  if(spots.every(j=>Math.abs(i%6-j%6)+Math.abs(Math.floor(i/6)-Math.floor(j/6))>1))spots.push(i);
 }
 const cells=Array(36).fill('.');spots.forEach(i=>cells[i]='1');
 return {...base,map:cells.join('').match(/.{6}/g),sum:spots.map(()=>5+roll(4)).sort((a,b)=>a-b),tip:'Junta fuerza y rompe las rocas en pocos golpes.'};
}
let todayPar=null;
function startToday(){
 if(busy||!canToday())return;
 const id=dayId(),stage=todayStage(id);
 game=ORE.create(stage,0);game.index=-2;loadBoard();
}
const canResumeToday=g=>!!g?.L?.daily&&canToday()&&g.L.daily===dayId();
// Inés piensa su partida mientras juegas, igual que en las galerías.
function thinkToday(g){
 if(!g.L.daily)return;
 if(todayPar?.day!==g.L.daily){
  todayPar={day:g.L.daily,g:ORE.create(todayStage(g.L.daily),0)};
 }
 const p=todayPar;
 const step=()=>{if(game!==g||p.g.over)return;if(!busy)stepInes(p.g);setTimeout(step,120)};
 setTimeout(step,200);
}
const stepInes=g=>{if(!g.over&&!ORE.tap(g,ORE.suggest(g)[0]))g.over=true};
function todayTarget(){
 while(!todayPar.g.over)stepInes(todayPar.g);
 return todayPar.g.used;
}
const todayStars=(used,par)=>used<=par?3:used<=par+2?2:1;
function todayText(r){
 const n=todayStars(r.used,r.par);
 return 'Mina Brillante · Reto del '+dayName(r.day)+'\n'+'⭐'.repeat(n)+(r.used<r.par?'👑':'')+' '+one(r.used,'golpe')+'\nInés necesita '+r.par+'. ¿Y tú?\n'+gameLink;
}
function todayWon(){
 const used=game.used,L=game.L,old=S.today?.day===L.daily?S.today:null,first=!old;
 thinkToday(game);
 const par=todayTarget(),better=!first&&used<old.used;
 S.today={day:L.daily,used:first?used:Math.min(used,old.used),par,days:[...new Set([...(S.today?.days||[]),L.daily])].slice(-14)};
 // El primer intento de cada día deja una luciérnaga.
 if(first)keepBook().spent-=1;
 clearTurn();showToday(first?'¡Reto de hoy superado!':better?'¡Mejor marca!':'¡Superado otra vez!',used,first);
}
function weekSuns(){
 const now=dayDate(dayId()),monday=new Date(now);monday.setDate(now.getDate()-(now.getDay()+6)%7);
 const done=S.today?.days||[],n=done.filter(d=>d>=dayId(monday)).length;
 return `<div class="week" role="img" aria-label="${one(n,'día')} de esta semana">${[...'LMXJVSD'].map((l,k)=>{
  const d=new Date(monday);d.setDate(monday.getDate()+k);const id=dayId(d);
  return `<span class="${done.includes(id)?'done':''} ${id===dayId()?'now':''}"><i></i>${l}</span>`}).join('')}</div>`;
}
function showToday(title='El reto de hoy',used=null,gift=false){
 // Si pasa la medianoche jugando, el resultado es del día en que empezó.
 const r=used?S.today:todayRun();
 if(!r)return startToday();
 const n=todayStars(r.used,r.par);
 sheet(title,`<div class="todayStars" role="img" aria-label="${one(n,'estrella')} de 3">${[0,1,2].map(k=>`<i class="${k<n?'won':''}">★</i>`).join('')}</div>
  <p>${used&&used>r.used?'Esta vez, '+one(used,'golpe')+'. ':''}Tu marca de hoy: <strong>${one(r.used,'golpe')}</strong>. Inés: ${r.par}.${gift?'<br>'+icon('glowBug')+' Ganas una luciérnaga.':''}</p>
  ${weekSuns()}
  <a class="primary waButton" id="sendToday" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(todayText(r))}">Enviar por WhatsApp</a>
  <div class="pair">${mainButton('againToday','Mejorar mi marca','quiet')}${mainButton('continue','Volver','quiet')}</div>`,home);
 on('#againToday',startToday);on('#continue',home);
}
function todayChip(){
 if(!canToday())return '';
 const r=todayRun();
 return `<button type="button" class="todayChip ${r?'done':''}" id="today" aria-label="El reto de hoy${r?', '+one(r.used,'golpe'):''}"><i aria-hidden="true"></i>${r?'Hoy: '+one(r.used,'golpe'):'Reto de hoy'}</button>`;
}
