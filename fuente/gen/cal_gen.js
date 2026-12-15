const M=require('../engine.js'),{gen}=require('./gen.js'),{mk,sim}=require('./strong.js');const S=mk(8,.3,0,8);const B=['dyn','bomb','star'];
const k=+process.argv[2],N=100;
function bs(f,t,lo,hi){if(f(hi)<t)return-1;while(lo<hi){const m=(lo+hi)>>1;if(f(m)>=t)hi=m;else lo=m+1}return lo}
let sc=1;for(let att=0;att<12;att++){const L=gen(k,+(process.argv[3]||0),sc);const r=(m,o={})=>sim({...L,moves:m},N,S,o)[0];let m;
 if(L.cls==='E'){m=bs(x=>r(x),.97,3,60);if(m>0)m+=1}else if(L.cls==='N')m=bs(x=>r(x),.75,3,60);else if(L.cls==='H')m=bs(x=>r(x,{boosters:B,extra:5}),.5,3,70);else m=bs(x=>r(x,{boosters:B,extra:5}),.12,3,70);
 if(m<0){sc*=.6;continue}if(m<12){sc*=1.5;continue}if(m>38){sc*=.75;continue}L.moves=m;L.sc=sc;
 const res={listo:r(m),ayuda:r(m,{boosters:B,extra:5})};
 require('fs').writeFileSync(`out/${k}.json`,JSON.stringify({L,res}));console.log(k,L.cls,m,JSON.stringify(res));process.exit(0)}
console.log(k,'FALLO')
