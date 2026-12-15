const M=require('./engine.js'),LV=require('./levels.js');
const B=['dyn','bomb','star'],N=400,out=[];
const rate=(L,m,o={})=>M.simulate({...L,moves:m},{n:N,...o});
LV.forEach((L,k)=>{let m,r0,r1,r5;
 if(L.cls==='E'){for(m=4;m<80;m++)if(rate(L,m)>=.97)break;m+=2}
 else if(L.cls==='N'){for(m=4;m<80;m++)if(rate(L,m)>=.75)break}
 else{for(m=4;m<90;m++)if(rate(L,m,{boosters:B,extra:5})>=.5)break}
 r0=rate(L,m);r1=rate(L,m,{boosters:B});r5=rate(L,m,{boosters:B,extra:5});
 out.push(m);console.log(`L${k+1} ${L.cls} moves=${m} sin=${(r0*100).toFixed(0)}% conAyudas=${(r1*100).toFixed(0)}% ayudas+5mov=${(r5*100).toFixed(0)}%`)});
require('fs').writeFileSync('./moves.json',JSON.stringify(out));
