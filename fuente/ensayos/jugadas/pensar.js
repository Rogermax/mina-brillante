// Maneras de jugar. La última mira varias jugadas por delante. Las usan las
// simulaciones y el botón de pista del ensayo.
const PENSAR=(J,random)=>{
const pick=a=>a[Math.floor(random()*a.length)];
const best=(a,f)=>{let m=-Infinity,o=[];for(const x of a){const v=f(x);if(v>m){m=v;o=[x]}else if(v===m)o.push(x)}return pick(o)};
const shot=(G,g)=>G.cells[g[0]].k==='p'?1:0;
const size=(G,g)=>G.mode==='suma'?J.sum(G,g):g.length;
const bots={
 azar:G=>pick(pick(J.candidates(G))),
 // Lanza los poderes en cuanto los ve, como en perfiles-valle.
 grande:G=>pick(best(J.candidates(G),g=>shot(G,g)*1000+size(G,g))),
 pegado:G=>pick(best(J.candidates(G),g=>(shot(G,g)||J.touching(G,g).length?1000:0)+size(G,g))),
 // Rompe si puede. Si no, el grupo más grande.
 rompe:G=>pick(best(J.candidates(G),g=>gain(G,g)*1000+size(G,g))),
 piensa:G=>think(G)
};
function gain(G,g){
 if(!shot(G,g))return J.hits(G,g).length;
 const b=J.blast(G,g[0]);
 return b.area.reduce((n,i)=>n+(G.cells[i]?.k==='r'?Math.min(G.cells[i].n,b.power):0),0);
}
function value(G){
 if(G.win)return 100+G.moves*2;
 let v=-12*G.left;
 if(G.mode==='poder')for(const c of G.cells)if(c?.k==='r')v-=4*c.n;
 return v;
}
function think(G){
 const taps=[];
 for(const g of J.candidates(G)){
  // Donde se toca queda la gema fundida o el poder. Si no hay nada que
  // dejar, basta con probar una casilla.
  if(G.mode==='suma'&&!J.hits(G,g).length||J.powerFor(G,g))taps.push(...g);else taps.push(g[0]);
 }
 const K=G.mode==='color'?14:8,depth=G.mode==='color'?6:7;
 return best(taps,i=>{
  let v=0;
  for(let k=0;k<K;k++){
   const C=J.clone(G);C.seed=Math.floor(random()*2**31);
   J.tap(C,i);
   for(let d=0;d<depth&&!C.over;d++)J.tap(C,random()<.75?bots.rompe(C):bots.azar(C));
   v+=value(C);
  }
  return v;
 });
}
return bots;
};
if(typeof module!=='undefined')module.exports=PENSAR;
