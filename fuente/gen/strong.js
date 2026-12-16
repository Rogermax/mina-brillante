const M=require('../engine.js');
const clone=(G,rnd)=>Object.assign({},G,{cells:G.cells.map(c=>c&&Object.assign({},c)),goal:{...G.goal,g:Object.assign({},G.goal.g)},ice:G.ice.slice(),rnd,frames:[]});
function mk(W=3,K=.7,P=1.5,T=6,rnd=Math.random){return function(G){const cs=M.scored(G);if(!cs.length)return-1;if(cs.length===1)return cs[0].i;const left=M.goalsLeft(G);let bi=cs[0].i,bv=-1e9;
 for(const c of cs.slice(0,T)){const H=clone(G,rnd);M.tap(H,c.i);let v;if(H.win)v=1e6+H.moves;else{const n=M.scored(H);let pw=0;for(const q of H.cells)if(q&&q.k==='p')pw++;v=(left-M.goalsLeft(H))*W+(n.length?n[0].s:-50)*K+pw*P+c.s*.3}
  if(v>bv){bv=v;bi=c.i}}return bi}}
function sim(L,n,pick,o={}){let w=0,left=0;for(let k=0;k<n;k++){const G=M.newGame(L,{boosters:o.boosters||[],extraMoves:o.extra||0});while(!G.over){const i=pick(G);if(i<0)break;M.tap(G,i)}if(G.win){w++;left+=G.moves}}return [w/n,w?left/w:0]}
module.exports={mk,sim};
if(require.main===module){const LV=require('../levels.js'),MV=require('../moves.json');
 const cfgs=JSON.parse(process.argv[2]||'[[3,.7,1.5,6]]');const lv=[5,7,8,12,15,18,21,23,26,28];
 for(const cf of cfgs){const b=mk(...cf);let s=0,out=[];for(const i of lv){const [r]=sim({...LV[i],moves:MV[i]},80,b);s+=r;out.push((r*100).toFixed(0))}console.log(JSON.stringify(cf),'media',(s/lv.length*100).toFixed(0)+'%',out.join(' '))}
 let s=0;for(const i of lv){s+=sim({...LV[i],moves:MV[i]},80,G=>M.botPick(G,1))[0]}console.log('greedy media',(s/lv.length*100).toFixed(0))}
