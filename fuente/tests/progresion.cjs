// Desde la raíz: node fuente/tests/progresion.cjs [número de partidas por casilla]
const M=require('../engine'),T=require('../talentos');
const D=require('../camino/profundidad'),C=require('../gen2/curva.cjs'),rows=require('../gen2/curva.json');
const {mk}=require('../gen/strong');
const J=require('../camino/avance'),Lessons=require('../camino/inicio');
const assert=require('node:assert/strict');
const repetitions=Number(process.argv[2])||80;
// El jugador de prueba tiene su propio azar para imaginar posibles jugadas.
// Las cinco partidas comparables de cada ronda arrancan con las mismas semillas.
let seed=1;
const pick=mk(3,.7,1.5,6,()=>{
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return seed/4294967296;
});
function profile(name,paths,lv=0,rb=0){
 const s={name,talents:[],lvl:lv,pe:2000,rb};
 for(const target of paths)T.learn(s,target);
 s.peTotal=2000-s.pe;s.pe=0;
 return s;
}
const profiles=[
 profile('Inicio',[]),
 profile('Aprendiz',['espejo','tiempo','forja','cantera']),
 profile('Experto',['espejo','tiempo','forja','margen','taller','seismo']),
 profile('Regreso',['espejo','tiempo','forja','margen','taller','seismo'],50,1),
 profile('Maestro',['pureza','titan','fusion','instante','magnetita','biblioteca'],100,3)
];
function simulate(s,k,d){
 const L=D.board(C.raw(d,k),k,d,rows);
 const state={...s,lvl:Math.max(s.lvl,k),rb:d+s.rb};
 const po=T.campaign(state,k,d,L,D.base(state,T.levels(s.talents)));
 let wins=0,used=0;
 for(let trial=1;trial<=repetitions;trial++){
  seed=(trial*1000+k)>>>0;
  const powerTier=d?3:J.powers({...s,lvl:Math.max(s.lvl,k)}).length;
  const g=M.newGame(L,{...po,powerTier,extraMoves:po.extra,boosters:po.ini.slice(),seed:trial*1000+k,...(!d&&k===1?Lessons.setup(M,L,k,po):{})});
  for(let turn=0;!g.over&&turn<L.moves+po.extra+8;turn++){
   const j=(!d&&k===1?Lessons.target(M,g,1)[0]:undefined)??pick(g);if(j<0)break;
   M.tap(g,j);
  }
  assert(g.over||!M.hasMove(g),'Partida sin fin en '+k);
  assert(g.used<=L.moves+po.extra+6);
  assert(g.score>=0&&Number.isFinite(g.score));
  if(g.win){wins++;used+=g.used}
 }
 return `${Math.round(wins*100/repetitions)}% / ${wins?(used/wins).toFixed(1):'–'}`;
}
console.log('Victoria y jugadas medias al ganar. Sin mochila, mascotas ni pasivas de Renacer.');
const results={};
for(const [d,keys] of [[0,[1,5,8,10,12,15,19,20,22,25,30,31,38,40]],[1,[1,6,9,10,18,30]],[3,[2,6,10,30,60]]]){
 for(const k of keys){
  const row=results[d+'-'+k]={};
  for(const s of profiles)row[s.name+' ('+s.peTotal+' PE)']=simulate(s,k,d);
 }
}
console.table(results);
