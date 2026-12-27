// Tres reglas para el mismo tablero. Sin pantalla: las usan el ensayo y las
// simulaciones. Ninguna partida guardada pasa por aquí.
const JUGADAS=(()=>{
// El estado del azar es un número dentro de la partida para poder copiarla.
function rnd(G){
 G.seed=(G.seed+0x6D2B79F5)|0;
 let t=Math.imul(G.seed^G.seed>>>15,1|G.seed);
 t=t+Math.imul(t^t>>>7,61|t)^t;
 return ((t^t>>>14)>>>0)/4294967296;
}
const gem=G=>({id:G.uid++,k:'g',c:Math.floor(rnd(G)*G.colors),v:1});
const near=(G,i)=>{
 const x=i%G.W,o=[];
 if(x)o.push(i-1);if(x<G.W-1)o.push(i+1);
 if(i>=G.W)o.push(i-G.W);if(i<G.W*(G.H-1))o.push(i+G.W);
 return o;
};
// map: '.' gema, cifra o letra = roca (a=10, b=11…). tint: color de cada roca,
// en el orden en que aparecen.
function create(L,seed){
 const H=L.map.length,W=L.map[0].length;
 const G={mode:L.mode,W,H,colors:L.colors,moves:L.moves,seed:seed|0,uid:1,used:0,cells:[],next:[],left:0,over:false,win:false};
 let n=0;
 for(let i=0;i<W*H;i++){
  const ch=L.map[Math.floor(i/W)][i%W];
  if(ch==='.')G.cells.push(gem(G));
  else{G.cells.push({id:G.uid++,k:'r',n:parseInt(ch,36),c:L.tint?+L.tint[n]:null});n++}
 }
 if(L.layout)[...L.layout.join('')].forEach((c,i)=>{if(G.cells[i].k==='g'&&c!=='.')G.cells[i].c=+c});
 for(let x=0;x<W;x++)G.next.push(gem(G));
 G.left=n;
 ensure(G);
 return G;
}
const clone=G=>({...G,cells:G.cells.map(c=>c&&{...c}),next:G.next.map(c=>({...c}))});
function group(G,i){
 const c=G.cells[i];if(c?.k!=='g')return [];
 const seen=new Set([i]),stack=[i];
 while(stack.length)for(const j of near(G,stack.pop())){
  const q=G.cells[j];if(!seen.has(j)&&q?.k==='g'&&q.c===c.c){seen.add(j);stack.push(j)}
 }
 return [...seen];
}
const sum=(G,g)=>g.reduce((n,i)=>n+G.cells[i].v,0);
const touching=(G,g)=>[...new Set(g.flatMap(i=>near(G,i)))].filter(i=>G.cells[i]?.k==='r');
// Qué rompería este grupo ahora mismo.
function hits(G,g){
 if(!g.length)return [];
 const c=G.cells[g[0]].c,total=sum(G,g);
 return touching(G,g).filter(i=>{
  const q=G.cells[i];
  return G.mode==='suma'&&q.n<=total||G.mode==='color'&&q.c===c&&q.n<=g.length;
 });
}
function candidates(G){
 const seen=new Set(),o=[];
 G.cells.forEach((c,i)=>{
  if(c?.k==='p')o.push([i]);
  if(c?.k!=='g'||seen.has(i))return;
  const g=group(G,i);g.forEach(j=>seen.add(j));
  if(g.length>1)o.push(g);
 });
 return o;
}
function ensure(G){
 for(let n=0;n<60&&!candidates(G).length;n++)for(const c of G.cells)if(c.k==='g')c.c=Math.floor(rnd(G)*G.colors);
}
// Las rocas no caen.
function fall(G){
 for(let x=0;x<G.W;x++){
  const slots=[];
  for(let y=G.H-1;y>=0;y--){const i=y*G.W+x;if(G.cells[i]?.k!=='r')slots.push(i)}
  const items=slots.map(i=>G.cells[i]).filter(Boolean);
  slots.forEach((i,k)=>{
   if(k<items.length){G.cells[i]=items[k];return}
   G.cells[i]=G.next[x];G.next[x]=gem(G);
  });
 }
}
// La forma del grupo decide el poder: alargado lanza un cohete en esa
// dirección y seis o más gemas dan una bomba.
function powerFor(G,g){
 if(G.mode!=='poder'||g.length<4)return null;
 if(g.length>=6)return 'b';
 const xs=g.map(i=>i%G.W),ys=g.map(i=>Math.floor(i/G.W));
 return Math.max(...xs)-Math.min(...xs)>=Math.max(...ys)-Math.min(...ys)?'h':'v';
}
// Dos poderes juntos se suman. El golpe pasa de 1 (cohete) o 2 (bomba) a 3.
function blast(G,i){
 const mates=near(G,i).filter(j=>G.cells[j]?.k==='p'),all=[i,...mates].map(j=>G.cells[j].p);
 const bombs=all.filter(p=>p==='b').length,x=i%G.W,y=Math.floor(i/G.W);
 const inside=(dx,dy)=>mates.length?
  bombs>1?dx<=2&&dy<=2:bombs?dx<=1||dy<=1:!dx||!dy:
  all[0]==='b'?dx<=1&&dy<=1:all[0]==='h'?!dy:!dx;
 const area=G.cells.map((_,j)=>j).filter(j=>inside(Math.abs(j%G.W-x),Math.abs(Math.floor(j/G.W)-y)));
 return {mates,area,power:mates.length?3:bombs?2:1,kind:mates.length?(bombs>1?'bb':bombs?'hb':'hv'):all[0]};
}
function fire(G,i,events){
 const b=blast(G,i),hit=[],group=[],chain=[];
 for(const j of [i,...b.mates])G.cells[j]=null;
 for(const j of b.area){
  const q=G.cells[j];if(!q)continue;
  if(q.k==='p')chain.push(j);
  else if(q.k==='g'){group.push(j);G.cells[j]=null}
  else{const d=Math.min(b.power,q.n);q.n-=d;hit.push({i:j,d,gone:!q.n});if(!q.n){G.cells[j]=null;G.left--}}
 }
 events.push({type:'burst',at:i,group:[i,...b.mates,...group],hit,kind:b.kind,area:b.area});
 for(const j of chain)if(G.cells[j]?.k==='p')fire(G,j,events);
}
const snap=(G,events,type,more={})=>events.push({type,cells:G.cells.map(c=>c&&{...c}),next:G.next.map(c=>({...c})),...more});
function tap(G,i){
 if(G.over)return null;
 const g=group(G,i),shot=G.cells[i]?.k==='p';
 if(g.length<2&&!shot)return null;
 const events=[];
 G.used++;G.moves--;
 if(shot)fire(G,i,events);
 else{
  const total=sum(G,g),{c,id}=G.cells[i],hit=hits(G,g).map(j=>({i:j,d:G.cells[j].n,gone:true}));
  const made=powerFor(G,g),fused=G.mode==='suma'&&!hit.length;
  for(const {i:j} of hit)G.cells[j]=null;
  G.left-=hit.length;
  for(const j of g)G.cells[j]=null;
  if(fused)G.cells[i]={id,k:'g',c,v:total};
  if(made)G.cells[i]={id:G.uid++,k:'p',p:made};
  events.push({type:'burst',at:i,group:g,total,hit,fused,made,c});
 }
 fall(G);
 if(!G.left)G.over=G.win=true;
 else if(G.moves<=0)G.over=true;
 if(!G.over)ensure(G);
 return events;
}
return{create,clone,group,sum,touching,hits,powerFor,blast,candidates,tap,near};
})();
if(typeof module!=='undefined')module.exports=JUGADAS;
