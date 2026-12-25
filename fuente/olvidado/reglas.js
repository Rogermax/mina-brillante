// Una veta entera. Un golpe se propaga primero por las piedras más próximas
// al grupo. Su potencia es fija para comparar herramientas en igualdad.
const ORE=(()=>{
 const tools=['Madera','Piedra','Hierro','Diamante'];
 const gems=['Rubí','Zafiro','Esmeralda','Topacio','Amatista'];
 const power=tier=>3**tier;
 const distance=(G,i,j)=>Math.abs(i%G.W-j%G.W)+Math.abs(Math.floor(i/G.W)-Math.floor(j/G.W));
 const rocks=G=>G.cells.flatMap((c,i)=>c?.k==='r'?[i]:[]);
 const cargo=G=>G.cells.flatMap((c,i)=>c?.k==='n'?[i]:[]);
 const remaining=G=>G.L.parcel!=null?G.goal.g[G.L.parcel]:G.L.haul?cargo(G).reduce((n,i)=>n+(G.H-1-Math.floor(i/G.W)),0):rocks(G).reduce((n,i)=>n+G.cells[i].hp,0);
 const trial={title:'La misma roca',seed:15283,lab:true,moves:24,colors:4,
  map:['......','..22..','...22.','..22..','.22...','..2...'],
  layout:['001223','132230','210231','001211','122000','332102']};
 function create(stage,tier,skills={}){
  const level={...stage,goals:{rocks:!stage.haul&&stage.parcel==null,gold:stage.haul||0,gems:stage.gems||{}}};
  const trained=skills.forge&&!stage.first;
  const star=trained&&skills.starlight;
  const G=MINA.newGame(level,{seed:stage.seed,layout:stage.layout,
   extraMoves:skills.carriage?1:0,powerTier:star?3:trained?2:stage.powers||0,pow:trained?[5,6,star?8:9]:undefined,
   // En las vetas de hierro las bombas quintuplican el impacto y los cohetes lo triplican.
   talents:stage.forge&&trained?{honda:50,mechas:25}:{}});
  G.tier=tier;G.strength=power(tier)+(tier===2&&skills.tip?3:0);
  for(const i of rocks(G)){
   const r=G.cells[i];r.hp=r.max=stage.hp||r.hp;
  }
  if(level.sample!=null)G.goal.r=1;
  G.total=remaining(G);
  return G;
 }
 function strike(G,group,adjacent,hit){
  let energy=G.strength??power(G.tier);
  if(G.L.crystal){
   if(G.tier>=4){
    // Al volver con acero la onda llega un paso más lejos y rompe los
    // dos anillos de un golpe.
    for(const i of rocks(G))if(group.some(j=>distance(G,i,j)<=2))hit(i,2);
   }else for(const i of adjacent)hit(i,1);
   return;
  }
  if(G.L.sample!=null){hit(G.L.sample,energy);return}
  if(G.L.largeGroup&&group.length>=4)energy*=2;
  if(G.L.rune!=null&&G.L.rune===G.strikeColor)energy*=3;
  if(!G.L.lab&&G.L.bonus&&adjacent.size)energy*=2;
  const pool=rocks(G);
  const gap=i=>Math.min(...group.map(j=>distance(G,i,j)));
  pool.sort((i,j)=>gap(i)-gap(j)||distance(G,i,group[0])-distance(G,j,group[0])||i-j);
  while(pool.length&&energy>0){
   const i=pool.shift(),d=Math.min(G.cells[i].hp,energy);
   hit(i,d);energy-=d;
   if(energy>0)pool.sort((a,b)=>distance(G,a,i)-distance(G,b,i)||gap(a)-gap(b));
  }
 }
 function tap(G,i){
  // La pista marca un grupo entero. Usar la misma casilla de origen en
  // todo el grupo evita cambiar el lugar de la bomba o el orden de caída
  // por haber tocado un extremo en vez del otro.
  if((G.L.guard||G.L.rail||G.L.haul||G.L.forge||G.L.crystal||G.L.eclipse)&&G.cells[i]?.k==='g'){
   const part=MINA.group(G,i);
   i=!G.used&&part.includes(G.L.teach)?G.L.teach:Math.min(...part);
  }
  const boost=G.L.guard&&G.cells[i]?.k==='p';
  if(G.L.rune!=null)G.strikeColor=G.cells[i]?.c;
  const wake=G.starWake&&!G.used&&G.cells[i]?.k==='g',normal=G.pw;
  if(wake)G.pw=[2,2,2];
  const frames=MINA.tap(G,i,strike);
  if(wake)G.pw=normal;
  if(frames&&boost&&!G.win)MINA.addMoves(G,2);
  return frames;
 }
 function descent(G,c){
  const area=c.p?MINA.powerArea(G,c.i,c.p):c.grp;
  let score=0;
  for(const i of cargo(G)){
   const below=area.filter(j=>j>i&&(j-i)%G.W===0).length;
   const near=!c.p&&area.some(j=>distance(G,i,j)===1);
   const potential=Math.min(G.H-1-Math.floor(i/G.W),below+(near?1:0));
   score+=18*potential+(potential&&potential===G.H-1-Math.floor(i/G.W)?5:0);
  }
  return score+area.length;
 }
 function parcelValue(G,c){
  const area=c.p?MINA.powerArea(G,c.i,c.p):c.grp;
  const gems=area.filter(i=>G.cells[i]?.k==='g'&&G.cells[i].c===G.L.parcel).length;
  return 12*gems+area.length+(!c.p&&area.length>=5?5:0);
 }
 // Una veta del cráter solo se abre desde los cuatro lados. Se valora
 // antes romper el último sello que fabricar otro poder lejos de él.
 function veinValue(G,c){
  const area=c.p?MINA.powerArea(G,c.i,c.p):c.grp;
  let points=0;
  for(const i of rocks(G)){
   const direct=c.p&&area.includes(i);
   const nearby=area.some(j=>(!c.p||j===c.i||G.cells[j]?.k==='g')&&distance(G,i,j)===1);
   const wave=!c.p&&G.tier>=4&&area.some(j=>distance(G,i,j)===2);
   if(direct||nearby||wave)points+=G.cells[i].hp===1||direct||G.tier>=4?32:22;
  }
  const made=c.p?null:MINA.powerFor(G,c.grp);
  return points+(made==='star'?23:made==='bomb'?15:made?9:0)+Math.min(11,area.length);
 }
 function suggest(G){
  if(G.starter!=null&&!G.used)return [G.starter];
  if(G.L.teach!=null&&!G.used)return MINA.group(G,G.L.teach);
  let max=-1,best=null;
  for(const c of MINA.candidates(G)){
   const g=c.grp||[c.i];
   const near=rocks(G).some(i=>g.some(j=>distance(G,i,j)===1));
   const score=G.L.rune!=null?(c.p?4:(G.cells[c.i].c===G.L.rune?30:0)+g.length):G.L.crystal?veinValue(G,c):G.L.parcel!=null?parcelValue(G,c):G.L.haul?descent(G,c):c.p?35:g.length+(near&&G.L.bonus?15:0)+(G.goal.g[G.cells[c.i].c]>0?10:0);
   if(score>max){best=g;max=score}
  }
  return best||[];
 }
 return {tools,gems,power,trial,create,remaining,tap,suggest,distance,rocks,cargo};
})();
