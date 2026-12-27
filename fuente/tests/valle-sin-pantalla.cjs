'use strict';
// Ejecuta en Node el código completo de El valle olvidado, con sus menús, su
// guardado y su registro de toques. Solo se sustituyen el dibujo y las esperas.
// Así los bloqueos y los pagos los decide el juego y no una copia de sus reglas.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=path.resolve(__dirname,'../olvidado');
const read=name=>fs.readFileSync(path.join(src,name),'utf8');
// La lista de módulos se lee del generador de la web para no desviarse de él.
const modules=read('generar.py').match(/for path in \(([^)]+)\)/)[1].match(/[a-z]+\.js/g);
const code=read('../engine.js').split('// ENGINE END')[0]+'\n'+modules.map(read).join('\n')+`
;globalThis.valle={
 MINA,ORE,chapters,groves,routes,atlas,lessons,stepsForHelp,shotDays,firstLoad,firstForge,firstRail,firstMoon,endMoon,workshop,gate,
 get today(){return typeof todayBoard==='function'?{board:todayBoard,seeds:todaySeeds,stage:todayStage}:null},
 get S(){return S},get game(){return game},get busy(){return busy},
 get forest(){return forest},get course(){return course},get pairs(){return pairs},get chartGame(){return chartGame},
 home,mine,hit,chop,nextCut,flip,checkAnswer,addStar,skyTip,jobOffer,groupWithGift,giftHint,
 // Las lecciones de ritmo y las postales se dan por resueltas. Se mide la
 // mina, no la memoria de quien juega. El premio lo entrega el propio juego.
 skipLessons(){
  // Las luciérnagas de las estrellas salvarían derrotas que aquí se quieren contar.
  if(typeof nightOff!=='undefined')nightOff.push('estrellas','ensena','cofres');
  rhythm=(seq,back,reward)=>reward().next();
  mountPhoto=(photo,handlers)=>handlers.change(true).next();
  startOrder=(seq,back,reward)=>reward().next();
  if(typeof startTable==='function')startTable=(task,back,reward)=>reward().next();
  if(typeof startWord==='function')startWord=(task,back,reward)=>reward().next();
  const aim=startShot;
  startShot=n=>{if(n<stationShots)return aim(n);finishStop();home()};
 }
};`;
const script=new vm.Script(code,{filename:'valle-olvidado.js'});

// Nodo que admite cualquier uso de la interfaz sin dibujar nada.
function blank(){
 const data=Object.create(null);
 data.classList={add(){},remove(){},toggle(){},contains:()=>false};
 return new Proxy(function(){},{
  get(_,key){
   if(key===Symbol.toPrimitive)return ()=>0;
   if(key===Symbol.iterator)return function*(){};
   if(key==='then')return undefined;
   return data[key]??=blank();
  },
  set(_,key,value){data[key]=value;return true},
  apply:()=>blank()
 });
}
function container(){
 let html='',nodes=new Map();
 return {
  open:false,
  get innerHTML(){return html},
  set innerHTML(text){html=text;nodes=new Map()},
  showModal(){this.open=true},close(){this.open=false},
  querySelectorAll(sel){return sel==='button'?this.buttons().map(b=>this.node(b.id)):[]},
  node(id){
   if(!html.includes('id="'+id+'"'))return null;
   if(!nodes.has(id)){
    const el=blank();
    el.onclick=null;
    el.insertAdjacentHTML=(_,extra)=>{html+=extra};
    nodes.set(id,el);
   }
   return nodes.get(id);
  },
  buttons(){
   return [...html.matchAll(/<button[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)]
    .map(([,id,label])=>({id,label:label.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()}));
  },
  text(){return html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()}
 };
}
function open(){
 const stage=container(),dialog=container(),store=new Map();
 const find=sel=>{
  if(sel==='#stage')return stage;
  if(sel==='#dialog')return dialog;
  for(const s of sel.split(',')){
   const id=s.trim().match(/^#([\w-]+)$/)?.[1];
   if(!id)return blank();
   if(id==='announce'||id==='sky')return blank();
   const el=dialog.node(id)||stage.node(id);
   if(el)return el;
  }
  return null;
 };
 const body=blank();
 const document={querySelector:find,querySelectorAll:()=>[],addEventListener(){},createElement:blank,body,documentElement:blank()};
 const world={
  document,console,URLSearchParams,structuredClone,
  location:{search:'',protocol:'file:',reload(){throw Error('El juego ha pedido recargar')}},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},
  navigator:{},matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}disconnect(){}},
  getComputedStyle:()=>({getPropertyValue:()=>''}),Image:class{},
  // Las animaciones terminan al momento. Los avisos por inactividad
  // empiezan a los seis segundos y aquí nunca llegan a sonar.
  setTimeout(fn,ms){if(ms<5000)queueMicrotask(fn);return 0},clearTimeout(){},setInterval(){},
  addEventListener(){}
 };
 world.window=world;
 vm.createContext(world);
 script.runInContext(world);
 const v=world.valle;
 v.skipLessons();
 return {
  v,store,
  screen(){
   const box=dialog.open?dialog:stage;
   return {modal:dialog.open,buttons:box.buttons(),text:box.text()};
  },
  async press(id){
   const el=(dialog.open?dialog:stage).node(id);
   if(typeof el?.onclick!=='function')throw Error('No existe el botón '+id);
   await el.onclick({detail:1});
   await settle(v);
  }
 };
}
async function settle(v){
 for(let n=0;v.busy;n++){
  if(n>5000)throw Error('La partida no termina de responder');
  await new Promise(resolve=>setImmediate(resolve));
 }
 await new Promise(resolve=>setImmediate(resolve));
}
module.exports={open,settle,modules};
