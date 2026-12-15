const assert=require('node:assert/strict');
const R=require('../salas.js');
for(let level=1;level<=600;level++){
 const b=R.water(level);
 assert.deepEqual(b,R.water(level));
 assert(R.flood(b).size<b.goal.length);
 assert(b.par>0);
 assert(!R.rotate(b,b.spring));
 const i=b.pipes.findIndex((p,i)=>b.goal[i]!==p);
 const initial=b.pipes.slice();
 assert(R.rotate(b,i));assert(R.undoWater(b));assert.deepEqual(initial,b.pipes);
 const c=structuredClone(b);
 assert(R.helpWater(c).length>=1);
 assert(!R.undoWater(c));
 for(let k=0;k<b.pipes.length;k++){
  const n=R.rotations(b.pipes[k],b.goal[k]);assert(n<=3);
  for(let j=0;j<n;j++)assert(R.rotate(b,k));
 }
 assert.equal(b.history.length,b.par);
 assert.equal(R.flood(b).size,b.pipes.length);
 assert.equal(R.rating('agua',b),3);
 const a=R.stars(level),orig=structuredClone(a);
 assert.deepEqual(a,R.stars(level));
 assert.equal(a.pieces.length%2,0);
 assert(R.pairs(a).length>0);
 const [x,y]=R.pairs(a)[0];
 assert(!R.match(a,x,x));assert(R.match(a,x,y));assert(!R.match(a,x,y));
 assert(R.undoStars(a));assert.deepEqual(a.pieces,orig.pieces);
 while(R.pairs(a).length&&a.pieces.some(v=>v>=0))assert(R.match(a,...R.pairs(a).at(-1)));
 if(a.pieces.some(v=>v>=0)){
  const path=R.helpStars(a);assert(path.length);
  for(const pair of path)assert(R.match(a,...pair));
 }
 assert(a.pieces.every(v=>v===-1));
 assert(!R.undoStars({...a,history:[]}));
}
console.log('OK · 600 acueductos y 600 partidas de Astrolabio, con ayuda, deshacer y final.');
