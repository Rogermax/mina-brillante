// El plan de cada maestro: qué ha pedido, qué pide ahora, para qué, y qué
// viene después. Todo se deduce del avance guardado, así que una partida
// antigua lo encuentra al día. S.plan solo recuerda los encargos ya vistos.
const planPreviews=['plan','plandiamante','planbarco'];
const north=()=>S.north||newNorth();
const moons=()=>S.moon?.count||0;
const lakeWorks=()=>S.lake?.built||0;
const baths=()=>S.lake?lakeRank():0;
const jobWait=(job,text)=>north().job===job?text:'';
// done: cumplido. wait: lo que falta antes de poder empezar. note: el paso
// previo que toca ahora. bar: [qué se cuenta, cuánto hay, cuánto hace falta].
const boatAsks=[
 ['Reparar el casco','Para llevar bombas en el viaje.','Una bomba en cada viaje','seaBomb'],
 ['Alzar los mástiles','Para que el viento os lleve más lejos.','Una jugada más en el lago','i-compass'],
 ['Izar las velas','Para que las bombas lleguen más lejos.','Bombas más grandes','seaBomb'],
 ['Encender la estrella de proa','Para que la Aurora vuelva a navegar.','Una estrella en cada sello','starPower']
].map(([title,why,gain,art],k)=>({title,why,gain,art:icon(art),done:()=>baths()>firstBeacon+k,
 bar:()=>['Encargos',baths()===firstBeacon+k?S.lake.step:0,4]}));
