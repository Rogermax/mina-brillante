'use strict';
// ¿Gana quien piensa o quien toca el grupo más grande?
// node fuente/ensayos/jugadas/simular.cjs [partidas] [regla] [tablero]
const J=require('./reglas.js'),TABLEROS=require('./niveles.js'),PENSAR=require('./pensar.js');
const N=+process.argv[2]||200,only=process.argv[3],board=+process.argv[4];
let s=1;const bots=PENSAR(J,()=>{s=(s*48271)%2147483647;return s/2147483647});
function play(L,seed,bot){
 const G=J.create(L,seed);let n=0;
 while(!G.over&&n++<200)J.tap(G,bots[bot](G));
 return G;
}
module.exports={bots,play};
if(require.main===module)for(const [mode,list] of Object.entries(TABLEROS)){
 if(only&&only!==mode)continue;
 list.forEach((L,l)=>{
  if(board&&board!==l+1)return;
  const row={regla:mode,tablero:l+1};
  for(const b of Object.keys(bots)){
   const n=b==='piensa'?Math.ceil(N/4):N;let w=0;
   for(let k=0;k<n;k++)if(play(L,1000+k*7919,b).win)w++;
   row[b]=Math.round(100*w/n)+' %';
  }
  console.log(JSON.stringify(row));
 });
}
