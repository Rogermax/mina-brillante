'use strict';
// Cuatro maneras de jugar una galería y una campaña que pulsa los botones
// del juego. Ninguna regla de acceso, precio o premio se repite aquí.
const {open,settle}=require('./valle-sin-pantalla.cjs');
const profiles=['azar','grande','objetivo','pista'];

// Azar propio del jugador, separado del que hace caer las gemas.
function dice(...parts){
 let h=2166136261;
 for(const c of parts.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);
 return n=>{
  h=(h+0x6D2B79F5)|0;
  let t=Math.imul(h^h>>>15,1|h);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return Math.floor(((t^t>>>14)>>>0)/4294967296*n);
 };
}
// Casillas que admite el juego en el primer toque de las galerías guiadas.
function guided({MINA},G){
 if(G.used)return null;
 if(G.L.first)return [0,1];
 const at=G.L.rocket??G.L.teach;
 return at==null?null:MINA.group(G,at);
}
// Lo que se ve sin pedir ayuda. En la roca y los cristales hay que tocar al
// lado. El hierro baja al quitar gemas de debajo o pegadas a él.
function reaches({MINA,ORE},G,c){
 const area=c.p?MINA.powerArea(G,c.i,c.p):c.grp;
 if(G.L.parcel!=null)return area.some(i=>G.cells[i]?.k==='g'&&G.cells[i].c===G.L.parcel);
 const goals=G.L.haul?ORE.cargo(G):ORE.rocks(G);
 return goals.some(t=>area.some(i=>
  G.L.haul&&i>t&&(i-t)%G.W===0||c.p&&i===t||(!c.p||c.p==='star')&&ORE.distance(G,i,t)===1));
}
// Un empate se resuelve siempre con la primera casilla de arriba a la
// izquierda. 'pick' permite repetir la medida con empates al azar.
function largest(list,pick){
 const top=Math.max(...list.map(c=>c.grp?.length??0));
 const ties=list.filter(c=>(c.grp?.length??0)===top);
 return ties[pick?pick(ties.length):0];
}
function choose(v,G,profile,rand){
 const opening=guided(v,G);
 if(profile==='pista')return opening?opening[0]:v.ORE.suggest(G)[0];
 if(opening)return profile==='azar'?opening[rand(opening.length)]:Math.min(...opening);
 const legal=v.MINA.candidates(G);
 if(profile==='azar'){
  const c=legal[rand(legal.length)];
  return c.grp?c.grp[rand(c.grp.length)]:c.i;
 }
 const powers=legal.filter(c=>c.p);
 const first=list=>list[rand?rand(list.length):0];
 if(profile==='grande')return (powers.length?first(powers):largest(legal,rand)).i;
 const useful=powers.filter(c=>reaches(v,G,c));
 if(useful.length)return first(useful).i;
 const groups=legal.filter(c=>c.grp),near=groups.filter(c=>reaches(v,G,c));
 return (near.length?largest(near,rand):groups.length?largest(groups,rand):first(powers)).i;
}

// Jugar una galería desde una copia exacta de su tablero inicial. Al perder
// se cuenta cuántas jugadas más habrían hecho falta, hasta 'spare'.
function play(v,start,profile,{rand,spare=0,tap=v.ORE.tap}={}){
 const G=v.MINA.resume(JSON.parse(start)),taps=[];
 let result=null;
 while(true){
  if(G.over){
   result??={win:G.win,used:G.used,left:G.moves,remaining:v.ORE.remaining(G),taps:taps.slice()};
   if(G.win||G.used>=result.used+spare)break;
   v.MINA.addMoves(G,1);
  }
  const i=choose(v,G,profile,rand);
  if(!tap(G,i))throw Error('Toque no válido en '+G.L.title);
  taps.push(i);
 }
 result.missing=result.win?0:G.win?G.used-result.used:null;
 return result;
}

