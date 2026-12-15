const assert=require('node:assert/strict');
const M=require('../engine'),T=require('../talentos');
const s={talents:[],lvl:1};
const make=(guardian,guardia=0,power=false)=>{
 const L=require('../gen2/out/0_'+(guardian+1)*10+'.json').L;
 const opts=T.campaign(s,(guardian+1)*10,0,L,{extra:0,pow:[5,7,9],ini:[],bias:0});
 assert.equal(opts.guardian,guardian);
 const g=M.newGame(L,{...opts,seed:31010,talents:{guardia},boosters:power?['dyn']:[]});
 assert.equal(g.bossCycle,guardia?4:3);
 return g;
};
for(const guardian of [0,1,2])for(const extra of [0,1]){
 const g=make(guardian,extra),cycle=3+extra;
 for(let i=1;i<=cycle;i++){
  const choice=M.candidates(g).find(c=>c.grp);
  const frames=M.tap(g,choice.i);
  const fx=frames.find(f=>f.fx?.type==='boss')?.fx;
  if(i<cycle)assert(!fx);
  else{
   assert.equal(fx.guardian,guardian);
   assert.equal(fx.cells.length,2);
   for(const pos of fx.cells){
    if(guardian===0)assert.equal(g.cells[pos].foe,1);
    else if(guardian===1)assert.equal(g.ice[pos],1);
    else assert(Number.isInteger(g.cells[pos].ch));
   }
  }
  assert.equal(M.goalsLeft(g),g.goal.b,'El ataque no crea un objetivo obligatorio');
 }
 const alt=make(guardian,extra,true);
 alt.used=cycle-1;
 const frames=M.tap(alt,alt.cells.findIndex(c=>c&&c.k==='p'));
 assert.equal(frames.some(f=>f.fx?.type==='parry'),guardian===2);
 assert.equal(frames.some(f=>f.fx?.type==='boss'),guardian!==2);
}
console.log('OK · Tres guardianes, anticipación de ataques, interrupción y efecto de Guardia.');
