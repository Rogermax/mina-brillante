// ENGINE START
const MINA=(()=>{
function mul(a){
 const next=()=>{
  a=(a+0x6D2B79F5)|0;
  let t=Math.imul(a^a>>>15,1|a);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296;
 };
 next.state=()=>a>>>0;
 return next;
}
let UID=1;
const POW_ORDER={dynH:1,dynV:1,bomb:2,star:3};
function nb(G,i){const x=i%G.W,y=(i/G.W)|0,o=[];if(x>0)o.push(i-1);if(x<G.W-1)o.push(i+1);if(y>0)o.push(i-G.W);if(y<G.H-1)o.push(i+G.W);return o.filter(j=>!G.hole[j])}
const gem=(G)=>{const g=gem0(G);if(G.L.cham&&G.rnd()<G.L.cham)g.cham=1;return g};
const gem0=(G)=>{if(G.bias&&G.rnd()<G.bias){const need=Object.keys(G.goal.g).filter(c=>G.goal.g[c]>0);if(need.length)return{id:UID++,k:'g',c:+need[Math.floor(G.rnd()*need.length)]}}return{id:UID++,k:'g',c:Math.floor(G.rnd()*G.colors)}};
// Los poderes se abren al avanzar por la mina. Un cohete sigue la forma
// del grupo salvo que el jugador elija la dirección con Puntería.
const tiers=['dyn','bomb','star'];
function canUse(G,t){const rank=tiers.indexOf(t==='dynH'||t==='dynV'?'dyn':t);return rank>=0&&rank<(G.powerTier??3)}
function powerMode(G,axis='',choice=''){
 G.axis=G.talents.rumbo&&['dynH','dynV'].includes(axis)?axis:'';
 G.choice=G.talents.molde&&['dyn','bomb'].includes(choice)&&canUse(G,choice)?choice:'';
 for(const c of G.cells)if(c?.k==='p'&&c.p.startsWith('dyn')){
  c.defaultAxis ||= c.p;
  c.p=G.axis||c.defaultAxis;
 }
}
function rocket(G,i){
 // Los cohetes de regalo siguen el eje más útil en su casilla.
 const h=powerArea(G,i,'dynH'),v=powerArea(G,i,'dynV');
 return useful(G,v,true)>useful(G,h,true)?'dynV':'dynH';
}
// En las galerías de «Junta fuerza» se ve la gema que caerá por cada columna.
function fresh(G,x){
 if(!G.next)return gem(G);
 const g=G.next[x];G.next[x]=gem(G);return g;
}
const weight=(G,grp)=>grp.reduce((n,i)=>n+(G.cells[i].v||1),0);
function newGame(L,opts={}){
 const H=L.map.length,W=L.map[0].length;
 const G={L,W,H,rnd:mul(opts.seed??(Math.random()*2**31|0)),cells:new Array(W*H).fill(null),hole:new Array(W*H).fill(false),
  moves:L.moves+(opts.extraMoves||0),colors:L.colors,min:L.min||2,goal:{g:Object.assign({},L.goals.gems||{}),r:0,n:L.goals.gold||0,i:0,k:0,l:0,b:0},ice:new Array(W*H).fill(0),
  nSpawned:0,over:false,win:false,frames:[],used:0,score:0,bIds:[],up:opts.up||{},pw:opts.pow||[5,7,9],powerTier:opts.powerTier??3,bias:0,
  talents:opts.talents||{},echo:Math.max(1,Math.min(3.6,opts.echo||1)),source:'',chainMove:false,
  guardian:opts.guardian||0,bossCycle:opts.talents?.guardia?4:3,savedMoves:0,turnCharge:0,extraGems:0,extraDamage:0};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ch=L.map[y][x],i=y*W+x;
  if(ch==='#'){G.hole[i]=true;continue}
  if('123'.includes(ch)){G.cells[i]={id:UID++,k:'r',hp:Math.max(1,+ch-(opts.rockMinus||0))};if(L.goals.rocks)G.goal.r++}
  else if(ch==='o'){G.cells[i]={id:UID++,k:'n'};G.nSpawned++}
  else if(ch==='k'){G.cells[i]={id:UID++,k:'r',hp:1,ch:Math.floor(G.rnd()*G.colors)};G.goal.k++}
  else if(ch==='l'){G.cells[i]={id:UID++,k:'r',hp:1,lava:1};G.goal.l++}
  else if(ch==='B'){const hp=L.bossHp||15;G.cells[i]={id:UID++,k:'r',hp,boss:1,max:hp};G.goal.b=hp}
  else{G.cells[i]=gem(G);if(ch==='c')G.cells[i].cham=1;if(ch==='i'||ch==='I'){G.ice[i]=ch==='I'?3:1;G.goal.i++}}}
 if(opts.layout)for(const [i,n] of [...opts.layout.join('')].entries()){
  if(G.cells[i]?.k==='g'&&Number(n)<G.colors)G.cells[i].c=Number(n);
 }
 for(const b of opts.boosters||[]){
  if(!canUse(G,b))continue;
  const gs=G.cells.map((c,i)=>c&&c.k==='g'&&!opts.reserved?.includes(i)?i:-1).filter(i=>i>=0);if(!gs.length)break;const i=gs[Math.floor(G.rnd()*gs.length)];
  G.cells[i]={id:UID++,k:'p',p:b==='dyn'?rocket(G,i):b};G.bIds.push(G.cells[i].id)}
 powerMode(G,opts.axis,opts.choice);
 if(L.sum)G.next=Array.from({length:W},()=>gem(G));
 G.bias=opts.bias||0;ensureMove(G);G.frames=[];return G}
function group(G,i){const c=G.cells[i];if(!c||c.k!=='g')return[i];const seen=new Set([i]),st=[i];
 while(st.length){const j=st.pop();for(const n of nb(G,j)){const q=G.cells[n];if(!seen.has(n)&&q&&q.k==='g'&&q.c===c.c){seen.add(n);st.push(n)}}}return[...seen]}
// Los porcentajes se acumulan en la partida. No hay tiradas ocultas.
function accrue(G,key,value){
 if(!value)return 0;
 const total=(G[key]||0)+value;
 const n=Math.floor(total+1e-8);
 G[key]=total-n;
 return n;
}
const affinities=['rubies','azules','verdes','ambar','violeta'];
function collectGem(G,i,cl){
 const p=G.cells[i],a=G.talents;
 let bonus=0;
 G.score+=10;
 if(G.goal.g[p.c]>0){
  let extra=accrue(G,'resonance',G.echo-1+(a.prisma?.125:0)+(a.pureza?.25:0));
  extra+=accrue(G,'color'+p.c,.04*(a[affinities[p.c]]||0));
  if(G.source==='group'&&G.firstGroup&&a.espejo)extra++;
  if(G.source==='tool'&&a.reguero)extra+=accrue(G,'toolCharge',1/3);
  if(G.source==='power'){
   extra+=accrue(G,'powerGems',.03*(a.residuo||0)+(G.chainMove&&a.cometa?.5:0)
    +(a.arcoiris&&G.effect.startsWith('star')?.5:0));
  }
  bonus=Math.min(extra,G.goal.g[p.c]-1);
  G.extraGems+=bonus;G.goal.g[p.c]-=1+bonus;
 }
 cl.push({id:p.id,i,k:'g',c:p.c,bonus});G.cells[i]=null;
 iceHit(G,i,cl,1)}
function iceHit(G,i,cl,d=1){if(!(G.ice[i]>0))return;const a=G.talents;
 d+=accrue(G,'iceCharge',d*(G.echo-1+.08*(a.hielo||0)))+(a.deshielo||0);
 const n=Math.min(d,G.ice[i]);G.ice[i]-=n;G.score+=40*n;cl.push({i,k:'ice',hp:G.ice[i],dmg:n});if(!G.ice[i]&&G.goal.i>0){G.goal.i--;G.score+=15*(a.obsidiana||0)}}
const frozen=(G,i)=>G.ice[i]>0&&G.cells[i]&&G.cells[i].k==='g';
function damageRock(G,i,cl,dmg=1){const p=G.cells[i],a=G.talents,standard=Math.min(dmg,p.hp);
 if(p.ch!=null||p.lava)G.score+=15*(a.obsidiana||0);
 else if(dmg<p.hp){
  let rate=G.echo-1+(p.boss?.05*(a.jefe||0)+.5*(a.titan||0):.07*(a.piedra||0));
  if(G.source==='group'){
   rate+=.04*(a.golpe||0);
   if(G.clusterSize>=4&&!p.boss&&a.cantera)dmg++;
   if(G.clusterSize>=5&&a.seismo)dmg++;
  }
  if(G.source==='power'){
   if(p.boss&&a.forja)dmg++;
   if(G.effect.startsWith('dyn'))rate+=.08*(a.mechas||0);
   if(['bomb','mega','big'].includes(G.effect))rate+=.08*(a.honda||0);
   if(G.effect.startsWith('star'))rate+=.07*(a.destello||0);
  }
  dmg+=accrue(G,p.boss?'bossDamage':'rockDamage',rate*dmg);
 }
 const d=Math.max(1,Math.min(dmg,p.hp));
 G.extraDamage+=d-standard;
 if(!p.lava&&p.ch==null)G.score+=d*8*(a.fosil||0);
 p.hp-=d;G.score+=20*d+(p.hp<=0?40:0);
 if(p.boss){G.goal.b=Math.max(0,p.hp);G.score+=40*d;cl.push({id:p.id,i,k:'b',hp:p.hp,dmg:d});if(p.hp<=0){G.cells[i]=null;G.score+=1500}return}
 if(p.ch!=null){cl.push({id:p.id,i,k:'k',hp:0,dmg:d});G.cells[i]={id:UID++,k:'g',c:p.ch};if(G.goal.k>0)G.goal.k--;return}
 if(p.lava){cl.push({id:p.id,i,k:'l',hp:0,dmg:d});G.cells[i]=null;G.lavaHit=true;if(G.goal.l>0)G.goal.l--;return}
 cl.push({id:p.id,i,k:'r',hp:p.hp,dmg:d});if(p.hp<=0){G.cells[i]=null;if(G.L.goals.rocks&&!p.foe&&G.goal.r>0)G.goal.r--}}
const snap=G=>G.cells.map(c=>c&&Object.assign({},c));
function push(G,kind,fx,cl){G.frames.push({kind,fx,cl:cl||[],snap:snap(G),goal:JSON.parse(JSON.stringify(G.goal)),moves:G.moves,score:G.score,ice:G.ice.slice()})}
function topColor(G){const cnt=new Array(G.colors).fill(0);for(const c of G.cells)if(c&&c.k==='g')cnt[c.c]+=1+(G.goal.g[c.c]>0?100:0);return cnt.indexOf(Math.max(...cnt))}
function powerArea(G,i,p){const x=i%G.W,y=(i/G.W)|0,o=[];
 for(let j=0;j<G.W*G.H;j++){if(G.hole[j])continue;const xx=j%G.W,yy=(j/G.W)|0,dx=Math.abs(xx-x),dy=Math.abs(yy-y);
  if(p==='dynH'&&(yy===y||G.talents.cruz&&!dx&&dy===1)||p==='dynV'&&(xx===x||G.talents.cruz&&!dy&&dx===1)||p==='bomb'&&dx+dy<=2+(G.talents.radio||0)||p==='cross'&&(xx===x||yy===y)||p==='big'&&(dx<=1||dy<=1)||p==='mega'&&dx+dy<=4||p==='all')o.push(j)}
 if(p==='star'||p==='star2'){const cs=[topColor(G)];if(p==='star2'){const save=cs[0];const cnt=new Array(G.colors).fill(0);for(const c of G.cells)if(c&&c.k==='g'&&c.c!==save)cnt[c.c]++;cs.push(cnt.indexOf(Math.max(...cnt)))}
  for(let j=0;j<G.W*G.H;j++){const c=G.cells[j];if(c&&c.k==='g'&&cs.includes(c.c))o.push(j)}o.push(i)}
 return o}
function blast(G,area,fx,at){G.effect=fx;G.source='power';const cl=[],chain=[],hit=new Map(),got=[];const ax=at%G.W,ay=(at/G.W)|0;
 const D=j=>{const dx=Math.abs(j%G.W-ax),dy=Math.abs(((j/G.W)|0)-ay),md=dx+dy;switch(fx){case'dynH':case'dynV':return 2;case'cross':return 3;case'bomb':return md<=1?3:2;case'big':return dx===0||dy===0?4:3;case'mega':return md<=1?5:md<=2?4:md<=3?3:2;case'all':return 3;default:return 1}};
 const add=(j,d)=>hit.set(j,Math.max(hit.get(j)||0,d));
 for(const j of area){const q=G.cells[j];if(!q)continue;
  if(q.k==='g'){collectGem(G,j,cl);got.push(j)}else if(q.k==='r')add(j,D(j));else if(q.k==='p'&&j!==at)chain.push(j)}
 if(at!=null&&at>=0&&!got.includes(at))got.push(at);
 const adj=fx==='star'?2:fx==='star2'?3:1;
 for(const j of got)for(const n of nb(G,j)){const q=G.cells[n];if(q&&q.k==='r')add(n,adj)}
 if(fx==='star'||fx==='star2')for(let j=0;j<G.cells.length;j++){const md=Math.abs(j%G.W-ax)+Math.abs(((j/G.W)|0)-ay);if(md>(fx==='star2'?2:1))continue;const q=G.cells[j];if(q&&q.k==='r')add(j,5);else if(G.ice[j]>0)iceHit(G,j,cl,5)}
 const gs=new Set(got.filter(j=>j!==at));for(const j of area)if(G.ice[j]>0&&!(G.cells[j]&&G.cells[j].k==='r')){const d=D(j)-(gs.has(j)?1:0);if(d>0)iceHit(G,j,cl,d)}
 const dm={};for(const[j,d]of hit){const q=G.cells[j];if(q&&q.k==='r'){damageRock(G,j,cl,d);dm[j]=d}}
 for(const j of area)if(!(j in dm)){const d=D(j);if(d>=2)dm[j]=d}
 push(G,'clear',{type:fx,at,area,dmg:dm},cl);
 for(const j of chain){const q=G.cells[j];if(!q||q.k!=='p')continue;G.cells[j]=null;blast(G,powerArea(G,j,q.p),q.p,j)}}
function comboType(ts){const s=ts.filter(t=>t==='star').length,b=ts.filter(t=>t==='bomb').length,d=ts.filter(t=>t.startsWith('dyn')).length;
 if(s>=2)return'all';if(s)return'star2';if(b&&d)return'big';if(b>=2)return'mega';if(d>=2)return'cross';return ts[0]}
function powerFor(G,grp){
 if(!canUse(G,'dyn')||grp.length<G.pw[0])return null;
 if(!G.choice&&canUse(G,'star')&&grp.length>=G.pw[2])return 'star';
 if(G.choice!=='dyn'&&canUse(G,'bomb')&&grp.length>=G.pw[1])return 'bomb';
 if(G.axis)return G.axis;
 return groupAxis(G,grp);
}
function groupAxis(G,grp){
 const xs=grp.map(j=>j%G.W),ys=grp.map(j=>(j/G.W)|0);
 return Math.max(...xs)-Math.min(...xs)>=Math.max(...ys)-Math.min(...ys)?'dynH':'dynV';
}
function chargeMove(G){
 const a=G.talents;
 const charge=(a.pausa||0)+(G.moves<=3?3*(a.pasos||0):0)+
   (G.source==='group'&&G.clusterSize>=5?4*(a.ritmo||0):0)+
   (G.source==='power'?3*(a.soplo||0):0)+(G.chainMove?6*(a.relevo||0):0);
 let bonus=accrue(G,'turnCharge',charge/100);
 if(a.instante&&G.chainMove&&!G.repaid){G.repaid=true;bonus++}
 if(a.eterno&&G.used%8===0)bonus++;
 if(a.aire&&!G.airUsed&&G.moves===0&&!bonus){G.airUsed=true;bonus++}
 // Evita ciclos infinitos en tableros con muchas combinaciones.
 const gain=Math.min(bonus,Math.max(0,6-G.savedMoves));
 G.savedMoves+=gain;G.moves+=gain;
}
function tap(G,i,strike=null){
 let made=null;
 if(G.over)return null;const p=G.cells[i];if(!p)return null;G.frames=[];G.lavaHit=false;G.chainMove=false;
 if(p.k==='g'){if(G.ice[i]>0)return null;const grp=group(G,i);if(grp.length<G.min)return null;
  G.source='group';G.clusterSize=grp.length;if(G.L.sum)G.weight=weight(G,grp);G.firstGroup=!G.touchedGroup;G.touchedGroup=true;
  G.moves--;G.used++;if(grp.length>=3)G.score+=grp.length*(grp.length-1)*5;
  const cl=[],rocks=new Set();
  const nugs=new Set();
  const iceN=new Set();for(const j of grp){collectGem(G,j,cl);for(const n of nb(G,j)){const q=G.cells[n];if(q&&q.k==='r')rocks.add(n);if(q&&q.k==='n')nugs.add(n);if(frozen(G,n))iceN.add(n)}}
  for(const n of iceN)iceHit(G,n,cl,1);
  for(const n of nugs){let b=n+G.W;while(b<G.W*G.H&&(G.hole[b]||(G.cells[b]&&G.cells[b].k==='r')))b+=G.W;if(b<G.W*G.H&&G.cells[b]&&G.cells[b].k==='g'){const t=G.cells[b];G.cells[b]=G.cells[n];G.cells[n]=t}}
  // La galería de prueba puede repartir el golpe del pico entre varias rocas.
  if(strike)strike(G,grp,rocks,(pos,power)=>damageRock(G,pos,cl,power));
  else for(const n of rocks){const q=G.cells[n];damageRock(G,n,cl,q.boss&&grp.length>=5?2:1)}
  if(G.goal.g[p.c]>0&&((grp.length>=6&&G.talents.racimo)||(grp.length<=3&&G.talents.pulso))){
   G.goal.g[p.c]--;G.extraGems++;cl[0].bonus++;
  }
  const t=powerFor(G,grp);
  if(t){made={id:UID++,k:'p',p:t};if(t.startsWith('dyn'))made.defaultAxis=groupAxis(G,grp);G.cells[i]=made;G.score+=15*(G.talents.chispa||0)}
  // Sin roca que romper, el grupo se funde en la casilla tocada.
  const fused=G.L.sum&&!t&&!cl.some(e=>e.k==='r');
  if(fused)G.cells[i]={id:UID++,k:'g',c:p.c,v:G.weight};
  push(G,'clear',{type:'group',at:i,size:grp.length,made:made&&made.p,fused:fused?G.weight:0},cl)}
 else if(p.k==='p'){G.moves--;G.used++;
  const adj=nb(G,i).filter(n=>G.cells[n]&&G.cells[n].k==='p');const ts=[p.p,...adj.map(n=>G.cells[n].p)];
  const cl=[{id:p.id,i,k:'p'}];for(const n of adj){cl.push({id:G.cells[n].id,i:n,k:'p'});G.cells[n]=null}G.cells[i]=null;
  G.chainMove=adj.length>0;G.score+=30*(G.talents.dupla||0)*adj.length+50*ts.length+(adj.length?250*adj.length:0);const t=adj.length?comboType(ts):p.p;if(adj.length)push(G,'clear',{type:'merge',at:i,parts:adj},cl);
  blast(G,powerArea(G,i,t),t,i)}
 else return null;
 chargeMove(G);settle(G);if(goalsLeft(G)>0)afterMove(G);checkEnd(G);
 // La lección debe señalar la casilla de llegada, incluso al recuperar la partida.
 if(G.used===1&&made)G.firstPower=G.cells.indexOf(made);
 return G.frames}
function afterMove(G){
 if(G.goal.l>0&&!G.lavaHit&&(!G.talents.dique||G.used%2===0)){const ls=G.cells.map((c,i)=>c&&c.lava?i:-1).filter(i=>i>=0).sort(()=>G.rnd()-.5);
  for(const l of ls){const t=nb(G,l).filter(n=>G.cells[n]&&G.cells[n].k==='g');if(t.length){const n=t[Math.floor(G.rnd()*t.length)];G.cells[n]={id:UID++,k:'r',hp:1,lava:1};G.goal.l++;push(G,'fall',{type:'lava',at:n});break}}}
 const bi=G.cells.findIndex(c=>c&&c.boss);
 if(bi>=0&&G.used%G.bossCycle===0){
  // Cada guardián tiene una respuesta distinta. En el tercer encuentro
  // se puede interrumpir el ataque reservando un poder para este turno.
  const interrupted=G.guardian===2&&G.source==='power';
  if(interrupted)push(G,'fall',{type:'parry',at:bi});
  else{
   const kind=G.guardian;
   const targets=G.cells.flatMap((c,i)=>c&&c.k==='g'&&!G.ice[i]?[i]:[]);
   // Mantener al menos dos gemas disponibles incluso en tableros pequeños.
   const count=Math.max(0,Math.min(2,targets.length-2));
   const gs=targets.sort(()=>G.rnd()-.5).slice(0,count);
   for(const n of gs){
    if(kind===1)G.ice[n]=1;
    else if(kind===2)G.cells[n]={id:UID++,k:'r',hp:1,foe:1,ch:G.cells[n].c};
    else G.cells[n]={id:UID++,k:'r',hp:1,foe:1};
   }
   if(gs.length)push(G,'fall',{type:'boss',at:bi,cells:gs,guardian:kind});
  }
 }
 let ch=0;for(const c of G.cells)if(c&&c.cham){let n=Math.floor(G.rnd()*(G.colors-1));if(n>=c.c)n++;c.c=n;ch++}if(ch)push(G,'fall',{type:'cham'})}
function useTool(G,tool,i,j){if(G.over)return null;const p=G.cells[i];if(!p)return null;G.frames=[];
 G.source='tool';G.chainMove=false;
 if(tool==='pico'){const cl=[];if(p.k==='p'){G.cells[i]=null;cl.push({id:p.id,i,k:'p'});push(G,'clear',{type:'pico',at:i},cl);blast(G,powerArea(G,i,p.p),p.p,i);settle(G);checkEnd(G,true);return G.frames}
  if(p.k==='g')collectGem(G,i,cl);else if(p.k==='r')damageRock(G,i,cl,G.talents.acero?4:2);else return null;
  if(G.up.pico)for(const n of nb(G,i)){const q=G.cells[n];if(!q)continue;if(q.k==='g')collectGem(G,n,cl);else if(q.k==='r')damageRock(G,n,cl)}
  push(G,'clear',{type:'pico',at:i},cl)}
 else if(tool==='iman'){if(p.k!=='g')return null;const x=i%G.W,y=(i/G.W)|0,area=[],rad=G.up.iman?2:1;for(let yy=y-rad;yy<=y+rad;yy++)for(let xx=x-rad;xx<=x+rad;xx++){if(xx<0||yy<0||xx>=G.W||yy>=G.H)continue;const k=yy*G.W+xx,q=G.cells[k];if(q&&q.k==='g'&&q.c!==p.c){q.c=p.c;area.push(k)}}
  push(G,'fall',{type:'paint',at:i,area});ensureMove(G);return G.frames}
 else if(tool==='guante'){const q=G.cells[j];if(j==null||!nb(G,i).includes(j)||!q||p.k==='r'||q.k==='r')return null;G.cells[i]=q;G.cells[j]=p;push(G,'fall',{type:'swap',a:i,b:j});ensureMove(G);return G.frames}
 else return null;
 settle(G);checkEnd(G,true);return G.frames}
function giftPower(G,t){G.frames=[];if(!canUse(G,t))return G.frames;const gs=G.cells.map((c,i)=>c&&c.k==='g'?i:-1).filter(i=>i>=0);if(!gs.length)return G.frames;const i=gs[Math.floor(G.rnd()*gs.length)];
 G.cells[i]={id:UID++,k:'p',p:t==='dyn'?rocket(G,i):t};powerMode(G,G.axis,G.choice);push(G,'fall',{type:'gift',at:i});return G.frames}
function goalsLeft(G){const o=G.goal;return Object.values(o.g).reduce((a,b)=>a+b,0)+o.r+o.n+(o.i||0)+(o.k||0)+(o.l||0)+(o.b||0)}
function slotsOf(G,x){const s=[];for(let y=G.H-1;y>=0;y--){const i=y*G.W+x;if(G.hole[i])continue;const c=G.cells[i];if(c&&(c.k==='r'||(c.k==='g'&&G.ice[i]>0)))continue;s.push(i)}return s}
function settle(G){
 for(let guard=0;guard<20;guard++){
  let nugOn=G.cells.filter(c=>c&&c.k==='n').length;
  for(let x=0;x<G.W;x++){const s=slotsOf(G,x);const items=s.map(i=>G.cells[i]).filter(Boolean);
   s.forEach((i,k)=>{G.cells[i]=items[k]||null});
   for(let k=items.length;k<s.length;k++){
    if(G.nSpawned<(G.L.goals.gold||0)&&nugOn<1){G.cells[s[k]]={id:UID++,k:'n'};G.nSpawned++;nugOn++}
    else G.cells[s[k]]=fresh(G,x)}}
  push(G,'fall');
  const cl=[];for(let x=0;x<G.W;x++){const s=slotsOf(G,x);const b=s[0];const c=b!==undefined&&G.cells[b];if(c&&c.k==='n'){cl.push({id:c.id,i:b,k:'n'});G.cells[b]=null;G.score+=150;if(G.goal.n>0)G.goal.n--}}
  if(!cl.length)break;push(G,'clear',{type:'gold'},cl)}}
function hasMove(G){for(let i=0;i<G.cells.length;i++){const c=G.cells[i];if(!c)continue;if(c.k==='p')return true;if(c.k==='g'&&!frozen(G,i)&&nb(G,i).some(n=>G.cells[n]&&G.cells[n].k==='g'&&G.cells[n].c===c.c)&&(G.min<=2||group(G,i).length>=G.min))return true}return false}
function ensureMove(G){let t=0;while(!hasMove(G)&&t++<50){for(const c of G.cells)if(c&&c.k==='g')c.c=Math.floor(G.rnd()*G.colors);if(t===1)G.shuffled=true}
 if(t){
  if(!hasMove(G)){
   const i=G.cells.findIndex(c=>c&&c.k==='g');
   if(i>=0){
    if(canUse(G,'dyn'))G.cells[i]={id:UID++,k:'p',p:canUse(G,'bomb')?'bomb':G.axis||rocket(G,i)};
    else{
     const pair=G.cells.findIndex((c,j)=>c?.k==='g'&&nb(G,j).some(z=>G.cells[z]?.k==='g'));
     if(pair>=0){
      const other=nb(G,pair).find(z=>G.cells[z]?.k==='g');
      G.cells[pair].c=G.cells[other].c;
     }
    }
   }
  }
  push(G,'fall',{type:'shuffle'});
 }}
function checkEnd(G){if(goalsLeft(G)===0){G.over=true;G.win=true;return}ensureMove(G);if(G.moves<=0)G.over=true}
function addMoves(G,n){G.moves+=n;G.over=false}
function goldRush(G){G.frames=[];const n=G.moves;let k=0;for(;k<n;k++){const gs=G.cells.map((c,i)=>c&&c.k==='g'?i:-1).filter(i=>i>=0);if(!gs.length)break;const i=gs[Math.floor(G.rnd()*gs.length)];const t=G.rnd()<.5?'dynH':'dynV';G.cells[i]=null;G.moves--;blast(G,powerArea(G,i,t),t,i);settle(G)}return G.frames}
const MOVEBONUS=200;
function rushStep(G,doBlast){G.frames=[];if(G.moves<=0)return G.frames;G.moves--;G.score+=MOVEBONUS;
 if(doBlast&&canUse(G,'dyn')){const gs=G.cells.map((c,i)=>c&&c.k==='g'?i:-1).filter(i=>i>=0);if(gs.length){const i=gs[Math.floor(G.rnd()*gs.length)];const t=G.rnd()<.5?'dynH':'dynV';G.cells[i]=null;G.score+=50;blast(G,powerArea(G,i,t),t,i);settle(G)}}
 return G.frames}
function finalScore(G){while(G.moves>0)rushStep(G,true);return G.score}
function candidates(G){const seen=new Set(),o=[];for(let i=0;i<G.cells.length;i++){if(seen.has(i))continue;const c=G.cells[i];if(!c)continue;
 if(c.k==='p'){o.push({i,p:c.p});continue}if(c.k!=='g')continue;const g=group(G,i);g.forEach(j=>seen.add(j));const t=g.find(j=>!(G.ice[j]>0));if(g.length>=G.min&&t!=null)o.push({i:t,grp:g})}return o}
function rockVal(G,q){if(q.boss)return 2.2;if(q.lava)return 2.4*(1+3/(G.goal.l+1));if(q.ch!=null)return 1.6*(1+4/(G.goal.k+1));if(q.foe)return G.goal.b>0?.4:0;return G.L.goals.rocks?1.6*(1+4/(G.goal.r+1)):0}
function useful(G,cells,p){let v=0;const rocks=new Set(),ice=new Set();const need=Object.assign({},G.goal.g);
 for(const j of cells){const q=G.cells[j];if(G.ice[j]>0&&(!q||q.k==='g'||p&&G.goal.i))ice.add(j);if(!q)continue;if(q.k==='g'&&need[q.c]>0){need[q.c]--;v+=1}
  if(p&&q.k==='r')rocks.add(j);if(p&&q.k==='p')v+=3}
 // Al estallar un grupo también cuenta el hielo vecino, una vez por casilla.
 if(!p)for(const j of cells)for(const n of nb(G,j)){
  const q=G.cells[n];
  if(q?.k==='r')rocks.add(n);
  else if(G.goal.i&&frozen(G,n))ice.add(n);
 }
 v+=ice.size*1.8*(1+4/(G.goal.i+1));
 for(const j of rocks)v+=rockVal(G,G.cells[j]);
 if(G.goal.n>0&&!p){const ns=new Set();for(const j of cells)for(const n of nb(G,j)){const q=G.cells[n];if(q&&q.k==='n')ns.add(n)}v+=ns.size*2.5*(1+2/G.goal.n)}
 if(G.goal.n>0){for(const j of cells){const x=j%G.W,y=(j/G.W)|0;for(let yy=y-1;yy>=0;yy--){const q=G.cells[yy*G.W+x];if(q&&q.k==='n'){v+=2.5*(1+2/G.goal.n);break}}}}
 return v}
// Al quedar un único obstáculo, se recomienda una jugada que lo alcance.
// Si sigue aislado interesa crear un poder en su fila o cerca de él.
function lastObstacle(G){
 if(goalsLeft(G)!==1)return -1;
 if(G.goal.i)return G.ice.findIndex(x=>x>0);
 if(G.goal.r)return G.cells.findIndex(q=>q?.k==='r'&&!q.boss&&!q.lava&&q.ch==null&&!q.foe);
 return -1;
}
function scored(G){
 const cs=candidates(G),last=lastObstacle(G);
 const distance=j=>Math.abs(last%G.W-j%G.W)+Math.abs(Math.floor(last/G.W)-Math.floor(j/G.W));
 for(const c of cs){
  let cells=c.grp,made;
  if(cells){
   made=powerFor(G,cells);
   c.s=useful(G,cells,false)+cells.length*.15+(made==='star'?9:made==='bomb'?6:made?4:0);
  }else{
   const adj=nb(G,c.i).filter(n=>G.cells[n]?.k==='p').map(n=>G.cells[n].p);
   const t=adj.length?comboType([c.p,...adj]):c.p;
   cells=powerArea(G,c.i,t);
   c.s=useful(G,cells,true)+2;
  }
  if(last<0)continue;
  const near=Math.min(...cells.map(distance));
  c.direct=near===0||near===1&&(c.grp?G.goal.r>0||frozen(G,last):G.goal.r>0);
  if(c.direct)c.s+=35;
  else{
   c.s+=5/(near||1);
   if(made&&made!=='star'){
    const origin=cells.find(j=>!G.ice[j]&&powerArea(G,j,made).includes(last));
    if(origin!==undefined){c.i=origin;c.s+=10}
   }
  }
 }
 cs.sort((a,b)=>b.s-a.s);return cs;
}
function botPick(G,skill){const cs=scored(G);if(!cs.length)return-1;
 if(G.rnd()<skill)return cs[0].i;const k=Math.min(cs.length,4);return cs[Math.floor(G.rnd()*k)].i}
function simulate(L,{n=300,boosters=[],skill=.75,extra=0}={}){let w=0;for(let k=0;k<n;k++){const G=newGame(L,{boosters,extraMoves:extra});
 while(!G.over){const i=botPick(G,skill);if(i<0)break;tap(G,i)}if(G.win)w++}return w/n}
// Las animaciones son transitorias. Las cargas fraccionarias de los talentos,
// el azar y los identificadores de los objetos de la mochila sí se conservan.
function snapshot(G){
 const {frames,rnd,...board}=G;
 return {board,random:rnd.state()};
}
function resume(data){
 if(!data||!Number.isInteger(data.random))return null;
 const g=data.board;
 if(!g||!Number.isInteger(g.W)||!Number.isInteger(g.H)||g.H<1||g.W<1||
    g.W>20||g.H>20||!g.L?.map||!g.goal?.g||!g.talents||
    !Number.isInteger(g.moves)||!Array.isArray(g.bIds)||
    ![g.cells,g.ice,g.hole].every(a=>Array.isArray(a)&&a.length===g.W*g.H))return null;
 if(g.next&&(!Array.isArray(g.next)||g.next.length!==g.W))return null;
 const ids=[...g.cells.filter(Boolean),...(g.next||[])].map(c=>c.id);
 if(![...ids,...g.bIds].every(Number.isSafeInteger)||new Set(ids).size!==ids.length)return null;
 UID=Math.max(UID,...ids.map(x=>x+1),...g.bIds.map(x=>x+1));
 return {...g,rnd:mul(data.random),frames:[]};
}
return{newGame,weight,powerMode,canUse,snapshot,resume,giftPower,afterMove,powerFor,rushStep,finalScore,MOVEBONUS,tap,useTool,group,goalsLeft,addMoves,goldRush,candidates,scored,botPick,simulate,powerArea,hasMove}
})();
// ENGINE END
if(typeof module!=='undefined')module.exports=MINA;
