// node cal2.js d k  -> out/d_k.json
const M=require('../engine.js'),{gen}=require('./gen2.js'),{mk,sim}=require('../gen/strong.js');const S=mk(8,.3,0,8);const B=['dyn','bomb','star'];
const d=+process.argv[2],k=+process.argv[3],N=+(process.argv[4]||90);const kit={extra:Math.min(d,3),boosters:d>=1?['dyn']:[]};
function bs(f,t,lo,hi){if(f(hi)<t)return-1;while(lo<hi){const m=(lo+hi)>>1;if(f(m)>=t)hi=m;else lo=m+1}return lo}
let sc=1;for(let att=0;att<14;att++){const L=gen(d,k,att>>2,sc);const r=(m,o={})=>sim({...L,moves:m},N,S,{boosters:[...kit.boosters,...(o.boosters||[])],extra:kit.extra+(o.extra||0)})[0];let m;
 if(L.cls==='E'){m=bs(x=>r(x),.97,3,60);if(m>0)m+=1}else if(L.cls==='N')m=bs(x=>r(x),.75,3,60);else if(L.cls==='H')m=bs(x=>r(x,{boosters:B,extra:5}),.5,3,70);else m=bs(x=>r(x,{boosters:B,extra:5}),.12,3,70);
 if(m<0){sc*=.65;continue}if(m<12&&att<9){sc*=1.5;continue}if(m>36){sc*=.75;continue}L.moves=m;L.sc=+sc.toFixed(3);
 // umbrales de estrellas (puntos) con el mismo kit
 const scs=[];const o={boosters:[...kit.boosters,...(L.cls==='H'||L.cls==='M'?B:[])],extraMoves:kit.extra+(L.cls==='H'||L.cls==='M'?5:0)};
 for(let n=0;n<150;n++){const G=M.newGame(L,o);while(!G.over){const i=S(G);if(i<0)break;M.tap(G,i)}if(G.win)scs.push(M.finalScore(G))}
 scs.sort((a,b)=>a-b);const q=p=>scs[Math.min(scs.length-1,Math.floor(p*scs.length))],rd=x=>Math.round(x/50)*50;L.st=scs.length>=4?[rd(q(.2)),Math.max(rd(q(.65)),rd(q(.2))+100)]:[0,0];
 const res={listo:r(m),ayuda:r(m,{boosters:B,extra:5})};
 require('fs').writeFileSync(`${__dirname}/out/${d}_${k}.json`,JSON.stringify({L,res}));console.log(d,k,L.cls,L.mech.join('+'),m,JSON.stringify(res));process.exit(0)}
console.log(d,k,'FALLO')