const masters=[
 {id:'ines',name:'Inés',trade:'Herrera',dream:'Quiero forjar un pico que rompa cualquier roca.',
  met:()=>S.done>0,where:'',asks:[
   {title:'Reparar mi taller',why:'Para encender la fragua y hacerte un pico mejor.',gain:'Pico de piedra',art:tool(1),
    done:()=>S.tier>=1,bar:()=>['Piedra',S.restored?16:Math.min(16,S.stone),16]},
   {title:'Forjar tu hacha',why:'Para cortar la madera del puente.',gain:'Un hacha',art:tool(1,true),
    done:()=>S.axe,note:()=>S.done===workshop?'Primero abre el camino del río.':''},
   {title:'Reparar el puente',why:'Para cruzar el río y llegar a otras minas.',gain:'El paso al otro lado',art:icon('beam'),
    done:()=>S.bridge,bar:()=>['Vigas',Math.min(groves.length,S.wood),groves.length]},
   {title:'Forjar el pico de hierro',why:()=>S.done>gate?'Para abrir el pasadizo de la roca del río.':'Para romper la coraza del guardián.',
    gain:'Pico de hierro',art:tool(2),done:()=>S.tier>=2,note:()=>S.done<gate?'Primero explora la otra orilla.':''},
   {title:'Reparar la rueda del molino',why:'Para que el aserradero vuelva a moverse.',gain:'La rueda gira',art:icon('ingot'),
    done:()=>north().wheel,bar:()=>S.north&&['Hierro',S.north.iron,wheelCost],
    note:()=>S.done<=gate?'Primero vence al guardián.':!S.stars?'Primero enciende el observatorio.':!S.north?'Primero vuelve a la roca del río.':''},
   {title:'Fabricar la sierra',why:'Para cortar la madera que llevará el tren.',gain:'Pico de trueno, que crea bombas',art:icon('tooth'),
    done:()=>north().saw,wait:()=>jobWait('wood','Primero termina el canal de Tomás.'),
    bar:()=>['Dientes',Math.max(0,S.done-firstForge),ironStages.length]},
   {title:'Forjar el pico de diamante',why:'Para romper la roca del río de un solo golpe.',gain:'Pico de diamante',art:tool(3),
    done:()=>S.tier>=3,wait:()=>north().departed?'':'Primero hay que poner en marcha el tren.',
    bar:()=>['Diamantes',north().diamonds||0,routes.length]},
   {title:'Forjar el pico lunar',why:'Para abrir la puerta del cráter.',gain:'Pico de acero lunar',art:tool(4),
    done:()=>S.tier>=4,bar:()=>['Constelaciones',moons(),atlas.length],
    note:()=>!north().secret?'Primero rompe la roca del río.':!S.moon?'Primero viaja al cráter.':''},
   {title:'Bañar el pico en luz lunar',why:'Para abrir los sellos del lago con menos golpes.',gain:'Más fuerza en cada viaje',art:icon('skyPoint'),
    done:()=>baths()>=firstBeacon,wait:()=>lakeWorks()>=works.length?'':'Primero hay que arreglar el refugio del lago.',
    bar:()=>['Baños de luz',baths(),firstBeacon]}
  ]},
 {id:'tomas',name:'Tomás',trade:'Leñador',dream:'Quiero que el tren vuelva a recorrer el valle.',
  met:()=>north().wheel,where:'Lo conocerás en el aserradero.',asks:[
   {title:'Aprender mi corte gemelo',why:'Para sacar varios troncos de un golpe.',gain:'Hacha gemela',art:tool(2,true),
    done:()=>north().tools.wood,wait:()=>jobWait('forge','Primero termina la sierra de Inés.'),
    bar:()=>north().job==='wood'&&['Aciertos',S.north.round||0,lessons.wood.puzzles.length]},
   {title:'Construir el canal',why:'Para llevar el agua hasta la rueda.',gain:'El agua del molino',art:icon('beam'),
    done:()=>north().sluice,bar:()=>['Vigas',Math.min(northWoods.length,S.wood),northWoods.length]},
   {title:'Llevar madera a seis estaciones',why:'Cada estación da un diamante. Inés los necesita para tu pico.',gain:'Seis diamantes',art:icon('locomotive'),
    done:()=>(north().diamonds||0)>=routes.length,wait:()=>north().saw?'':'Primero termina la sierra de Inés.',
    note:()=>!north().running?'Primero abre el aserradero.':!north().departed?'Primero prepara el tren.':'',
    bar:()=>['Estaciones',north().diamonds||0,routes.length]}
  ]},
 {id:'elia',name:'Elia',trade:'Astrónoma',dream:'Quiero volver a ver encendido todo el cielo.',
  met:()=>!!S.moon,where:'Te espera en el cráter de la Luna.',asks:[
   {title:'Dibujar el rayo y la copa',why:'Para enseñarte a crear estrellas.',gain:'Poder de estrella',art:icon('starPower'),
    done:()=>moons()>=2,bar:()=>['Dibujos',moons(),2]},
   {title:'Dibujar el cisne y el dragón',why:'Para que Inés pueda forjar tu pico lunar.',gain:'Cuatro constelaciones',art:icon('lunarGem'),
    done:()=>moons()>=4,bar:()=>['Dibujos',Math.max(0,moons()-2),2]},
   {title:'Arreglar el refugio del lago',why:'Para mirar el cielo desde una cúpula.',gain:'Tu casa y un telescopio',art:icon('sunDisk'),
    done:()=>lakeWorks()>=works.length,wait:()=>S.tier>=4?'':'Primero Inés forjará tu pico lunar.',
    note:()=>S.lake?'':S.done<=endMoon?'Primero abre la puerta del cráter.':'Primero cruza el portal.',
    bar:()=>['Obras',lakeWorks(),works.length]}
  ]},
 {id:'marina',name:'Marina',trade:'Farera',dream:'Quiero volver a navegar en la Aurora.',
  met:()=>!!S.lake&&baths()>=firstBeacon,where:'Vive en el faro del lago.',asks:[
   {title:'Encender el faro',why:'Para que los barcos encuentren el camino.',gain:'Apuntar los cohetes',art:icon('beamRocket'),
    done:()=>!!S.lake?.light?.count,bar:()=>['Espejos',S.lake?.light?.step||0,firstLights.length]},
   ...boatAsks
  ]}
];
const askNow=m=>m.asks.findIndex(a=>!a.done());
const askText=v=>typeof v==='function'?v():v||'';
const askId=(m,k)=>m.id+k;
const doneAsks=()=>masters.flatMap(m=>m.asks.flatMap((a,k)=>a.done()?[askId(m,k)]:[]));
// Primero quien tiene algo que hacer ya. La Luna y el tren reparten dos
// encargos a la vez. Elia dibuja antes de que Inés pueda forjar.
function leadMaster(){
 const open=masters.filter(m=>m.met()&&askNow(m)>=0&&!askText(m.asks[askNow(m)].wait));
 return open.find(m=>m.id==='elia')||open.find(m=>m.id===(north().job==='wood'?'tomas':'ines'))||open[0];
}
// Un encargo recién cumplido se anuncia hasta que se abre el plan o se
// sigue jugando. En una partida anterior al plan no se anuncia nada.
function freshAsk(){
 const seen=S.plan??=doneAsks();
 for(const m of masters)for(let k=m.asks.length;k--;)if(m.asks[k].done()&&!seen.includes(askId(m,k)))return {m,k};
 return null;
}
function seePlan(){
 if(!freshAsk())return;
 S.plan=doneAsks();writeSave();
}
const portrait=m=>`<span class="face4 ${m.id}${m.met()?'':' unmet'}" aria-hidden="true"></span>`;
function planStrip(){
 if(!S.done)return '';
 const fresh=freshAsk(),m=fresh?fresh.m:leadMaster();
 const ask=m&&m.asks[fresh?fresh.k:askNow(m)],bar=!fresh&&ask?.bar?.();
 const top=fresh?'¡Encargo cumplido!':m?m.name+' te pide':'Plan de los maestros';
 const text=ask?ask.title:'¡Todo cumplido!';
 return `<button type="button" class="planStrip ${fresh?'fulfilled':''}" id="plan" aria-label="${top}: ${text}. Ver el plan">
  ${portrait(m||masters[0])}<span class="planLine"><small>${top}</small><b>${text}</b></span>
  ${fresh?'<i class="tick">✓</i>':bar?`<span class="planCount">${bar[1]}/${bar[2]}</span>`:''}${icon('i-back','onward')}</button>`;
}
function askCard(a){
 const wait=askText(a.wait),note=wait||askText(a.note),bar=a.bar?.();
 return `<li class="ask now ${wait?'later':''}"><i></i><div>
  <small>${wait?'Más adelante':'Ahora'}</small><h2>${a.title}</h2>
  <p>${askText(a.why)}</p>
  ${note?`<p class="planNote">${note}</p>`:bar?`<div class="askBar"><span>${bar[0]}</span><meter min="0" max="${bar[2]}" value="${bar[1]}"></meter><b>${bar[1]} de ${bar[2]}</b></div>`:''}
  <div class="askGain">${a.art}<span><small>Conseguirás</small>${a.gain}</span></div></div></li>`;
}
function trail(m,fresh){
 const now=askNow(m),past=now<0?m.asks:m.asks.slice(0,now),next=now<0?null:m.asks[now+1];
 const more=now<0?0:m.asks.length-now-2;
 return `<ol class="trail">
  ${past.map((a,k)=>`<li class="ask past ${fresh?.m===m&&fresh.k===k?'just':''}"><i>✓</i><div><b>${a.title}</b><span>${a.gain}</span></div></li>`).join('')}
  ${now<0?'':askCard(m.asks[now])}
  ${next?`<li class="ask next"><i></i><div><small>Después</small><b>${next.title}</b><span>${askText(next.why)}</span></div></li>`:''}
  ${more>0?`<li class="ask more"><i></i><div><span>Y ${one(more,'encargo')} más por descubrir</span></div></li>`:''}</ol>`;
}
// Volver repite la misma pantalla del valle. El botón principal hace lo
// mismo que el de esa pantalla, para no tener que buscar el siguiente paso.
function planHome(scene,chosen){
 if(busy)return;
 const fresh=freshAsk(),m=chosen||fresh?.m||leadMaster()||masters[0];
 seePlan();
 const met=m.met(),now=askNow(m),back=()=>story(scene);
 resize.disconnect();
 show('plan',`${header('Los maestros','Volver al valle')}
 <section class="plans">
  <div class="faces" role="group" aria-label="Maestros">${masters.map(o=>`<button type="button" data-master="${o.id}" aria-pressed="${o===m}"
   aria-label="${o.met()?o.name:'Maestro por conocer'}">${portrait(o)}<span>${o.met()?o.name:'?'}</span></button>`).join('')}</div>
  <div class="dream"><h1>${met?m.name+' · '+m.trade:'Aún no os conocéis'}</h1>
   <p>${met?(now<0?'¡Sueño cumplido! ':'')+'«'+m.dream+'»':m.where}</p></div>
  <div class="trailBox" tabindex="0" role="region" aria-label="Encargos">${met?trail(m,fresh):'<div class="unknownMaster">'+portrait(m)+'</div>'}</div>
  ${mainButton('start',scene.action)}
 </section>`);
 on('#back',back);on('#start',()=>{back();Q('#start').click()});
 for(const el of root.querySelectorAll('[data-master]'))el.onclick=()=>{
  if(el.getAttribute('aria-pressed')==='true')return;
  planHome(scene,masters.find(o=>o.id===el.dataset.master));
  Q('[data-master="'+el.dataset.master+'"]').focus({preventScroll:true});
 };
 // Lo de ahora queda a la vista aunque haya muchos encargos cumplidos.
 const box=Q('.trailBox'),just=Q('.ask.just'),mark=just||Q('.ask.now');
 if(mark)box.scrollTop+=mark.getBoundingClientRect().top-box.getBoundingClientRect().top-(just?8:Math.max(8,Math.min(52,box.clientHeight-mark.offsetHeight)));
 if(just){chord([440,554,659,880]);sparks(just.firstElementChild,['#b3fad5','#ffdb79','#fff8c4'],22,1.1)}
 live(met?m.name+'. '+(now<0?'Todo cumplido.':'Ahora: '+m.asks[now].title+'. '+askText(m.asks[now].why)):m.where);
}
function previewPlan(){
 if(chapterPreview==='plan'){
  S.done=workshop-1;
  for(const c of chapters.slice(0,S.done)){S.stone+=c.loot[0];S.coins+=c.loot[1]}
  return;
 }
 previewNorth();
 if(chapterPreview==='plandiamante'){
  const i=routes.length-1;
  Object.assign(S.north,{wheel:true,saw:true,sluice:true,running:true,departed:true,diamonds:i,stop:2,tools:railKit(i)});
  S.done=routes[i].end;S.grove=groves.length+northWoods.length;return;
 }
 previewRail();S.north.secret=true;previewLake();
 Object.assign(S.lake,{built:works.length+firstBeacon,step:4,pending:8,light:{count:1,gift:false}});
}
