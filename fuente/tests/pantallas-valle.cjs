'use strict';
// Cada pantalla en un perfil temporal. Las transiciones de una lección no
// deben mover el tablero ni cambiar la posición de las opciones.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 const errors=[];
 // PARTE=1/4 mira solo una cuarta parte de los tamaños, para repartir la prueba.
 const [part,parts]=(process.env.PARTE||'1/1').split('/').map(Number);
 try{
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:'reduce'});
 const ev=fn=>p.evaluate(fn);
 p.on('pageerror',e=>errors.push(e.message));
 // La cabecera debe admitir el álbum y la vuelta a la antigua partida a la vez.
 await p.addInitScript(()=>localStorage.setItem('mina-brillante-v1','{"lvl":201}'));
 await p.goto(url);await ev(()=>document.fonts.ready);
 for(const largeType of [false,true]){
 if(largeType)await p.locator('#fontSize').tap();
 for(const [k,[w,h]] of [[320,568],[360,640],[390,844],[768,1024],[568,320],[667,375],[844,390],[900,561],[1100,740],[1440,900],[360,740],[412,915],[393,675],[375,552],[344,600],[360,532],[320,490],[720,480],[600,450],[980,800]].entries()){
  if(k%parts!==part-1)continue;
  await p.setViewportSize({width:w,height:h});
  const all=await ev(()=>{
   const errors=[];
   const test=(label)=>{
    fit();const rect=s=>Q(s)?.getBoundingClientRect();
    const errs=[];
    // Si algo se sale, el móvil ensancha la página y las demás medidas no lo ven.
    if(innerWidth>screen.width+1)errs.push(['ancho',innerWidth,screen.width]);
    for(const s of ['.bar','h1','.page','.actions','.tray','.under','.info','.goods','.status','#hint','#dialog[open]','dialog .primary','.pager','.pads','.wood','.cards','.order','.steps','.teachers','.choice','.mentor','.trade','.study','.bench','.answers','.measure','.pattern','.answer','.railMeter','.roadText','.stones','.seals','.tokenSky','.starField','.lamps','.optic','.collection','.pages','.found','.summary','#hideGame','#wanted','#cover','#rangeGoal','#shotAction','.client','.slots','.kit','#orderAction','.planStrip','.todayChip','.week','.plans','.faces','.dream','#inviteShot','#inviteHide','#journal','#classic','.mosaic','.challenge','#photoCount','.gemPicks','.tableGrid','#tableHint','.clue','.slotsRow','.letters','#wordHint','#myTurn','.chests','#chestText','#direction','#colShot','#rowShot','.chart .pair','#chartCount']){
     const el=Q(s);if(!el)continue;
     const r=rect(s);if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)errs.push([s,Math.round(r.top),Math.round(r.bottom),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
    }
    if(rect('#hint')){
     const hintField=Q('#hint'),initial=hintField.textContent,hh=hintField.clientHeight;
     for(const s of ['¡Golpe doble! Busca otra roca cercana.','Golpea la roca tocando un grupo de gemas.','¡Bien! Toca otro grupo de dos o más.','Junto a una roca, el golpe vale el doble.','¡El pico de piedra golpea el triple!','¡Rompe la coraza con tu pico de hierro!','Toca el cohete para barrer una línea.','Son distintos. Recuerda dónde están.','Cada cohete que lances da 2 jugadas.','Lanza el cohete para ganar 2 jugadas.','¡Derrumbe! 11 rocas de un golpe.','Mira el orden de los 3 golpes.','Busca su pareja.','Toca la bomba para romper lo que la rodea.','Un golpe une las flechas libres del mismo sentido.','Mira el principio y prueba otra gema.','Toca la estrella. Se llevará un color entero.','Sin salida. Vuelve al último cruce.']){
      hintField.textContent=s;
      if(Math.abs(hintField.clientHeight-hh)>2){errs.push(['jump',hh,hintField.clientHeight,s.slice(0,8)]);break}
     }
     hintField.textContent=initial;
    }
    const a=rect('.info'),t=rect('.tray'),u=rect('.under'),b=rect('.bar');
    if(a&&t&&(b.bottom>a.top+1||a.bottom>u.top+1||a.right>t.left+1&&a.bottom>t.top+1||t.width<211))errs.push(['board',Math.round(a.top),t.width,Math.round(t.top-a.bottom)]);
    if(rect('.waitingBug')&&rect('.metric').right>=rect('.waitingBug').left-2)errs.push(['lights']);
    if(rect('.collection')){
     for(const btn of root.querySelectorAll('.pageStamp')){
      const r=btn.getBoundingClientRect();
      if(r.height<44||btn.clientHeight<btn.scrollHeight-1&&btn.querySelector('.caption').offsetHeight>=r.height)errs.push(['stamp',r.height]);
     }
    }
    if(rect('.page')&&rect('.page').top<b.bottom-1)errs.push(['page']);
    // El plan se abre siempre desde el paisaje y deja sitio para leer un encargo.
    if(rect('.planStrip')&&(rect('.planStrip').top<b.bottom-1||rect('.planStrip').bottom>rect('.page').top+1&&rect('.planStrip').right>rect('.page').left+1))errs.push(['strip']);
    if(rect('.todayChip')&&(rect('.todayChip').top<b.bottom-1||rect('.todayChip').bottom>rect('.planStrip').top+1&&rect('.todayChip').left<rect('.planStrip').right))errs.push(['today']);
    if(rect('.trailBox')&&rect('.trailBox').height<130)errs.push(['trail',rect('.trailBox').height]);
    if(errs.length)errors.push([label,errs]);
    // Una pantalla de cada capítulo enseña también el plan de los cuatro maestros.
    if(['goal','smith','grove','beyond','north','orderwood','station3','diamond','moon2','portal','house2-3','marina','boat3'].includes(label)){
     Q('#plan').click();test('plan '+label);
     for(const m of ['ines','tomas','elia','marina']){Q('[data-master='+m+']').click();test('plan '+label+m)}
     Q('#back').click();
    }
   };
   Object.assign(S,{north:null,restored:false,done:0,grove:0,bridge:false,axe:false,paid:false,stars:false,tier:0});
   const end={done:7,restored:true,tier:1,coins:12,stone:0};
   for(const [name,state]of Object.entries({start:{done:0},goal:{done:4,stone:9,coins:12},build:{done:6,stone:16,coins:24},smith:{done:6,restored:true},gate:{done:6,restored:true,tier:1},end})){
    Object.assign(S,state);home();test(name);
   }
   gallery();test('gallery');close();
   S.today={day:dayId(),used:12,par:9,days:[dayId()]};showToday('¡Reto de hoy superado!',14,true);test('today');close();home();test('todayDone');delete S.today;
   S.done=5;startToday();test('todayBoard');S.done=7;
   S.done=0;S.restored=false;S.tier=0;S.grove=0;
   for(let i=0;i<7;i++){
    S.done=i;S.tier=i===6?1:0;mine(i);test('g'+i);
    game.over=game.win=true;finishTurn();test('win'+i);close()
   }
   Object.assign(S,{done:7,restored:true,tier:1,coins:0,paid:true,axe:true,cut:[],grove:5,wood:5,bridge:false});
   home();test('grove');
   for(let i=0;i<6;i++){
    enterWood(i);test('w'+i);forest=null;
   }
   gallery();test('gallery2');Q('#toGrove').click();test('galleryW');close();
   endWood(true);test('ew');close();
   S.wood=S.grove=6;home();test('bridge');S.wood=0;S.bridge=true;home();test('across');mine(7);test('rocket');
   S.practice=2;
   askHelp(1,'echo');test('help');close();
   askHelp(2,'photo');test('rescue');close();
   askHelp(2,'table');test('mesa');close();startTable(TABLE.create(2),home,()=>({}),()=>{});test('mesaGemas');Q('#tableHint').click();table=null;
   S.mind={count:{memoria:49,logica:52,palabras:4,atencion:8},days:{[dayId()]:12}};mindHome();test('mi mente');noteMind('palabras');outcome({won:true,mind:'atencion',title:'¡Lo has conseguido!',text:'Falta 1 reto para el nivel siguiente.',action:'Seguir',go:home});test('mente resultado');close();
   askHelp(2,'word');test('palabra');close();{const w=newWord(2);Object.assign(w,{word:'CHOCOLATE',tiles:[...'ETALOCOHC'],put:Array(9).fill(null),fixed:Array(9).fill(false)});startWord(w,home,()=>({}),()=>{})}test('palabraLetras');Q('#wordHint').click();hint('Casi. Las 4 letras verdes están en su sitio.');test('palabraFallo');spelling=null;
   const before=game;offerLesson(3);test('ensena');close();watchInes(3);hint('Aquí junto 12. Aún no rompe, pero guardo fuerza.');test('ensenaTablero');game=before;loadBoard();
   S.chest=3;openChests(home);test('cofres');document.querySelectorAll('[data-chest]').forEach(b=>b.classList.add('open'));Q('#chestText').textContent='¡1 luciérnaga! Te salva cuando te quedes sin jugadas.';Q('#chestDone').style.visibility='';test('cofreAbierto');S.chest=0;close();
   askHelp(2,'order');test('tomas');close();
   startOrder([0,2,1,2],home,()=>({}));test('order');Q('#orderAction').click();test('orderHidden');ordering.r.miss=1;paintOrder();test('orderMiss');ordering=null;
   for(let d=0;d<3;d++){
    const photo=newPostcard(d?7:0,d);
    mountPhoto(photo,{heading:'Por 2 jugadas'});test('photo'+d);
    showModel(mosaic,true);test('model'+d);mosaic=null;
   }
   S.practice=1;
   S.album={pages:[0],spent:0,drafts:{}};S.done=3;game=null;
   albumHome();test('album1');displayPhoto(0,true);test('firstBug');
   S.done=8;home();test('beyond');S.done=7;S.tier=1;S.paid=S.axe=S.bridge=false;S.grove=0;S.coins=12;home();test('class');
   rhythm([0,2,1],home,()=>{});test('rhythm');lesson=null;
   Object.assign(S,{done:8,tier:1,restored:true,coins:10,stone:3,bridge:true,axe:true,paid:true,grove:6,wood:0,defeat:false,stars:false});
   home();test('boss');mine(8);test('duel');game.over=true;game.moves=0;missed();test('goSmith');
   home();test('retryBoss');ironClass();test('iron');S.deck=[0,1,2,3,3,2,1,0];S.matched=[];pairGame();test('pairs');pairs=null;
   Object.assign(S,{done:9,tier:2,coins:20,stone:0,casting:false});home();test('observatory');S.stars=true;home();test('endGame');
   S.tier=1;home();test('stone');S.stars=false;
   replay(6,6,2);test('replay');close();
   Object.assign(S,{stars:true,tier:2,coins:0,north:newNorth()});
   home();test('north');
   for(let i=firstLoad;i<firstForge;i++){
    mine(i);test('ship'+i);game.over=game.win=true;finishTurn();test('load'+i);close();
   }
   home();test('wheel');S.north.wheel=true;home();test('masters');
   for(const id of ['wood','forge']){
    S.north.job='';jobOffer(id);test('offer'+id);S.north.job=id;S.north.round=1;
    home();test('paid'+id);
    for(let i=0;i<3;i++){S.north.round=i;nextExercise();test(id+i);course=null}
    S.north.tools[id]=true;home();test('order'+id);
   }
   for(let i=firstForge;i<firstForge+ironStages.length;i++){
    mine(i);test('iron'+i);game.over=game.win=true;finishTurn();test('teeth'+i);close();home();test('forge'+i);
   }
   S.north.saw=true;S.north.job='wood';
   for(let i=groves.length;i<groves.length+northWoods.length;i++){
    enterWood(i);test('twin'+i);forest=null;S.grove++;S.wood++;timberWon();test('beam'+i);close();home();test('wood'+i);
   }
   S.north.job='';S.north.sluice=true;home();test('oil');
   S.north.running=true;home();test('mill');gallery();test('again');close();
   S.north.departed=true;
   for(const [i,route] of routes.entries()){
    S.north.diamonds=i;S.north.tools=railKit(i);S.north.receipt=false;S.done=route.first;
    home();test('station'+i);
    for(const j of [route.first,route.end-1]){
     S.done=j;mine(j);test('trip'+j);game.over=game.win=true;finishTurn();test('ride'+j);close();
    }
    for(let n=0;n<3;n++){
     S.north.stop=n;home();test('arrived'+i+n);stationClass();test('class'+i+n);course=ordering=shooting=null;
    }
    delete S.north.stop;
    S.north.diamonds++;S.north.receipt=true;home();test('ticket'+i);
   }
   S.tier=3;home();test('diamond');mine(workshop);test('last');
   game.over=game.win=true;game.used=1;finishTurn();test('hidden');close();home();test('vault');
   S.moon=newMoon();
   for(const [i,a] of atlas.entries()){
    S.moon.count=i;S.moon.gift=i>0;S.done=a.first;home();test('seal'+i);
    S.moon.gift=false;home();test('moon'+i);
    for(const j of [a.first,a.end-1]){
     S.done=j;mine(j);test('crystal'+j);game.over=game.win=true;finishTurn();test('found'+j);close();
    }
    home();test('Elia'+i);traceChart();test('chart'+i);chartGame=null;S.moon.line=[];
   }
   S.moon.count=4;home();test('lunarForge');
   S.tier=4;home();test('steel');mine(endMoon);test('wall');game.over=game.win=true;game.used=3;
   finishTurn();test('opened');close();home();test('portal');
   S.lake=newLake();S.north.tools.starlight=true;
   for(const stage of [0,1,2,3,4,5,6,7,8,2321]){
    S.lake.built=stage;
    for(const step of [0,3,4]){
     S.lake.step=step;home();test('house'+stage+'-'+step);
    }
   }
   gallery();Q('#lakeGallery').click();test('seals');close();
   S.lake.built=5;S.lake.trial=true;home();test('boost');
   for(const serial of [0,1,2,3,4,7,15,19]){
    S.lake.built=yearOf(serial);S.lake.step=serial%4;
    S.lake.trial=false;delete S.lake.plan;
    goLake();test('lake'+serial);game=forest=chartGame=null;
    S.lake.step++;lakePrize();test('prize'+serial);close();
   }
   S.lake={...newLake(),built:works.length+firstBeacon};
   home();test('marina');
   for(const [j,l] of firstLights.entries()){
    S.lake.light={count:0,step:j,mask:l.mask};
    studyLight();test('espejo'+j);optics=null;
   }
   S.lake.light={count:1,gift:true};home();test('faro');rocketLesson();test('apuntar');
   selectRocket(12,false);test('fila');cancelAim();game=null;
   for(let j=0;j<4;j++){
    S.lake={...newLake(),built:8+j,step:4,pending:7,light:{count:1,gift:false}};
    home();test('yard'+j);S.lake.built++;S.lake.step=0;S.lake.boatGift=true;
    home();test('boat'+j);
   }
   for(const serial of [42,45,51,55,60,67]){
    S.lake={...newLake(),built:yearOf(serial),step:serial%4,light:{count:1,gift:false}};
    home();test('quay'+serial);
    goLake();test('voyage'+serial);optics=game=forest=chartGame=null;
   }
   S.lake.step=4;home();test('mooring');
   S.lake={...newLake(),built:11,step:4};lakePrize();test('finalCard');close();
   albumHome();test('album8');displayPhoto(0);test('card');
   outcome({won:true,title:'¡Postal completa!',art:picture(2),text:'Ganas una luciérnaga. Si te quedas sin jugadas en un nivel nuevo, te dará dos más.',action:'Seguir jugando',go(){}});test('bug');
   outcome({title:'Esa no era',text:'El hacha no iba ahora. Mira el pedido y empieza otra vez.',action:'Mirar el pedido',go(){},other:'Volver a los retos'});test('miss');close();delete S.album;
   S.lake=S.moon=S.north=null;
   for(const count of [4,6,8]){
    S.done=count===8?67:count===6?52:18;S.lake=count===8?{...newLake(),built:12}:null;
    game=null;S.album={pages:[],spent:0,drafts:{}};albumHome();test('open'+count);
    startHide();test('remember'+count);
    const top=rect=>Math.round(Q(rect).getBoundingClientRect().top),start=['.tray','#cover'].map(top);
    const r=hiding.r;
    r.peek=false;r.cards=Array.from({length:count},(_,i)=>i);r.targets[0]=0;
    paintHide();test('search'+count);
    r.peek=r.review=true;paintHide();test('review'+count);r.peek=false;
    hiding.won=true;paintHide();test('claimed'+count);
    if(start.some((y,i)=>Math.abs(y-top(['.tray','#cover'][i]))>1))errors.push(['salto',count,start,['.tray','#cover'].map(top)]);
    hiding=null;
   }
   S.lake=null;delete S.album;
   for(const n of [0,1,7,lateShots,lateShots+1,lateShots+2]){
    startShot(n);test('shot'+n);showShotHint();test('shotHint'+n);
    Q('#rangeGoal').textContent='¡Bomba de Inés!';test('shotWin'+n);
    shooting=null;delete S.range;
   }
   return errors;
  });
  if(all.length)errors.push([w,h,largeType,all.slice(0,3)]);
 }
 }
 assert.deepEqual(errors,[]);
 console.log('OK ·',wk?'WebKit':'Chrome','· pantallas, botones y pistas estables en '+(parts>1?'la parte '+part+' de ':'')+'20 tamaños y dos tamaños de letra.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
