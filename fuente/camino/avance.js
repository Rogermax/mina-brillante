// Hitos de la mina. La estación y la casa consultan las mismas reglas que la portada.
const Journey=(()=>{
 const valleyKey='valle-de-las-estrellas-prueba-v1',gameKey='mina-brillante-v1';
 // El enlace de evaluación conserva la ruta de esta pestaña, separada del guardado habitual.
 const preview=typeof location!=='undefined'&&new URLSearchParams(location.search).get('ensayo')==='1';
 const storage=()=>preview?sessionStorage:localStorage;
 const link=path=>preview?path+(path.includes('?')?'&':'?')+'ensayo=1':path;
 const powerSteps=[
  {id:'dyn',at:4,title:'Cohete',icon:'s-dynH',text:'Con cinco gemas juntas limpias una línea. Lo probarás en el nivel 5.'},
  {id:'bomb',at:10,title:'Bomba',icon:'s-bomb',text:'A partir de siete gemas puedes crear una bomba. Pruébala en el nivel 11.'},
  {id:'star',at:20,title:'Estrella',icon:'s-star',text:'Con nueve gemas creas una estrella. Recoge todas las de un color.'}
 ];
 const wins=s=>Math.max(0,(s.lvl||1)-1,s.maxLvl||0,s.rb?30:0);
 const powers=s=>powerSteps.filter(m=>wins(s)>=m.at).map(m=>m.id);
 function reward(s,id){
  const pool=powers(s);
  return pool.includes(id)?id:pool.at(-1)||'pico';
 }
 const milestones=[
  {id:'mind',at:2,title:'Mente',icon:'s-brain',text:'Encuentra parejas de cartas para ganar una vida o un pico.'},
  {id:'tree',at:3,title:'Mejoras',icon:'em-tiempo',text:'Usa tus puntos para empezar cada nivel con un movimiento más.'},
  {id:'valley',at:5,title:'Valle',icon:'s-pico',text:'Repara el puente y tendrás un pico gratis en los niveles con rocas.'},
  {id:'train',at:7,title:'Tren del valle',icon:'rail-icon',text:'Tus victorias ya han reunido vías. Monta la locomotora para ganar otro movimiento.'},
  {id:'events',at:12,title:'Eventos',icon:'s-cal',text:'Explora el mapa de esta semana y gana poderes para la mina.'}
 ];
 const gifts=[
  'Un pico gratis en cada nivel con rocas.',
  'Un movimiento más en cada nivel con pepitas de oro.',
  'Tu mejor poder al empezar cada combate contra un guardián.'
 ];
 function read(key){
  try{return JSON.parse(storage().getItem(key))||{}}catch(e){return {}}
 }
 function village(data=read(valleyKey)){
  const built=data?.version===1&&Array.isArray(data.built)&&Array.isArray(data.won)
   ?[0,1,2].filter(i=>data.built.includes(i)&&data.won.includes(i)):[];
  return {built,started:!!(built.length||data?.version===1&&data.dug?.length)};
 }
 function progress(s,land=village()){
  const won=wins(s);
  const a=Object.fromEntries(milestones.map(m=>[m.id,won>=m.at]));
  // Una obra, talento o sala ya adquiridos siempre siguen disponibles en partidas antiguas.
  a.tree ||= !!(s.talents?.length);
  a.mind ||= !!(s.exDone||s.lamps?.length||s.mosaic||s.rooms||Object.values(s.ex||{}).some(e=>e?.plays));
  a.train ||= !!(s.tren?.built||s.tren?.path?.length||s.trainKnown);
  a.valley ||= land.started||a.train;
  a.events ||= !!(s.eventsKnown||s.seasons||s.dDone||s.wDone||s.marBest||s.secOpen);
  return {...a,won};
 }
 function benefits(land,L){
  const has=i=>land.built.includes(i);
  return {pick:has(0)&&L.goals.rocks?1:0,turn:has(1)&&L.goals.gold?1:0,star:has(2)&&L.bossHp?1:0};
 }
 return {milestones,powerSteps,powers,reward,read,village,progress,benefits,gifts,valleyKey,gameKey,preview,storage,link};
})();
if(typeof module!=='undefined')module.exports=Journey;