// Recorre la campaña con los menús reales. En la ruta 'clases' se forja el
// hierro antes del guardián. En la ruta 'directa' se pospone lo opcional.
async function campaign(profile,{route='directa',rescue=false,limit=6,seed=0,setup}={}){
 const j=open(),{v}=j;
 setup?.(v);
 const log={wins:[],boards:[],acts:[],stop:null};
 const purse=()=>({piedra:v.S.stone,oro:v.S.coins,vigas:v.S.wood,hierro:v.S.north?.iron||0});
 const gear=()=>JSON.stringify([v.S.tier,v.S.axe,v.S.north?.tools||{}]);
 let paid=null,forced=false;
 const lost=new Map();
 // Una acción obligatoria es todo botón entre dos galerías que cobra,
 // enseña o cambia el equipo.
 const act=async(label,run)=>{
  const before=purse(),tools=gear(),at=v.S.done,name=paid||label;
  await run();
  const now=purse(),cost=Object.keys(now).filter(k=>now[k]<before[k]).map(k=>[k,before[k]-now[k]]);
  if(cost.length||gear()!==tools)log.acts.push({before:at+1,label:name,cost,tier:v.S.tier,tools:{...v.S.north?.tools}});
 };
 for(let step=0;step<4000;step++){
  if(v.S.lake)return log;
  if(v.game&&!v.game.over){
   const g=v.game,i=g.index;
   if(!g.used){
    const start=JSON.stringify(v.MINA.snapshot(g)),repeat=i<v.S.done;
    log.boards.push({i,repeat,start,tier:v.S.tier,tools:{...v.S.north?.tools},moves:g.moves});
    log.current={i,repeat,taps:[],rand:profile==='azar'?dice(seed,i,lost.get(i)||0):undefined};
   }
   const cell=choose(v,g,profile,log.current.rand),used=g.used;
   log.current.taps.push(cell);
   await v.hit(cell);await settle(v);
   if(g.used!==used+1)throw Error('El juego no registra el toque en la galería '+(i+1));
   if(g.win)log.wins.push({i,repeat:log.current.repeat,used:g.used,left:g.moves,helped:!!g.helped,light:!!g.savedByLight,tries:(lost.get(i)||0)+1,taps:log.current.taps});
   continue;
  }
  const {modal,buttons,text}=j.screen(),has=id=>buttons.some(b=>b.id===id);
  if(v.game?.over){
   const g=v.game,i=g.index;
   if(g.win)throw Error('Victoria sin resolver en '+(i+1));
   // El guardián ofrece forjar hierro antes que un reto.
   if(has('goSmith')){
    if(rescue&&!g.helped){await j.press('againNow');await j.press('practice');continue}
    log.acts.push({before:i+1,label:'Derrota ante el guardián. El juego recomienda la clase de hierro.',cost:[],tier:v.S.tier,tools:{}});
    forced=true;await j.press('goSmith');continue;
   }
   if(rescue&&has('practice')){await j.press('practice');continue}
   const n=(lost.get(i)||0)+1;lost.set(i,n);
   if(!rescue||n>=limit){log.stop={i,repeat:log.current.repeat,remaining:v.ORE.remaining(g),used:g.used,tries:n,taps:log.current.taps};return log}
   await j.press('retry');continue;
  }
  if(v.pairs&&!modal){
   const deck=v.S.deck,a=deck.findIndex((_,k)=>!v.S.matched.includes(k)),b=deck.lastIndexOf(deck[a]);
   await act('Clase de hierro',async()=>{await v.flip(v.pairs,a);await v.flip(v.pairs,b);await settle(v)});continue;
  }
  if(v.course&&!modal){
   const {task,forge}=v.course,ex=v.course;
   const press=k=>v.checkAnswer(ex,{dataset:{answer:String(k)},classList:{add(){},remove(){}},setAttribute(){}});
   await act('Ejercicio superado',async()=>{
    if(forge)await press(task.choices.indexOf(task.answer));
    else{
     const c=task.choices,n=c.length;
     let set=[];
     for(let m=1;m<1<<n;m++){
      const s=[...c.keys()].filter(k=>m>>k&1);
      if(s.length===(task.pick||2)&&s.reduce((t,k)=>t+c[k],0)===task.target)set=s;
     }
     for(const k of set)await press(k);
    }
    await settle(v);
   });continue;
  }
  if(v.forest&&!modal){await act('Tala',async()=>{await v.chop(v.forest,v.nextCut(v.forest));await settle(v)});continue}
  if(v.chartGame&&!modal){
   const c=v.chartGame;
   await act('Dibujo de '+c.a.name,async()=>{await v.addStar(c,v.skyTip(c.a,c.line));await settle(v)});continue;
  }
  if(!modal&&text.includes('¿Qué mejoras primero?')){v.jobOffer('forge');continue}
  const main=has('continue')?'continue':has('start')?'start':null;
  if(!main)throw Error('Pantalla sin salida · '+text);
  // En el paso del guardián el hierro es opcional.
  const fork=!modal&&v.S.done===v.gate&&v.S.tier===1&&has('more')&&!v.S.casting;
  const pressed=fork&&route==='clases'&&buttons.find(b=>b.id==='more').label==='Mejorar mi pico'?'more':main;
  const {label}=buttons.find(b=>b.id===pressed);
  await act(label,()=>j.press(pressed));
 }
 throw Error('La campaña no termina');
}
module.exports={profiles,dice,guided,reaches,choose,play,campaign};
