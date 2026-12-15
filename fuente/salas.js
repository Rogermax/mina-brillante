// Dos puzles reproducibles. El número de nivel determina la misma partida inicial.
const Rooms=(()=>{
 function dice(seed){
  let x=seed>>>0;
  return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)};
 }
 function shuffleWith(list,rand){
  for(let i=list.length-1;i>0;i--){const j=rand(i+1);[list[i],list[j]]=[list[j],list[i]]}
  return list;
 }
 // Norte, este, sur y oeste. Una conexión solo conduce si se corresponde
 // con una abertura de la pieza contigua.
 const dir=[1,2,4,8];
 function turn(mask){return ((mask<<1)&15)|(mask>>3)}
 function rotations(a,b){
  for(let i=0;i<4;i++){if(a===b)return i;a=turn(a)}
  return Infinity;
 }
 function neighbor(n,i,d){
  if(d===0)return i>=n?i-n:-1;
  if(d===1)return i%n<n-1?i+1:-1;
  if(d===2)return i<n*(n-1)?i+n:-1;
  return i%n?i-1:-1;
 }
 function flood(board){
  const wet=new Set([board.spring]);
  for(const i of wet){
   for(let d=0;d<4;d++){
    const j=neighbor(board.n,i,d);
    if(j>=0&&(board.pipes[i]&dir[d])&&(board.pipes[j]&dir[(d+2)%4]))wet.add(j);
   }
  }
  return wet;
 }
 function water(level){
  const rand=dice(0xada6ce+level*599);
  const n=level<=3?3:level<=10?4:level<=24?5:level%5===0?6:5;
  const spring=level===1?0:rand(n*n);
  // Árbol de expansión. Al haber exactamente N-1 uniones, un tablero completo
  // y conectado no tiene fugas.
  const goal=Array(n*n).fill(0),reached=new Set([spring]);
  while(reached.size<goal.length){
   const links=[];
   for(const i of reached)for(let d=0;d<4;d++){
    const j=neighbor(n,i,d);
    if(j>=0&&!reached.has(j))links.push([i,d,j]);
   }
   const [i,d,j]=links[rand(links.length)];
   goal[i]|=dir[d];goal[j]|=dir[(d+2)%4];reached.add(j);
  }
  const pipes=goal.slice(),locked=[spring];
  const options=shuffleWith(goal.map((v,i)=>i).filter(i=>i!==spring&&goal[i]!==15),rand);
  const changes=Math.min(options.length,level<4?level+1:Math.floor(n*n*Math.min(.8,.3+.02*level)));
  for(let k=0;k<changes;k++){
   const i=options[k];
   let count=level<=2?3:1+rand(3);
   while(count--)pipes[i]=turn(pipes[i]);
   if(pipes[i]===goal[i])pipes[i]=turn(pipes[i]);
  }
  // Las dos primeras galerías enseñan el giro sin distraer con piezas que ya encajan.
  if(level<=2)locked.push(...options.slice(changes));
  const par=pipes.reduce((total,x,i)=>total+rotations(x,goal[i]),0);
  return {level,n,spring,pipes,goal,locked,par,history:[],hints:0};
 }
 function rotate(b,i){
  if(!Number.isInteger(i)||i<0||i>=b.pipes.length||b.locked.includes(i)||b.pipes[i]===15)return false;
  b.pipes[i]=turn(b.pipes[i]);b.history.push(i);return true;
 }
 function undoWater(b){
  if(!b.history.length)return false;
  const i=b.history.pop();
  b.pipes[i]=turn(turn(turn(b.pipes[i])));return true;
 }
 function helpWater(b){
  const wet=flood(b);
  const errors=b.pipes.map((p,i)=>p===b.goal[i]?-1:i).filter(i=>i>=0);
  errors.sort((i,j)=>Number(wet.has(j))-Number(wet.has(i)));
  if(!errors.length)return [];
  const fixed=errors.slice(0,Math.min(3,Math.max(1,Math.floor(errors.length/2))));
  b.hints++;b.used=(b.used||0)+b.history.length;b.history=[];
  for(const i of fixed){b.pipes[i]=b.goal[i];b.locked.push(i)}
  return fixed;
 }
 // Astrolabio. Una ficha se puede retirar si no está cubierta y tiene al menos
 // un lado libre. Las posiciones se miden en medias fichas.
 function layout(level){
  const w=level<3?4:5,h=level<3?3:level<6?4:level<12?5:6;
  const slots=[];
  const layer=(cols,rows,z)=>{
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    slots.push({x:w-cols+2*x,y:h-rows+2*y,z});
   }
  };
  layer(w,h,0);
  if(level===2)layer(2,1,1);
  else if(level>=3&&level<6)layer(3,2,1);
  else if(level>=6&&level<12)layer(3,3,1);
  else if(level>=12){
   layer(level%3===0?4:3,level%3===0?3:4,1);
   if(level>=18)layer(2,level%2===0?2:1,2);
  }
  return {w,h,slots};
 }
 function topology(slots){
  return slots.map(s=>{
   let right=-1,left=-1;const above=[];
   slots.forEach((v,j)=>{
    if(v.z>s.z&&Math.abs(v.x-s.x)<2&&Math.abs(v.y-s.y)<2)above.push(j);
    if(v.z===s.z&&s.y===v.y){
     if(v.x===s.x+2)right=j;
     if(v.x===s.x-2)left=j;
    }
   });
   return {right,left,above};
  });
 }
 function available(top,pieces,i){
  if(!(pieces[i]>=0))return false;
  const {right,left,above}=top[i];
  return (!(pieces[left]>=0)||!(pieces[right]>=0))&&!above.some(j=>pieces[j]>=0);
 }
 function opens(b){
  const top=topology(b.slots);
  return b.pieces.flatMap((_,i)=>available(top,b.pieces,i)?[i]:[]);
 }
 function pairs(b){
  const free=opens(b),result=[];
  for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++)
   if(b.pieces[free[i]]===b.pieces[free[j]])result.push([free[i],free[j]]);
  return result;
 }
 // Se asignan los símbolos siguiendo un orden de retirada válido. Así siempre
 // existe al menos una solución, también después de pedir ayuda.
 function deal(b,rand){
  const top=topology(b.slots),tiles=b.pieces.slice();
  const order=[],skipped=new Set();
  function visit(){
   const key=tiles.map(t=>t<0?'0':'1').join('');
   if(skipped.has(key))return false;
   if(!key.includes('1'))return true;
   const free=shuffleWith(tiles.flatMap((_,i)=>available(top,tiles,i)?[i]:[]),rand);
   free.sort((i,j)=>b.slots[j].z-b.slots[i].z);
   for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++){
    const l=free[i],r=free[j],x=tiles[l],y=tiles[r];
    tiles[l]=tiles[r]=-1;order.push([l,r]);
    if(visit())return true;
    order.pop();tiles[l]=x;tiles[r]=y;
   }
   skipped.add(key);return false;
  }
  if(!visit())return null;
  const count=Math.min(12,b.level<3?6:8+Math.floor(b.level/4));
  const glyphs=shuffleWith(Array.from({length:12},(_,i)=>i),rand);
  const deck=shuffleWith(order.map((_,i)=>glyphs[i%count]),rand);
  order.forEach(([i,j],k)=>b.pieces[i]=b.pieces[j]=deck[k]);
  return order;
 }
 function stars(level){
  const geom=layout(level);
  const b={level,...geom,pieces:Array(geom.slots.length).fill(0),history:[],undos:0,hints:0};
  if(!deal(b,dice(847689+level*1543)))throw Error('Distribución de fichas imposible');
  return b;
 }
 function match(b,i,j){
  if(i===j||!Number.isInteger(i)||!Number.isInteger(j)||b.pieces[i]!==b.pieces[j])return false;
  const free=opens(b);
  if(!free.includes(i)||!free.includes(j))return false;
  b.history.push([i,j,b.pieces[i]]);
  b.pieces[i]=b.pieces[j]=-1;
  b.guide=null;
  return true;
 }
 function undoStars(b){
  if(!b.history.length)return false;
  const [i,j,v]=b.history.pop();
  b.pieces[i]=b.pieces[j]=v;b.undos++;b.guide=null;
  return true;
 }
 function helpStars(b){
  const rand=dice(93837+b.level*717+b.hints*167);b.hints++;
  let path=deal(b,rand);
  if(!path){
   // Cuando ni siquiera hay dos posiciones libres, compacta las fichas restantes.
   const remaining=b.pieces.filter(v=>v>=0).length;
   b.pieces=b.slots.map((_,i)=>i<remaining?0:-1);
   path=deal(b,rand);
  }
  b.history=[];b.guide=path[0];return path;
 }
 function rating(id,b){
  if(id==='agua'){
   const moves=(b.used||0)+b.history.length;
   return b.hints?1:moves<=b.par?3:moves<=b.par+Math.ceil(b.par/2)?2:1;
  }
  return b.hints?1:b.undos?2:3;
 }
 return {water,rotate,undoWater,flood,helpWater,turn,rotations,stars,opens,pairs,match,undoStars,helpStars,rating};
})();
if(typeof module!=='undefined')module.exports=Rooms;
