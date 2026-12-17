// Capítulo de prueba. No conoce ni lee las partidas de Mina Brillante.
const Valley=(()=>{
 const sites=[
  {id:0,spot:2,key:'bridge',short:'Puente',name:'El puente del río',object:'Piedra del arco',icon:'arch',earn:70,price:120,
   level:'La veta de rubíes',task:'Recoge 9 rubíes. Toca grupos de dos o más gemas iguales que estén juntas.',
   intro:'Busca en la mina la piedra que falta para unir las dos orillas.',
   ready:'La piedra encaja en el centro del arco. Ya puedes unir las dos orillas.',
   benefit:'Abre dos rutas en la mina.',
   after:'El puente vuelve a estar en pie. Ahora eliges por dónde seguir.'},
  {id:1,spot:6,key:'mill',short:'Molino',name:'El molino de agua',object:'Engranaje',icon:'gear',earn:90,price:150,
   level:'El acueducto',task:'Gira las piezas de latón para que el agua llegue a los nueve tramos.',
   intro:'La rueda lleva años parada. Al fondo de la galería oeste está el engranaje que le falta.',
   ready:'Ya tienes la pieza de cobre que conecta la rueda con la perforadora.',
   benefit:'La perforadora abre una roca vecina con cada golpe.',
   after:'El agua vuelve a mover la rueda. La perforadora rompe dos rocas juntas cuando hay otra libre al lado.'},
  {id:2,spot:8,key:'lens',short:'Cúpula',name:'El observatorio',object:'Lente de cristal',icon:'glass',earn:120,price:180,
   level:'El cielo reflejado',task:'Fíjate en las gemas. Cuando quieras, ocúltalas y forma las cuatro parejas.',
   intro:'El último astrónomo escondió la lente en la galería este. Sus grabados señalan secretos en la roca.',
   ready:'La lente está a salvo. Con ella puedes poner en marcha el telescopio.',
   benefit:'Señala los tesoros ocultos y localiza una cámara secreta.',
   after:'La cúpula se ha abierto. El telescopio señala los tesoros y la puerta celeste en la mina.'}
 ];
 const finds=[
  {spot:0,name:'Espiral fósil',icon:'i-fossil',story:'Este caracol de piedra recuerda que bajo el valle hubo un mar.'},
  {spot:12,name:'Prisma de río',icon:'em-prisma',story:'Al atravesarlo, la luz del molino se separa en siete colores.'},
  {spot:14,name:'Piedra de luna',icon:'s-g1',story:'En la cara pulida se distingue la misma luna que brilla sobre la mina.'}
 ];
 const skies=[
  {id:'clear',name:'Noche serena',icon:'s-g1',price:0},
  {id:'aurora',name:'Aurora boreal',icon:'em-prisma',price:60},
  {id:'shower',name:'Estrellas fugaces',icon:'s-g4',price:60}
 ];
 const planetarium=80;
 const create=()=>({version:1,coins:150,dug:[],won:[],built:[],sky:'clear',skies:['clear'],help:[],sound:false,stars:[]});
 const neighbors=i=>[i-5,i+5,...(i%5?[i-1]:[]),...(i%5!==4?[i+1]:[])].filter(v=>v>=0&&v<15);
 const siteAt=i=>sites.find(s=>s.spot===i);
 const findAt=i=>finds.find(s=>s.spot===i);
 const side=i=>![1,2,3,6,7,8].includes(i);
 function mayDig(s,i){
  if(!Number.isInteger(i)||i<0||i>14||s.dug.includes(i))return false;
  if(i===2)return true;
  if(!s.built.includes(0))return false;
  if(i===1||i===3)return true;
  if(i===6)return s.dug.includes(1);
  if(i===8)return s.dug.includes(3);
  if(i===7)return s.built.includes(1)&&s.built.includes(2);
  return neighbors(i).some(n=>s.dug.includes(n));
 }
 function dig(s,i){
  if(!mayDig(s,i))return null;
  const opened=[i];
  s.dug.push(i);
  if(s.built.includes(1)&&i!==7){
   // La perforadora evita saltarse la entrada a un reto y no cobra por la segunda roca.
   const extra=neighbors(i).find(j=>side(j)&&mayDig(s,j));
   if(extra!=null){s.dug.push(extra);opened.push(extra)}
  }
  let coins=0;
  for(const n of opened)coins+=siteAt(n)?0:n===7?80:findAt(n)?25:10;
  s.coins+=coins;
  return {opened,coins,finds:opened.map(findAt).filter(Boolean)};
 }
 function win(s,id){
  const q=sites[id];
  if(!q||!s.dug.includes(q.spot)||s.won.includes(id))return false;
  s.won.push(id);s.coins+=q.earn;return true;
 }
 function build(s,id){
  const q=sites[id];
  if(!q||!s.won.includes(id)||s.built.includes(id)||s.coins<q.price)return false;
  s.coins-=q.price;s.built.push(id);return true;
 }
 function color(s,id){
  const sky=skies.find(k=>k.id===id);
  if(!sky||!s.dug.includes(7))return false;
  if(!s.skies.includes(id)){
   if(s.coins<sky.price)return false;
   s.coins-=sky.price;s.skies.push(id);
  }
  s.sky=id;return true;
 }
 function validStars(seq){
  return Array.isArray(seq)&&seq.length>=3&&seq.length<=24&&new Set(seq).size>=3&&
   seq.every((v,i)=>Number.isInteger(v)&&v>=0&&v<15&&v!==seq[i-1]);
 }
 function canProject(s){return s.dug.includes(7)&&finds.every(f=>s.dug.includes(f.spot))}
 function project(s,seq){
  if(!validStars(seq)||!canProject(s))return false;
  if(!s.stars.length){
   if(s.coins<planetarium)return false;
   s.coins-=planetarium;
  }
  s.stars=seq.slice();return true;
 }
 function next(s){
  const pending=s.won.find(id=>!s.built.includes(id));
  if(pending!=null)return pending;
  for(let i=s.dug.length-1;i>=0;i--){
   const q=siteAt(s.dug[i]);
   if(q&&!s.won.includes(q.id))return q.id;
  }
  return [0,1,2].find(i=>!s.built.includes(i))??3;
 }
 function restore(raw){
  if(!raw||raw.version!==1||!['dug','won','built','help','skies'].every(k=>Array.isArray(raw[k])))return create();
  const s=create();s.sound=!!raw.sound;
  // Reconstruir ingresos y gastos a partir de los hitos ya guardados.
  for(const i of raw.dug){
   if(!mayDig(s,i))return create();
   s.dug.push(i);s.coins+=siteAt(i)?0:i===7?80:findAt(i)?25:10;
   const q=siteAt(i);
   if(q&&raw.won.includes(q.id))win(s,q.id);
   for(const id of raw.built)if(s.won.includes(id))build(s,id);
  }
  for(const key of ['won','built'])s[key].sort((a,b)=>raw[key].indexOf(a)-raw[key].indexOf(b));
  s.help=[...new Set(raw.help.filter(id=>sites.some(q=>q.id===id)))];
  for(const id of raw.skies)color(s,id);
  color(s,raw.sky);
  project(s,raw.stars);
  return s;
 }
 return {sites,finds,skies,create,neighbors,siteAt,findAt,mayDig,dig,win,build,color,next,restore,planetarium,validStars,canProject,project};
})();
if(typeof module!=='undefined')module.exports=Valley;
