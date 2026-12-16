const assert=require('node:assert/strict');
const M=require('../engine'),T=require('../talentos');
const s={lvl:40,pe:1024,talents:[]};
for(const id of ['margen','taller','tenacidad','instante','piedra','titan'])T.learn(s,id);
assert.equal(M.resume(null),null);
assert.equal(M.resume({random:123,board:{}}),null);
let turns=0;
for(let d=0;d<=3;d++)for(let k=1;k<=60;k++){
 let L;try{L=require('../gen2/out/'+d+'_'+k+'.json').L}catch{if(d||k>30)throw Error('Nivel ausente');L={...require('../levels')[k-1],moves:require('../moves.json')[k-1]}}
 const po=T.campaign(s,k,d,L,{extra:0,pow:[5,7,9],ini:[],bias:0});
 const g=M.newGame(L,{...po,extraMoves:po.extra,boosters:po.ini,seed:9000+k});
 for(let n=0;n<40&&!g.over;n++){
  const saved=JSON.parse(JSON.stringify(M.snapshot(g))),same=M.resume(saved);
  assert(same);assert.deepEqual(saved,M.snapshot(same));
  const i=M.scored(g)[0]?.i??-1;assert(i>=0);
  M.tap(g,i);M.tap(same,i);
  const digest=t=>JSON.stringify(M.snapshot(t),(k,v)=>k==='id'?undefined:v);
  assert.equal(digest(g),digest(same));
  assert.equal(new Set(same.cells.filter(Boolean).map(c=>c.id)).size,same.cells.filter(Boolean).length);
  turns++;
 }
}
console.log('OK · '+turns+' jugadas en 240 niveles. Al retomar se conservan el azar, el tablero y los talentos.');
