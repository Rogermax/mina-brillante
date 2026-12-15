// node stars.js k -> prints [k,t2,t3]
const M=require('../engine.js'),{mk}=require('./strong.js'),S=mk(8,.3,0,8),fs=require('fs');
const k=+process.argv[2];let L;
if(k<=30){const LV=require('../levels.js'),MV=require('../moves.json');L={...LV[k-1],moves:MV[k-1]}}else L=JSON.parse(fs.readFileSync(`${__dirname}/out/${k}.json`)).L;
const help=L.cls==='H'||L.cls==='M',o=help?{boosters:['dyn','bomb','star'],extraMoves:5}:{};
const sc=[];for(let n=0;n<200;n++){const G=M.newGame(L,o);while(!G.over){const i=S(G);if(i<0)break;M.tap(G,i)}if(G.win)sc.push(M.finalScore(G))}
sc.sort((a,b)=>a-b);const q=p=>sc[Math.min(sc.length-1,Math.floor(p*sc.length))],r=x=>Math.round(x/50)*50;
let t2,t3;if(sc.length>=4){t2=r(q(.2));t3=r(q(.65));if(t3<=t2)t3=t2+100}else{t2=0;t3=0}
console.log(JSON.stringify([k,t2,t3,sc.length]));
