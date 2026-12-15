const M=require('./engine.js'),LV=require('./levels.js'),MV=require('./moves.json');
const {mk,sim}=require('./strong.js');const S=mk(8,.3,0,8);const B=['dyn','bomb','star'];
const i=+process.argv[2],L=LV[i];const N=160;
const r=(m,o={})=>sim({...L,moves:m},N,S,o)[0];
function bs(f,target,lo,hi){while(lo<hi){const m=(lo+hi)>>1;if(f(m)>=target)hi=m;else lo=m+1}return lo}
let m;if(L.cls==='E')m=bs(x=>r(x),.97,3,MV[i]+6)+1;else if(L.cls==='N')m=bs(x=>r(x),.75,3,MV[i]+6);else m=bs(x=>r(x,{boosters:B,extra:5}),.5,3,MV[i]+10);
const q=(o)=>sim({...L,moves:m},300,S,o),a=(o)=>{let w=0;for(let k=0;k<300;k++){const G=M.newGame({...L,moves:m},{boosters:o.boosters||[],extraMoves:o.extra||0});while(!G.over){const j=M.botPick(G,.75);if(j<0)break;M.tap(G,j)}if(G.win)w++}return w/300};
const [s0,l0]=q({}),[s1]=q({boosters:B,extra:5});
console.log(JSON.stringify({i,cls:L.cls,old:MV[i],m,listo:s0,sobran:+l0.toFixed(1),listoAyuda:s1,medio:a({}),medioAyuda:a({boosters:B,extra:5})}))
