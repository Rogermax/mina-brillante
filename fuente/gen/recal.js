const {mk,sim}=require('./strong.js');const S=mk(8,.3,0,8),B=['dyn','bomb','star'],fs=require('fs');
const k=+process.argv[2],f=`out/${k}.json`,d=JSON.parse(fs.readFileSync(f)),L=d.L;if(!L.goals.rocks)process.exit(0);
const r=(m,o={})=>sim({...L,moves:m},100,S,o)[0];
function bs(fn,t,lo,hi){while(lo<hi){const m=(lo+hi)>>1;if(fn(m)>=t)hi=m;else lo=m+1}return lo}
let m;if(L.cls==='E')m=bs(x=>r(x),.97,3,L.moves+4)+1;else if(L.cls==='N')m=bs(x=>r(x),.75,3,L.moves+4);else if(L.cls==='H')m=bs(x=>r(x,{boosters:B,extra:5}),.5,3,L.moves+6);else m=bs(x=>r(x,{boosters:B,extra:5}),.12,3,L.moves+6);
console.log(k,L.cls,L.moves,'->',m);L.moves=m;fs.writeFileSync(f,JSON.stringify(d));
