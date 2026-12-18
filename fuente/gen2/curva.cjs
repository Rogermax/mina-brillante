'use strict';
// Genera los movimientos base, sin modificar los originales del generador.
// node fuente/gen2/curva.cjs [partidas por tablero] [archivo de salida]
const D=require('../camino/profundidad'),M=require('../engine'),T=require('../talentos');
const Rail=require('../tren/linea'),J=require('../camino/avance');
const levels=require('../levels'),moves=require('../moves.json');
const fs=require('node:fs'),path=require('node:path');
const routes={
 basic:['tiempo','forja','prisma','cantera','espejo','mina-botas1','margen','taller','tenacidad','seismo','fusion','instante','titan','pureza','yunque','magnetita','rescate','cruz','eterno'],
 focus:['tiempo','forja','prisma','cantera','mina-botas1','taller','margen','fusion','tenacidad','yunque','titan','instante','seismo','eterno','pureza','magnetita','rescate','cruz'],
 none:[]
};
function raw(d,k){
 const n=d?60:230,span=d?30:100;
 if(k>n)k=n-span+1+(k-1-n)%span;
 if(!d&&k<=30&&k%10)return {...levels[k-1],moves:moves[k-1]};
 return require('./out/'+(d?(d-1)%3+1:0)+'_'+k+'.json').L;
}
function player(d,k,name='basic'){
 const s={rb:d,vd:d,rt:{},talents:[],lvl:k,pe:Math.floor((k-1)*(name==='focus'?2.9:1.55)),tren:{built:0}};
 // Un perfil para calibrar, no un presupuesto obligatorio. Nunca se ajusta
 // el tablero del usuario a sus propias compras ni al número de derrotas.
 if(d)s.rt={r_mov:1,r_suerte:1};
 if(d>=2)Object.assign(s.rt,{r_pow:1,r_ini:1});
 if(d>=3)Object.assign(s.rt,{r_roca:1,r_mov:2});
 if(name==='guide'){
  const target=Math.round((k-1)*1.95);
  s.pe=target;
  T.applyPlan(s,T.propose(s,target));
 }else for(const id of routes[name])if(!T.learn(s,id))break;
 if(name==='focus')s.tren.built=d||k>=120?24:k>=25?8:0;
 else if(d||k>=45)s.tren.built=4;
 return s;
}
function options(s,L){
 const k=s.lvl,d=s.vd,po=Rail.gear(s,k,L,T.campaign(s,k,d,L,D.base(s,T.levels(s.talents))));
 const powers=J.powers(s);
 return {...po,powerTier:powers.length,extraMoves:po.extra,boosters:po.ini.filter(id=>powers.includes(id))};
}
function play(L,opts,i,skill=.85){
 const g=M.newGame(L,{...opts,seed:i*545+32037});
 let state=i*99989;
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 while(!g.over){
  const best=M.scored(g);
  const c=random()<skill?best[0]:best[Math.floor(random()*Math.min(4,best.length))];
  if(!c||!M.tap(g,c.i))throw Error('Sin jugada válida en '+L.map);
 }
 return g;
}
function calibrate(d,k,reps){
 const L=D.shape(raw(d,k),k,d);
 if(!d&&k<=21)return L.moves;
 const s=player(d,k,k>=55&&!d?'guide':'basic'),opts=options(s,L),steps=[];
 const hard=!!L.bossHp;
 const generous={...L,moves:60};
 for(let i=1;i<=reps;i++){
  const g=play(generous,opts,i+k*197+d*503);
  steps.push(g.win?g.used-g.savedMoves-opts.extra:70);
 }
 // Descanso al principio de la galería. Dentro de ella, más exigencia cerca del guardián.
 const late=Math.min(1,Math.max(0,(k-20)/50));
 const normal=L.cls==='E'?.79:L.cls==='M'?.38:L.cls==='H'?.49:.62;
 const q=hard?.31:Math.max(.24,normal-.18*late-.02*Math.min(3,d)-.025*(k%10-5));
 const turns=steps.sort((a,b)=>a-b)[Math.floor(q*steps.length)];
 const close=!hard&&k>=45&&(k%10===5||k%10===9);
 const push=close?(d||k<65?2:4):!hard&&k>=70&&k%10>=6?2:0;
 return Math.max(hard?10:7,Math.min(hard?(k<=30?17:20):34,turns-push));
}
if(require.main===module){
 const reps=Number(process.argv[2])||80;
 const data=[230,60,60,60].map((n,d)=>{
  const row=Array.from({length:n},(_,i)=>calibrate(d,i+1,reps));
  console.log('Profundidad',d,'·',n,'niveles. Movimientos en guardianes',row.filter((_,i)=>i%10===9).join(' '));
  return row;
 });
 fs.writeFileSync(process.argv[3]||path.join(__dirname,'curva.json'),'[\n'+data.map(a=>' '+JSON.stringify(a)).join(',\n')+'\n]\n');
}
module.exports={player,raw,options,play,calibrate};
