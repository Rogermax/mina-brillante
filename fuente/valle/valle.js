const $=selector=>document.querySelector(selector);
const V=Valley,KEY=Journey.valleyKey;
const campaignKey=Journey.gameKey,trainURL=Journey.link('index.html?tren=1');
$('.campaignLink').href=Journey.link('index.html');
const trainOpen=()=>Journey.progress(Journey.read(campaignKey),Journey.village(s)).train;
function toLevels(){
 const k=Journey.read(campaignKey).lvl;
 return `<a class="quiet trainLink toLevels" href="${Journey.link('index.html')}">${Number.isInteger(k)?'Volver al nivel '+k:'Volver a los niveles'}</a>`;
}
const ic=(id,clazz='')=>`<svg class="icon ${clazz}" aria-hidden="true" viewBox="0 0 100 100"><use href="#${id}"/></svg>`;
const action=(act,label,cls='primary',v='',attr='')=>`<button class="${cls}" data-do="${act}" data-v="${v}" ${attr}>${label}</button>`;
const amount=(n,plus=false)=>`<span class="amount">${ic('s-r3')}${plus?'+':''}${n}<span class="sr"> materiales</span></span>`;
const frame=(scene,details)=>`<div class="visual">${scene}</div><section class="story">${details}</section>`;
let s=V.create(),storeOK=true,playing;
try{
 const kept=JSON.parse(Journey.storage().getItem(KEY));
 s=V.restore(kept);
 loadRounds(s,kept?.rounds);
 if(rounds.has(kept?.playing))playing=kept.playing;
}catch(e){storeOK=false}
let page='valle',skyView=false,selected=playing??V.next(s),compare=false,lastBuild=-1,bare=false;
const done=i=>s.built.includes(i),won=i=>s.won.includes(i),dug=i=>s.dug.includes(i);
const countRelics=()=>V.finds.filter(f=>dug(f.spot)).length;
const save=()=>{try{Journey.storage().setItem(KEY,JSON.stringify({...s,rounds:packRounds(),playing:rounds.has(selected)?selected:null}));storeOK=true}catch(e){storeOK=false}};
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let noteTimer,ctx;
function note(msg){
 const bar=$('#notice');clearTimeout(noteTimer);bar.hidden=false;bar.textContent=msg;
 noteTimer=setTimeout(()=>{bar.hidden=true},3000);
}
function sound(type){
 if(!s.sound)return;
 try{
  ctx ||= new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume();
  const chords={gem:[494,659],win:[392,494,587,784],rock:[110,73],build:[196,294,392,494,784],tick:[392]};
  (chords[type]||chords.tick).forEach((v,i)=>{
   const t=ctx.currentTime+i*.088,o=ctx.createOscillator(),gain=ctx.createGain(),l=type==='tick'?.15:type==='rock'?.22:.78;
   o.type=type==='rock'?'triangle':'sine';o.frequency.value=v;
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.065,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+l);
   o.connect(gain);gain.connect(ctx.destination);o.start(t);o.stop(t+l+.02);
  });
 }catch(e){}
}
function spark(kind,target){
 if(reduce())return;
 const box=target?.getBoundingClientRect();
 const x=box?box.x+box.width/2:innerWidth/2,y=box?box.y+box.height/2:innerHeight*.42;
 const root=$('#dialog').open?$('#dialog'):$('#fx');
 const at=root===$('#dialog')?root.getBoundingClientRect():{x:0,y:0};
 for(let i=0;i<22;i++){
  const p=document.createElement('i'),theta=Math.random()*Math.PI*2,r=25+Math.random()*(kind==='rock'?72:148);
  p.className=kind==='rock'?'debris':'mote';p.style.left=x-at.x+'px';p.style.top=y-at.y+'px';
  root.appendChild(p);
  const a=Math.sin(theta)*r,b=Math.cos(theta)*r;
  const motion=p.animate([{opacity:0,transform:'scale(.3)'},{offset:.14,opacity:1,transform:`translate(${a*.3}px,${b*.3}px) rotate(45deg)`},
    {opacity:0,transform:`translate(${a}px,${b+(kind==='rock'?50:16)}px) rotate(255deg) scale(.3)`}],{duration:500+Math.random()*490,easing:'ease-out'});
  motion.onfinish=()=>p.remove();
 }
}
function modal(markup){
 const d=$('#dialog');
 d.innerHTML=markup;
 if(!d.open)d.showModal();
 d.scrollTop=0;
}
function hideModal(){$('#dialog').close();sum=null}
function info(){
 modal(`<p class="eyebrow">Mina Brillante · ${window.MINA_WEB}</p><h2 id="modalName">El valle de las estrellas</h2>
  <div class="explain"><p>${ic('s-pico')}<span><b>Excava</b>Toca una veta dorada. Bajo la roca hay tres pruebas que te dan piezas para tus obras.</span></p>
  <p>${ic('s-r3')}<span><b>Construye</b>Usa las piezas y los materiales para restaurar el valle. Cada obra te da una ventaja en los niveles de gemas.</span></p>
  <p>${ic('s-brain')}<span><b>Gana ayudas</b>Un cálculo corto te da pistas y movimientos. No hay reloj ni se pierden vidas en el valle.</span></p>
  ${trainOpen()?`<p>${ic('rail-icon')}<span><b>Viaja en tren</b>Usa las vías y monedas de tus niveles y las señales de Mente para construir el tren y visitar seis estaciones.</span></p>`:''}</div>
  <p class="small">${storeOK&&!Journey.preview?'El valle se guarda en este navegador.':'El valle solo se conserva en esta pestaña.'} Los materiales sirven para las obras y el cielo.</p>
  ${action('close','Seguir jugando')}
  ${action('opinion','Dar mi opinión','quiet')}
  <div class="settingButtons">${action('sound',ic('i-sound')+'Sonido '+(s.sound?'sí':'no'),'quiet','',`aria-pressed="${s.sound}"`)}${action('askReset','Reiniciar valle','quiet')}</div>`);
}
function jump(target,id,sky=false){
 skyView=sky;
 page=target;lastBuild=-1;compare=false;bare=false;
 if(Number.isInteger(id))selected=id;
 else if(page==='valle'&&V.next(s)!==3&&done(selected))selected=V.next(s);
 if(page==='mina'&&selected===3&&!done(2))selected=V.next(s);
 draw();
 window.scrollTo({top:0,behavior:'instant'});
}
function pin(id,label,cls,x,y,icon,locked=false){
 const mine=id==='mine';
 if(mine?s.built.length===3:done(id)){
  return `<button style="left:${x}%;top:${y}%" class="pin restored" data-do="${mine?'mine':'site'}" data-v="${id}" aria-label="${label}${mine?'':', obra terminada'}" title="${label}"><b>${label}</b></button>`;
 }
 return `<button style="left:${x}%;top:${y}%" class="pin ${cls} ${locked?'closed':''}" data-do="${id==='mine'?'mine':'site'}" data-v="${id}" aria-label="${label}" title="${label}">
  <span>${ic(icon)}</span><b>${label}</b></button>`;
}
// Una cortina de luz propia para el cielo que se compra en la cámara.
function aurora(){
 const rays=Array.from({length:195},(_,i)=>{
  const x=i*8-18;
  const y=70+Math.sin(x*.006)*26+Math.sin(x*.0105)*18+Math.sin(x*.017)*5;
  const length=65+Math.cos(i*.081)*30+Math.sin(i*12.23)*25;
  return `<path d="M${x} ${y+14}l${(x-748)*.026} ${-length}" opacity="${.13+Math.cos(i*25.584)*.08}"/>`;
 }).join('');
 const fold="M-25 65Q175 144 319 95T678 60T1072 80T1564 72";
 return `<svg class="aurora" viewBox="0 0 1536 1024" aria-hidden="true">
   <defs>
    <linearGradient id="aLight" x2="1" y2="0"><stop stop-color="#3879ff"/><stop offset=".18" stop-color="#66fbff"/><stop offset=".34" stop-color="#69ffc3"/><stop offset=".48" stop-color="#77ffb7"/><stop offset=".62" stop-color="#3c70ea"/><stop offset=".86" stop-color="#84febd"/><stop offset="1" stop-color="#41caf8"/></linearGradient>
    <linearGradient id="aFade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#060619"/><stop offset=".36" stop-color="#515161"/><stop offset=".78" stop-color="#e7e7e7"/><stop offset="1" stop-color="#363636"/></linearGradient>
    <mask id="aCurtain"><path d="${fold}L1564 -50H-25Z" fill="url(#aFade)"/></mask>
   </defs>
   <path d="M0 -50H1536V200H0Z" mask="url(#aCurtain)" fill="url(#aLight)" opacity=".74"/>
   <path d="${fold}" fill="none" stroke="url(#aLight)" stroke-width="32" opacity=".8" style="filter:blur(11px)"/>
   <path d="${fold}" fill="none" stroke="url(#aLight)" stroke-width="8" opacity=".7" style="filter:blur(5px)"/>
   <g stroke="#99ffd6" stroke-width="8" style="filter:blur(3px)">${rays}</g>
  </svg>`;
}
function valleyPicture(){
 const mapOnly=bare||compare;
 const sky=compare?'clear':s.sky;
 const full=s.built.length===3;
 const art=full&&lastBuild<0?['allUp']:s.built.map(i=>'layer'+i);
 if(full&&lastBuild>=0){art.pop();art.push('allUp')}
 return `<div class="scene landscape ${full?'finished':''} ${mapOnly?'bare':''} ${compare?'old':''} sky-${sky}" role="group" aria-label="Valle con ${compare?0:s.built.length} de 3 obras restauradas">
  <div class="layers">${art.map((v,i)=>`<i class="${v} ${lastBuild>=0&&i===art.length-1?'lightUp':''}"></i>`).join('')}</div>
  ${sky==='aurora'?aurora():''}
  ${sky==='shower'?'<div class="shower">'+Array.from({length:6},(_,i)=>`<i style="--j:${i}"></i>`).join('')+'</div>':''}
  ${!compare&&s.stars.length?starDrawing(s.stars,'signature'):''}
  ${!mapOnly?pin(0,'Puente',selected===0?'hot':'',done(0)?40:34,done(0)?55:40,'i-bridge')+pin(1,'Molino',selected===1?'hot':'',done(1)?80:86,done(1)?67:71,'i-mill',!done(0))+pin(2,'Cúpula',selected===2?'hot':'',done(2)?61:83,done(2)?23:21,'i-lens',!done(0))+pin('mine','Mina','entry',15,71,'s-pico'):''}
  <div class="sceneTools">
   ${s.built.length?action('compare',compare?'Ver ahora':'Ver el inicio','pictureButton','',`aria-pressed="${compare}"`):''}
   ${bare?action('marks','Volver al valle','pictureButton'):!compare?action('bare',ic('i-eye'),'pictureButton eye','',`aria-label="Ampliar el paisaje"`):''}
  </div>
 </div>`;
}
function choice(skip){
 const other=V.sites.filter(q=>q.id!==skip&&!done(q.id));
 if(!other.length)return '';
 return `<div class="choice">${other.map(q=>action('site',ic('i-'+q.key)+`<span><b>${q.name}</b><small>${won(q.id)?'Listo para restaurar':q.id===1?'Excava dos rocas a la vez':'Localiza tesoros ocultos'}</small></span>`+ic('i-more'),'option',q.id)).join('')}</div>`;
}
function priceRow(q){
 return `<div class="needs">
 <span class="${won(q.id)?'got':''}">${ic('i-'+q.icon)}${q.object}${won(q.id)?ic('i-check'):''}</span>
 <span>${amount(q.price)}</span></div>`;
}
// Solo la campaña modifica su saldo y su tren. El valle muestra el estado al regresar.
function trainStatus(){
 const data=Journey.read(campaignKey);
 const coins=Number.isSafeInteger(data?.coins)&&data.coins>=0?data.coins:150;
 return Rail.status({tren:Rail.load(data?.tren),coins});
}
const trainButton=(label='Ir al taller',tone='primary')=>!trainOpen()?'':`<a class="trainLink ${tone}" href="${trainURL}">${ic('rail-icon')}${label}</a>`;
function trainCard(){
 const {r,q,win,gold,mind,workReady}=trainStatus(),station=Rail.zones[q.z];
 const ready=workReady&&(!q.puzzle||Rail.solved(Rail.board(r),r.path));
 const picture=['cobre','jardin','aurora'][Math.floor(q.z/2)];
 const status=win?q.wins===1?'Falta una victoria':`${r.wins} de ${q.wins} victorias`:
  mind?'Te falta '+(mind===1?'una señal':mind+' señales'):gold?(gold===1?'Falta una moneda':'Faltan '+gold+' monedas'):ready?'Todo listo':'Vías por trazar';
 const verb=ready?(q.delivery?'Entregar el pedido':'Montar la pieza'):workReady?'Trazar la vía':
  !r.built?'Construir mi tren':q.delivery?'Ver el pedido':'Continuar mi tren';
 return `<div class="chapter"><p class="eyebrow">${q.delivery?'Línea completa':'Ferrocarril del valle'}</p><b>${r.built} / ${Rail.total}</b></div>
  <div class="rail" role="img" aria-label="${r.built} de ${Rail.total} obras terminadas">${Rail.zones.map((_,z)=>`<i style="background:linear-gradient(to right,#ffe19a ${25*Math.max(0,Math.min(4,r.built-z*4))}%,#5e557a 0)"></i>`).join('')}</div>
  <h1>${station.name}</h1>
  ${r.built?`<a class="trainWindow" href="${Journey.link('index.html?tren=viaje')}" aria-label="Ver todo mi tren y visitar las estaciones">
   ${trainPainting(r,q.z,{compact:true})}
   <span>${ic('i-eye')}Ver mi tren</span>
   </a><div class="trainCaption"><b>${q.label}</b><span>${status}</span></div>`:
  `<div class="valleyStation" style="--postcard:url('fuente/tren/arte/${picture}.webp');--edge:${q.z%2?'100%':'0%'}">
   <div><b>${q.label}</b><span>${status}</span></div>
  </div>`}
  <p class="description">${!r.built&&!r.wins?'Has restaurado el valle. Supera un nivel de gemas para montar las ruedas del tren.':
   win?'Gana vías con cada victoria, también si repites niveles.':
   mind?'Consigue señales superando ejercicios de Mente.':
   gold?'Gana monedas en los niveles de gemas para pagar esta pieza.':q.delivery?q.desc:ready?'Tienes todo lo necesario para añadir una pieza al tren.':'Conecta las dos estaciones para terminar este tramo.'}</p>
  ${trainButton(verb)}
  ${action('site','Personalizar el cielo','quiet',3)}`;
}
function summary(){
 return `<div class="chapter"><p class="eyebrow">Obras del valle</p><b>${s.built.length} / 3</b></div>
 <div class="rail" role="img" aria-label="${s.built.length} de 3 obras terminadas">${[0,1,2].map(i=>`<i class="${s.built.length>i?'lit':''}"></i>`).join('')}</div>`;
}
function telescopeFinish(){
 if(!dug(7))return `<h1>La puerta celeste</h1><p class="description">La lente señala una estrella en el corazón de la mina. La perforadora ya tiene fuerza para abrirla.</p>
  ${action('mine',ic('em-raiz')+'Buscar la cámara','primary',3)}
  ${trainButton('Ver el ferrocarril','quiet')}`;
 return `<h1>Tu propio cielo</h1>
 <p class="description">${s.stars.length?'Tu constelación brilla junto a la luna. Elige el cielo que la acompañará.':countRelics()===3?'Las tres reliquias encajan en el planetario. Ya puedes dibujar en el cielo.':'Elige un cielo para el valle. Con las tres reliquias podrás dibujar una constelación.'}</p>
 <div class="choice">${V.skies.map(k=>action('sky',ic(k.icon)+`<span><b>${k.name}</b></span>`+(s.sky===k.id?ic('i-check'):s.skies.includes(k.id)?'Usar':amount(k.price)),'option',k.id,`aria-pressed="${s.sky===k.id}" ${!s.skies.includes(k.id)&&s.coins<k.price?'disabled':''}`)).join('')}</div>
 ${countRelics()<3?action('mine','Seguir buscando reliquias','quiet'):action('book',s.stars.length?'Ver mi colección':'Visitar el planetario',s.stars.length?'quiet':'primary')}
 ${trainButton('Ir a mi tren','quiet')}`;
}
function home(){
 let html=summary();
 if(compare||bare){
  if(!bare)html+=`<h1>El primer día</h1>
  <p class="description">La vieja mina era la única luz en la ladera.</p>${action('marks','Volver al valle')}`;
 }else if(selected===3){
  if(dug(7)&&!skyView&&trainOpen())html=trainCard();
  else html+=telescopeFinish();
 }else{
  const q=V.sites[selected],blocked=selected!==0&&!done(0);
  html+=`<h1>${q.name}</h1>`;
  if(done(q.id)){
   html+=`<p class="description">${q.after}</p>
   <div class="benefit">${ic('i-check')}<span><b>Ya tienes esta ventaja</b>${Journey.gifts[q.id]}</span></div>
   ${toLevels()}`;
   if(s.built.length===3)html+=action('site',dug(7)?'Personalizar el cielo':'Descubrir la cámara','primary',3);
   else html+=choice(q.id);
  }else if(blocked){
   html+=`<p class="description">Primero necesitas cruzar el río. Repara el puente para llegar hasta aquí.</p><div class="benefit">${ic('em-raiz')}<span><b>Para tus niveles</b>${Journey.gifts[q.id]}</span></div>${action('site','Ver el puente','primary',0)}`;
  }else{
   html+=`<p class="description">${won(q.id)?q.ready:q.intro}</p>
   <div class="benefit">${ic('em-raiz')}<span><b>Para tus niveles</b>${Journey.gifts[q.id]}</span></div>
   ${priceRow(q)}
   ${won(q.id)?action('build','Restaurar por '+amount(q.price),'primary',q.id):
    dug(q.spot)?action('play',ic('s-pico')+(rounds.has(q.id)?'Continuar la prueba':'Jugar la prueba'),'primary',q.id):action('mine',ic('s-pico')+'Excavar para buscar la pieza','primary',q.id)}`;
   if(done(0)&&s.built.length<2)html+=action('site','Ver '+(selected===1?'el observatorio':'el molino'),'textButton',selected===1?2:1);
  }
  if(dug(7)&&done(selected))html+=trainButton('Ir a mi tren','quiet')+action('mine','Explorar la mina','textButton');
 }
 return frame(valleyPicture(),html);
}
// El mapa de roca: las secciones comparten vértices para que toda la pared encaje.
function jagged(i){
 const vertex=(x,y)=>[x*100+(x>0&&x<5?Math.sin(x*11+y*8)*7:0),y*100+(y>0&&y<3?Math.cos(y*13+x*3)*6:0)];
 const x=i%5,y=Math.floor(i/5);
 const quad=[vertex(x,y),vertex(x+1,y),vertex(x+1,y+1),vertex(x,y+1)];
 const edge=t=>t.toFixed(2)+'%';
 const pts=[];
 for(let k=0;k<4;k++){
  const a=quad[k],b=quad[(k+1)%4];
  for(let f of [0,.28,.5,.72]){
   const u=a[0]+(b[0]-a[0])*f,v=a[1]+(b[1]-a[1])*f;
   const shift=f?Math.cos(Math.round(u*7)+Math.round(v*13))*5:0;
   pts.push(edge((u+(k%2?shift:0)-x*100+16)/1.32)+' '+edge((v+(k%2?0:shift)-y*100+16)/1.32));
  }
 }
 return 'polygon('+pts.join(',')+')';
}
const rocks=Array.from({length:15},(_,i)=>jagged(i));
function nextDig(){
 if(!dug(2))return 2;
 if(!won(0))return 2;
 if(!done(0))return null;
 const n=selected!==3&&!done(selected)?selected:V.next(s);
 if(n<3&&won(n))return null;
 if(n===1)return dug(1)?6:1;
 if(n===2)return dug(3)?8:3;
 if(!dug(7))return 7;
 const options=s.dug.length<15?Array.from({length:15},(_,i)=>i).filter(i=>V.mayDig(s,i)):[];
 return options.find(V.findAt)??options[0]??null;
}
function wall(){
 const priority=nextDig();
 const blocks=rocks.map((poly,i)=>{
  const unlocked=dug(i),chance=V.mayDig(s,i),q=V.siteAt(i),treasure=V.findAt(i);
  const x=i%5,y=Math.floor(i/5),main=q||i===7||i===1||i===3;
  const path=priority===i,visible=(done(2)&&!!treasure);
  const style=`--c:${x};--r:${y};--shape:${poly}`;
  if(unlocked&&(!q||won(q.id)))return '';
  const ia=q?(unlocked?'Jugar a '+q.level:'Descubrir '+q.level):i===7?'Abrir la puerta celeste':i===1?'Galería del molino':i===3?'Galería del observatorio':visible?treasure.name:'Excavar roca '+(i+1);
  const key=q?(unlocked?'i-'+q.icon:q.icon==='arch'?'s-pico':'i-'+q.key):i===1?'i-mill':i===3?'i-lens':i===7?'em-raiz':visible?treasure.icon:'s-pico';
  let label='';
  if(unlocked&&q)label='Jugar';
  else if(i===2)label='Excavar';
  else if(i===1||i===3)label=i===1?'Molino':'Cúpula';
  else if(i===7&&chance)label='Abrir';
  return `<div class="block ${unlocked?'empty':''} ${chance?'open':''} ${path?'target':''} ${main?'main':''}" style="${style}">
   ${unlocked?'':'<div class="slate"><i></i></div>'}
   ${chance||unlocked?action('dig',ic(key)+(label?`<span>${label}</span>`:''),'fracture',i,`aria-label="${ia}" title="${ia}"`):visible||i===7&&done(2)?`<span class="reveal">${ic(key)}</span>`:''}
   </div>`;
 }).join('');
 const scene=`<div class="scene cavern" role="group" aria-label="Pared de roca de la mina">
  <div class="strata">${blocks}</div>
 </div>`;
 const q=V.sites[selected]&&!done(selected)?V.sites[selected]:V.sites[V.next(s)];
 let title,desc,btn='';
 if(!dug(2)){
  title='La primera veta';desc='Toca la roca dorada para descubrir la prueba que guarda la piedra del puente.';
 }else if(q&&won(q.id)){
  title=q.object;desc='Ya tienes la pieza y los materiales para la obra. Vuelve al valle cuando quieras.';
  btn=action('site','Volver al valle','primary',q.id);
 }else if(q){
  title=q.id===0?'La veta de rubíes':q.id===1?'Galería oeste':'Galería este';
  desc=dug(q.spot)?'La roca ya está abierta. Supera la prueba para recuperar la pieza.':q.id===1?'Sigue el molino para encontrar su engranaje. Los otros picos también esconden hallazgos.':'Sigue el telescopio para encontrar la lente de cristal. Los otros picos también esconden hallazgos.';
 }else if(!dug(7)){
  title='La puerta celeste';desc='El molino y la cúpula están conectados. Toca la estrella central para abrir la cámara.';
 }else{
  title=s.dug.length===15?'La cámara estelar':'La galería secreta';
  desc=s.dug.length===15?'Has despejado toda la pared y recuperado las tres reliquias.':(s.dug.length===14?'Queda una roca por descubrir.':'Quedan '+(15-s.dug.length)+' rocas por descubrir.')+(countRelics()<3?' El telescopio marca las reliquias que faltan.':' Ya tienes las tres reliquias.');
 }
 if(!btn&&priority!=null)btn=action('dig',ic(dug(priority)?'em-raiz':'s-pico')+(dug(priority)?'Jugar la prueba':priority===7?'Abrir la cámara':priority===1?'Excavar hacia el molino':priority===3?'Excavar hacia la cúpula':'Excavar la roca dorada'),'primary',priority);
 const perks=(done(1)?'<span>'+ic('i-mill')+'Golpe doble</span>':'')+(done(2)?'<span>'+ic('i-lens')+'Tesoros visibles</span>':'');
 const info=`<div class="chapter"><p class="eyebrow">La mina</p><b>${s.dug.length} / 15</b></div>
 <div class="rail"><i style="background:linear-gradient(to right,#ffe19a ${100*s.dug.length/15}%,#38344c 0)"></i></div>
 <h1>${title}</h1>
 <p class="description">${desc}</p>
 ${q&&!won(q.id)?`<div class="prize">${ic('i-'+q.icon)}<span>${q.object}</span>${amount(q.earn,true)}</div>`:''}
 ${perks?`<div class="perks">${perks}</div>`:''}
 ${btn}
 ${q&&done(0)&&s.built.length<2?action('mine',q.id===1?'Ir hacia la cúpula':'Ir hacia el molino','textButton',q.id===1?2:1):''}
 ${V.canProject(s)&&!s.stars.length&&s.coins>=V.planetarium?action('book','Visitar el planetario',btn?'quiet':'primary'):''}
 ${dug(7)&&!btn?trainButton('Continuar en el tren'):''}
 ${dug(7)?action('site','Cambiar el cielo de mi valle','quiet',3):''}`;
 return frame(scene,info);
}
function pick(i,el){
 const q=V.siteAt(i);
 if(dug(i))return q&&launch(q.id);
 const out=V.dig(s,i);
 if(!out)return;
 const marker=$('.fracture[data-v="'+i+'"]')||el;
 spark('rock',marker);sound('rock');
 if(i===1||i===3)selected=i===1?1:2;
 if(q)selected=q.id;
 save();draw();
 if(el?.classList.contains('primary'))window.scrollTo(0,0);
 if(i===7){
  sound('build');selected=3;
  modal(`<div class="chamberTitle"></div><p class="eyebrow">Cámara secreta</p>
  <h2 id="modalName">El astrolabio</h2><p>Ahora puedes elegir el cielo del valle. Las tres obras te ayudarán en los niveles con rocas, oro y guardianes.</p>
  <div class="checkRow">${amount(80,true)}<span>${s.coins} en total</span></div>
  ${toLevels()}
  ${action('site','Elegir mi cielo','quiet',3)}${action('close','Seguir excavando','textButton')}`);
  return;
 }
 if(q){
  modal(`<div class="medal">${ic('i-'+q.icon)}</div><p class="eyebrow">Prueba del valle</p>
    <h2 id="modalName">${q.level}</h2><p>${q.task}</p>${out.coins?`<p class="extra">Golpe doble · ${amount(out.coins,true)}</p>`:''}
    <div class="prize">${ic('i-'+q.icon)}<span>${q.object}</span>${amount(q.earn,true)}</div>
    ${action('play','Jugar','primary',q.id)}${action('close','Más tarde','textButton')}`);
 }else if(out.finds.length){
  const f=out.finds[0];
  modal(`<div class="medal">${ic(f.icon)}</div>
  <p class="eyebrow">Reliquias · ${countRelics()} de 3</p><h2 id="modalName">${f.name}</h2><p>${f.story}</p>
  <div class="checkRow">${amount(out.coins,true)}<span>${out.opened.length===2?'Golpe doble':'Hallazgo'}</span></div>
  ${V.canProject(s)&&!s.stars.length&&s.coins>=V.planetarium?action('book','Visitar el planetario')+action('close','Seguir explorando','textButton'):action('close','Seguir explorando')}`);
 }else note((out.opened.length===2?'Golpe doble · ':'')+'+'+out.coins+' materiales');
}
function book(){
 return frame(`<div class="scene cabinet">
  <div class="display">${V.finds.map((f,i)=>`<div class="stand ${dug(f.spot)?'found':''}">${ic(dug(f.spot)?f.icon:'s-lock')}</div>`).join('')}</div>
 </div>`,
  `<div class="chapter"><p class="eyebrow">Colección</p><b>${countRelics()} / 3</b></div><h1>Las reliquias</h1>
   <p class="description">${countRelics()===3?s.stars.length?'Las tres reliquias dan luz a tu constelación.':'Con las tres piezas puedes encender el planetario.':'Las rocas laterales guardan historias de la montaña. La cúpula revela su ubicación.'}</p>
   <div class="relics">${V.finds.map((f,i)=>`<div>${ic(dug(f.spot)?f.icon:'s-lock')}<span><b>${dug(f.spot)?f.name:'Reliquia '+(i+1)}</b><small>${dug(f.spot)?f.story:['Al oeste de la primera veta.','Al pie de la puerta celeste.','Junto al borde inferior derecho.'][i]}</small></span></div>`).join('')}</div>
   ${planetariumEntry()}`);
}
function draw(){
 const focus=document.activeElement,wasKey=focus?.matches(':focus-visible')&&focus?.dataset.do;
 document.body.dataset.page=page;
 document.body.classList.toggle('viewing',page==='valle'&&bare);
 $('#coins').textContent=s.coins;
 $('#nav').innerHTML=[['valley','Mi valle','i-bridge','valle'],['mine','Excavar','s-pico','mina'],['book','Colección','em-raiz','libro']].map(([a,label,img,p])=>action(a,ic(img)+label,'tab','',`aria-pressed="${page===p||page==='reto'&&p==='mina'||page==='estrellas'&&p==='libro'}"`)).join('')+
  (trainOpen()?`<a class="tab" id="railNav" href="${trainURL}">${ic('rail-icon')}Tren</a>`:'');
 $('#stage').innerHTML=page==='valle'?home():page==='mina'?wall():page==='libro'?book():page==='estrellas'?atelier():challenge();
 if(wasKey&&!$('#dialog').open){
  const prev=[...document.querySelectorAll('button[data-do]')].find(el=>!el.disabled&&el.dataset.do===wasKey&&el.dataset.v===focus.dataset.v);
  (prev||$('.story .primary')||$('#stage button:not(:disabled)'))?.focus({preventScroll:true});
 }
}
function restoreSite(id){
 if(!V.build(s,id))return;
 lastBuild=id;selected=id;save();draw();lastBuild=-1;window.scrollTo(0,0);sound('build');
 spark('build',$('.pin[data-v="'+id+'"]'));
 note(['Puente restaurado · Dos galerías nuevas','Molino en marcha · Golpe doble','Cúpula abierta · Tesoros visibles'][id]);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');
 if(!b||b.disabled)return;
 $('#notice').hidden=true;clearTimeout(noteTimer);
 const a=b.dataset.do,v=b.dataset.v,n=v===''||v==null?undefined:Number(v);
 if($('#dialog').open&&!b.closest('dialog'))return;
 if(b.closest('dialog')&&!['digit','askReset','sound','info','opinion','sendThought','copyThought'].includes(a))hideModal();
 switch(a){
  case 'info':info();break;
  case 'opinion':opinion();break;
  case 'sendThought':shareThought(false);break;
  case 'copyThought':shareThought(true);break;
  case 'sound':s.sound=!s.sound;save();if(s.sound)sound('gem');info();break;
  case 'askReset':modal(`<h2 id="modalName">¿Empezar de nuevo?</h2><p>Se borrarán las obras, los materiales y los hallazgos del valle. Perderás las ventajas de las obras. Conservarás tus niveles, tus mejoras y el tren.</p>
    ${action('close','Conservar el valle')}${action('reset','Reiniciar el valle','quiet')}`);break;
  case 'reset':{const on=s.sound;s=V.create();s.sound=on;rounds.clear();save();jump('valle',0);break}
  case 'valley':jump('valle',V.next(s));break;
  case 'site':jump('valle',n,n===3&&dug(7));break;
  case 'mine':jump('mina',n);break;
  case 'book':jump('libro');break;
  case 'build':restoreSite(n);break;
  case 'edit':if(V.canProject(s)){ink=s.stars.slice();jump('estrellas')}break;
  case 'trace':trace(n);break;
  case 'backStar':ink.pop();draw();break;
  case 'clearStars':ink=[];draw();break;
  case 'project':project();break;
  case 'compare':compare=!compare;draw();break;
  case 'bare':bare=!bare;draw();window.scrollTo(0,0);break;
  case 'marks':compare=bare=false;draw();break;
  case 'dig':pick(n,b);break;
  case 'play':launch(n);break;
  case 'move':move(n);break;
  case 'again':rounds.delete(selected);launch(selected);break;
  case 'hideCards':rounds.get(selected).study=false;save();draw();window.scrollTo(0,0);break;
  case 'help':mind();break;
  case 'digit':digit(n);break;
  case 'sky':if(V.color(s,v)){save();draw();window.scrollTo(0,0);sound('gem');spark('build',$('.landscape'))}break;
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#dialog').open&&(bare||compare)){bare=compare=false;draw()}
});
// Al perder la conexión mientras se instala una versión, la campaña anterior puede
// seguir disponible aunque todavía no haya llegado su nuevo taller.
document.addEventListener('click',async e=>{
 const link=e.target.closest('a.trainLink:not(.toLevels),#railNav,.trainWindow');
 if(!link||navigator.onLine||location.protocol==='file:'||!navigator.serviceWorker?.controller)return;
 e.preventDefault();
 try{
  const cacheName='mina-'+window.MINA_WEB;
  const ready=await caches.match('index.html',{cacheName});
  if(ready){location.assign(link.href);return}
 }catch(e){}
 modal(`<h2 id="modalName">Falta descargar el taller</h2>
  <p>Abre el valle con conexión para terminar la actualización del tren. Mientras tanto puedes seguir jugando en «Niveles».</p>
  ${action('close','Volver al valle')}`);
});
function refreshTrain(){
 if(page==='valle'&&!$('#dialog').open)draw();
}
window.addEventListener('pageshow',e=>{if(e.persisted)refreshTrain()});
window.addEventListener('storage',e=>{if(e.key===campaignKey)refreshTrain()});
$('#dialog').addEventListener('close',()=>{if(!$('#dialog').open)sum=null});
draw();
