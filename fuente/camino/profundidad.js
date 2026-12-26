// Reglas compartidas por la campaña y sus simulaciones. El nivel no mira el
// inventario del jugador, así que mejorar nunca encarece el mismo tablero.
const Descent=(()=>{
 const relics=[
  {id:'r_mov',name:'Paso firme',icon:'s-boot',price:[2,5,9,15,22],old:[1,1,2,2,3],label:n=>'+'+n+(n===1?' movimiento':' movimientos')+' por nivel.'},
  {id:'r_pow',name:'Mano experta',icon:'s-dynH',price:[3,8,15],old:[2,3,4],label:n=>['','Cohetes con 4 gemas.','También bombas con 6.','También estrellas con 8.'][n]},
  {id:'r_ini',name:'Bolsa del veterano',icon:'s-bomb',price:[4,9,16],old:[2,3,4],label:n=>['','Un cohete al empezar.','Un cohete y una bomba al empezar.','Los tres poderes al empezar.'][n]},
  {id:'r_roca',name:'Martillo antiguo',icon:'s-pico',price:[4,11],old:[2,4],label:n=>'Las rocas resisten '+n+(n===1?' golpe menos.':' golpes menos.')},
  {id:'r_suerte',name:'Olfato de minero',icon:'s-star',price:[2,6,11],old:[1,2,3],label:n=>'+'+(n*6)+' % de gemas útiles.'},
  {id:'r_oro',name:'Fortuna',icon:'s-coin',price:[2,6],old:[1,2],label:n=>'+'+(n*25)+' % de monedas al ganar.'}
 ];
 const depth=s=>s.vd==null?s.rb||0:Math.min(s.rb||0,s.vd);
 const need=30;
 const canReset=s=>depth(s)===(s.rb||0)&&s.lvl>need;
 const marks=[30,40,50,60,80,100,150,200];
 const souls=won=>won<need?0:3+marks.filter(m=>won>=m).length;
 const slots=s=>Math.min(18,2*(s.rb||0));
 const owned=(s,t)=>Math.min(t.price.length,Math.max(0,Math.floor(s.rt?.[t.id]||0)));
 // Una partida antigua puede tener los 18 rangos comprados. Se conservan
 // todos y se activan por rondas, primero el primer rango de cada ventaja.
 function active(s){
  const on={};
  let left=slots(s);
  for(const id of s.preferredSouls||[]){
   const t=relics.find(t=>t.id===id),n=on[id]||0;
   if(left&&t&&n<Math.min(s.rb,owned(s,t))){on[t.id]=n+1;left--}
  }
  for(let n=1;n<=Math.min(5,s.rb||0)&&left;n++){
   for(const t of relics)if(owned(s,t)>=n&&left&&!(on[t.id]>=n)){on[t.id]=n;left--}
  }
  return on;
 }
 // Cambiar la prioridad de las compras anteriores no devuelve ni consume almas.
 function prioritize(s,id){
  const t=relics.find(t=>t.id===id);
  if(!t||!owned(s,t)||!slots(s))return false;
  const rank=active(s)[id]||0;
  if(rank>=Math.min(s.rb,owned(s,t)))return false;
  const rest=(s.preferredSouls||[]).filter(key=>key!==id);
  s.preferredSouls=[...Array(rank+1).fill(id),...rest].slice(0,slots(s));
  return true;
 }
 const count=s=>relics.reduce((sum,t)=>sum+owned(s,t),0);
 const total=on=>Object.values(on).reduce((a,b)=>a+b,0);
 function migrate(s){
  if(s.soulBook)return;
  s.soulBook={...s.rt};
  // El último nivel pendiente de una mina anterior también recibe el regreso.
  if(!s.returnAt)s.returnAt=Object.fromEntries(Object.entries(s.dp||{})
    .filter(([d])=>Number(d)<s.rb).map(([d,mine])=>[d,mine.lvl]));
 }
 function value(s){
  let amount=0;
  for(const t of relics)for(let i=0;i<owned(s,t);i++)
   amount+=(i<(s.soulBook?.[t.id]||0)?t.old:t.price)[i];
  return amount;
 }
 function refund(s){
  const n=value(s);
  s.rt={};s.soulBook={};delete s.preferredSouls;s.rp=(s.rp||0)+n;return n;
 }
 function offer(s,t){
  const rank=owned(s,t),cost=t.price[rank],full=rank===t.price.length;
  const more=rank>=(s.rb||0)||count(s)>=slots(s);
  return {rank,cost,full,more,can:!full&&!more&&s.rp>=cost};
 }
 function buy(s,id){
  const t=relics.find(t=>t.id===id);
  if(!t)return false;
  const o=offer(s,t);
  if(!o.can)return false;
  s.rp-=o.cost;s.rt[id]=o.rank+1;return true;
 }
 function reset(s){
  if(!canReset(s)||s.pending)return false;
  const won=s.lvl-1,previous=s.rb||0;
  s.maxLvl=Math.max(s.maxLvl||0,won);
  (s.dp??={})[previous]={lvl:s.lvl,stars:s.stars,best:s.best||{}};
  (s.returnAt??={})[previous]=s.lvl;
  s.rp=(s.rp||0)+souls(won);
  s.rb=previous+1;s.vd=s.rb;s.lvl=1;s.stars={};s.best={};s.streak=0;
  // El historial de esfuerzo y las marcas no son saldo de la nueva vuelta.
  s.pe=0;s.talents=[];delete s.aim;delete s.trouble;
  s.lives=5;s.lifeT=0;
  return true;
 }
 // Puntos *invertidos*. Gastarlos en cualquier rama baja el mismo escudo.
 function requirement(s,k,d=depth(s)){
  if(typeof k!=='number'||k!==s.lvl||k%10||k<10)return 0;
  const step=Math.floor(k/10);
  const target=[0,d?4:0,d?12:6,d?24:18,36,56,80][step]??Math.min(360,80+24*(step-6));
  return d<(s.rb||0)?Math.min(18,target):target;
 }
 // Los objetivos crecen más allá de la primera mina, también al repetirse
 // las plantillas. El diseño original y los eventos permanecen intactos.
 function shape(L,k,d){
  if(!d&&k<=21)return L;
  const band=Math.floor((k-1)/10),rise=Math.min(9,Math.max(0,band-(d?0:2)));
  const beyond=d?Math.max(0,Math.floor((k-1)/60)):Math.max(0,Math.floor((k-131)/100));
  const deep=Math.min(5,d);
  if(L.bossHp){
   const hp=d?([19,22,32,44,55,64,72,78][band]||84)+(k<=30?3:4)*(deep-1)
    :[0,14,17,26,35,42,50,59,68,74][band+1]||Math.min(89,79+Math.floor((k-100)/10));
   return {...L,bossHp:hp+Math.min(8,beyond*2)};
  }
  const goals={...L.goals},g={...goals.gems};
  const scale=1+Math.min(.62,.045*rise+.045*deep+.06*beyond);
  for(const c in g)g[c]=Math.ceil(g[c]*scale);
  if(!Object.keys(g).length&&(d||k>30)){
   // Las salas que se resolvían con un solo cohete ahora piden recoger
   // un color a la vez que se libera el tablero.
   const n=10+Math.min(18,rise*2+deep*2)+(k%3)*2;
   g[(k+d*3)%L.colors]=n;
  }
  // La quinta sala de cada galería prepara el siguiente guardián.
  // Una segunda veta le da otra prioridad al elegir los grupos.
  const vein=k%10===5&&k>=(d?15:35);
  const mid=vein||k%10===9&&k>=59;
  if(mid){
   const keys=Object.keys(g);
   if(keys.length===1)g[(Number(keys[0])+2)%L.colors]=Math.min(34,12+2*rise+deep*2);
   else for(const c of keys)g[c]=Math.ceil(g[c]*1.18);
  }
  if(Object.keys(g).length)goals.gems=g;
  const map=beyond%2?L.map.map(row=>[...row].reverse().join('')):L.map;
  return {...L,goals,map,cls:vein&&L.cls==='N'?'H':L.cls};
 }
 function board(L,k,d,table){
  const a=shape(L,k,d);
  if(!d&&k<=21)return a;
  const index=d?(d-1)%3+1:0;
  const row=table[index],end=row.length;
  const cycle=d?30:100;
  const n=k<=end?k:end-cycle+1+((k-end-1)%cycle);
  const extra=Math.min(3,Math.max(0,Math.floor((k-end-1)/cycle)+1));
  const moves=Math.max(7,(row[n-1]||a.moves)-extra);
  return {...a,moves};
 }
 // Solo hay planos para tres profundidades. Desde la cuarta se repetían en el
 // mismo orden. Ahora las salas normales cambian de sitio dentro de su
 // galería, y cada vuelta se ve en espejo o con otros colores. Cada sala
 // conserva sus jugadas, así que la dificultad de la galería es la misma.
 const swaps=[1,2,3,5,6,7,8],lap=d=>d>3?Math.floor((d-1)/3):0;
 function source(k,d){
  const i=swaps.indexOf((k-1)%10);
  return i<0?k:k-swaps[i]+swaps[(i+3*lap(d))%swaps.length];
 }
 function dress(L,d){
  const n=lap(d);
  if(!n)return L;
  const goals={...L.goals};
  if(goals.gems)goals.gems=Object.fromEntries(Object.entries(goals.gems).map(([c,q])=>[(+c+n)%L.colors,q]));
  return {...L,goals,map:n%2?L.map.map(row=>[...row].reverse().join('')):L.map};
 }
 function base(s,a,activeRanks=active(s)){
  const r=id=>activeRanks[id]||0,p=r('r_pow');
  return {pow:[p>=1?4:5,p>=2?6:7,p>=3?8:9],rockMinus:r('r_roca'),
   bias:.06*r('r_suerte'),extra:(a.botas||0)+r('r_mov'),ini:['dyn','bomb','star'].slice(0,r('r_ini'))};
 }
 // Las herramientas de la mochila no gastan turnos. Con una mochila muy
 // grande también deben quedar gemas que resolver. Las de los talentos se suman.
 function allowance(k,d){
  return typeof k==='number'&&(d||k>10)?3:Infinity;
 }
 // Solo se cuentan los intentos terminados en el nivel que abre camino.
 // Las repeticiones, las prácticas y los eventos no alteran las cifras.
 function log(s,k,entry){
  if(k!==s.lvl||typeof k!=='number')return;
  s.pace=[...(s.pace||[]).slice(-79),{...entry,k,d:depth(s)}];
 }
 function report(s){
  const list=(s.pace||[]).filter(row=>row.d===depth(s)).slice(-20);
  const completed=list.filter(row=>!row.quit),wins=completed.filter(row=>row.win);
  const rescued=completed.filter(row=>row.aid);
  const trouble={};
  for(const row of completed)if(!row.win)trouble[row.k]=(trouble[row.k]||0)+1;
  const hardest=Object.entries(trouble).sort((a,b)=>b[1]-a[1]||Number(b[0])-Number(a[0]))[0];
  return {list,total:completed.length,quit:list.length-completed.length,wins:wins.length,
   rescued:rescued.length,games:rescued.filter(row=>!row.bought).length,hardest};
 }
 return {source,dress,log,report,need,marks,canReset,souls,reset,depth,relics,slots,active,prioritize,count,total,migrate,value,refund,offer,buy,requirement,shape,board,base,allowance};
})();
if(typeof module!=='undefined')module.exports=Descent;
