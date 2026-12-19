'use strict';
// node fuente/tests/pantallas.cjs 8000 · WEBKIT=1 para el segundo motor.
// Cada medición usa los mismos estilos, letras y tamaño del tablero que el juego.
const assert=require('node:assert/strict');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
const {chromium,webkit}=require('playwright');
(async()=>{
 const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:'reduce',serviceWorkers:'block'});
 const ev=s=>p.evaluate(s=>window.__ev(s),s);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 await p.goto(root+'?ensayo=1',{timeout:45000});await p.waitForSelector('#playCurrent');await p.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[320,568],[360,640],[375,667],[375,812],[390,844],[430,932],[412,720],[568,320],[667,375],[844,390],[896,414],[768,1024],[1024,768],[1440,900]]){
  await p.setViewportSize({width,height});
  const result=await ev(`(()=>{
    const result=[];
    const rect=s=>$(s).getBoundingClientRect();
    const st=()=>['#frame','#helpline','#tools','#bQuit','#goals'].map(s=>[s,rect(s)]);
    const check=id=>{
      let errs=[];
      for(let [q,r] of st()){
       if(!r.height)continue;
       if(r.top<-.5||r.bottom>innerHeight+1||r.left<-.5||r.right>innerWidth+1)errs.push([q,Math.round(r.bottom-innerHeight),Math.round(r.right-innerWidth)]);
      }
      if(document.body.scrollWidth>innerWidth+1)errs.push(['ancho',document.body.scrollWidth-innerWidth]);
      if(errs.length)result.push([id,errs]);
    }
    for(const size of [1,3]){
     for(const k of [1,2,3,4,5,6,8,10,11,15,20,21,30,31,40,60]){
      if(G)backToMap();load({...fresh(),style:S.style,lvl:k,inv:{pico:1},talents:k>=6?['forja','rumbo','molde']:[],size,sound:false});applySize();drawMap();
      const need=Descent.requirement(S,k);S.pe=need+10;
      Talents.applyPlan(S,Talents.propose(S,need));
      startLevel(k,[],false);
      if(!G||cur.k!==k)throw Error('No se abrió '+k);
      fitBoard();check(k+'-'+size);
      const frame=rect('#frame');
      const tip=$('#helpline'),h=tip.textContent;
      tip.textContent=k<6?'Toca dos gemas del mismo color para juntarlas.':'Rompe el hielo con grupos junto a las gemas congeladas o con un poder. El número indica los golpes que faltan.';
      const y=rect('#frame').top;
      if(Math.abs(y-frame.top)>.5)result.push([k+'-'+size,'salto',Math.round(y-frame.top)]);
      tip.textContent=h;
     }
    }
    if(G)backToMap();
    for(const size of [1,3]){
     load({...fresh(),style:'cielo',lvl:61,rb:1,size,pe:26,sound:false});
     applySize();drawMap();
     const panel=name=>{
      const o=$('#ov'),sheet=$('#sheet');
      const dx=Math.max(o.scrollWidth-o.clientWidth,sheet.scrollWidth-sheet.clientWidth);
      const dy=o.scrollHeight-o.clientHeight;
      if(o.hidden||dx>1||dy>1)result.push([name,size,dx,dy]);
     };
     moreSheet();panel('Menú');closeSheet();
     upgradeRoom();panel('Mejora');closeSheet();
     travel();panel('Mapa');closeSheet();
     opts();panel('Ajustes');closeSheet();
     stats();panel('Progreso');closeSheet();
     seasonRoom();panel('Evento');closeSheet();
     altar();panel('Renacer');closeSheet();
     S.coins=25000;shop();panel('Tienda');
     for(const option of [...$('#shopType').options].slice(1)){
      const picker=$('#shopType');
      picker.value=option.value;picker.dispatchEvent(new Event('change'));
      panel('Tienda '+option.textContent);
     }
     closeSheet();
     S.tren=Rail.load({built:9,brain:3,wins:23});
     openRail();panel('Taller');
     railwaySheet(railAtlas());panel('Ruta');
     railwaySheet(railPaint(2));panel('Pintura');
     S.tren=Rail.load({wins:20,built:23,brain:6});
     openSwitchboard();panel('Vías');closeSheet();
     S.rooms={agua:{level:30,stars:50},astro:{level:30,stars:50}};
     room('agua');panel('Acueductos');room('astro');panel('Astrolabio');closeSheet();
     S.mosaicKnown=true;mosaic();panel('Mosaico');closeSheet();
     S.mosaic.board=Array.from({length:36},(_,i)=>(i+Math.floor(i/6))%2);
     S.mosaic.tray=[1,3,9];mosaic();panel('Mosaico sin huecos');closeSheet();
     startLevel(61,[],false);G.moves=0;G.over=true;
     attemptRescue();panel('Rescate');$('#changeGame').click();panel('Elegir ejercicio');
     for(const id of GKEYS){
      S.ex[id].unlocked=5;
      const pos=[];
      for(let t=1;t<=5;t++){
       S.ex[id].chosen=t;exercise('',()=>{},null,true,id,'rescue',true);
       panel('Rescate '+id+' '+t);
       if($('#ov').scrollWidth>innerWidth+2||$('#sheet').scrollWidth>rect('#sheet').width+2)result.push([id,t,size,'ancho']);
       pos.push(rect('#easier').top);
       if(innerHeight>=568&&rect('#go').bottom>innerHeight+1)result.push([id,t,size,'Empezar']);
      }
      if(Math.max(...pos)-Math.min(...pos)>1)result.push([id,size,'selector inestable']);
     }
     run=null;backToMap();
    }
    return result;
  })()`);
  assert.deepEqual(result,[],width+' × '+height+' · '+JSON.stringify(result.slice(0,6)));
 }
 assert.deepEqual(errors,[]);
 console.log('OK · Tablero y pistas en 14 pantallas, con dos tamaños de letra y 16 niveles. Menú, mejoras, renacer, tienda, tren, salas y 12 rescates sin scroll.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
