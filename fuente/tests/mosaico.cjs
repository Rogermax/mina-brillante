const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
let seed=28;
const r=(a,b)=>a+Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*(b-a+1));
const M=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../mosaico.js'),'utf8')+'\nMosaic',{r});
const initial=M.fresh();
assert(!M.cells(initial.board,3,4));
assert(!M.cells(initial.board,4,30));
assert(!M.play(initial,2,35));
for(const [id,p] of M.shapes.entries()){
 assert.deepEqual([...p[0]],[0,0]);
 const result=M.cells(initial.board,id,7);
 assert.equal(new Set(result).size,p.length);
}
const cross=M.fresh();
cross.tray=[0,null,null];
for(let i=1;i<6;i++)cross.board[i]=cross.board[6*i]=1;
const cleared=M.play(cross,0,0);
assert(cleared.board.every(v=>!v));
assert.equal(cleared.cleared,2);
assert.equal(cleared.score,410);
assert.equal(cross.score,0);
assert.equal(cross.board[1],1);
let saves=0;
for(let trial=0;trial<500;trial++){
 let m=M.fresh();
 for(let t=0;t<200;t++){
  const options=[];
  m.tray.forEach((v,slot)=>m.board.forEach((_,i)=>{
   if(M.cells(m.board,v,i))options.push([slot,i]);
  }));
  if(!options.length){
   assert(m.board.includes(0));assert(M.fits(m.board,0));saves++;break;
  }
  const [slot,i]=options[r(0,options.length-1)];
  const next=M.play(m,slot,i);
  assert(next.score>m.score);
  assert.equal(next.board.length,36);
  assert.equal(next.tray.length,3);
  assert(next.tray.some(k=>k!==null));
  for(let k=0;k<6;k++){
   assert(next.board.slice(k*6,k*6+6).includes(0));
   assert(next.board.filter((_,idx)=>idx%6===k).includes(0));
  }
  m=next;
 }
}
console.log('OK · 500 partidas, cruces, bordes y '+saves+' rescates posibles');
