// Generador v2: niveles por profundidad d (0 = mina original, 1.. = tras renacer) y número k.
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const MECH=['ice','chain','lava','cham','gold','rocks'];
function mineMech(d,m){if(d===0)return m<3?'rocks':['ice','chain','lava','cham','gold','rocks','ice','chain','lava','cham'][(m-3)%10];return MECH[(m+d*2)%6]}
function mechOf(d,k){const m=Math.floor((k-1)/10),p=(k-1)%10;if(d===0&&k<=30)return['rocks'];
 const a=mineMech(d,m),b=m>0?mineMech(d,m-1):(d>0?MECH[(d*2+5)%6]:'rocks'),c=m>1?mineMech(d,m-2):(d>0?MECH[(d*2+4)%6]:'rocks');
 const o=p<=2?[a]:p===3?[a,b]:p===4?[b]:p===5?[a]:p===6?[a,c]:p===7?[c===a?b:c]:[a,b];return[...new Set(o)]}
function gen(d,k,att=0,sc=1){const R=mul(d*1000003+k*7919+att*104729),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
 const boss=k%10===0,cls=k%50===0?'M':boss?'H':(d>0&&k%25===0)?'M':k%10===1?'E':'N';
 const g=d===0?Math.min(1,(k-20)/190):Math.min(1,.25+d*.2+(k-1)/120);
 const colors=d===0&&k<45?4:5;const mech=boss?['boss']:mechOf(d,k);
 const map=Array.from({length:8},()=>Array(7).fill('.'));const goals={},L={};
 const sym=(y,x,ch)=>{if(map[y][x]==='.'){map[y][x]=ch;map[y][6-x]=ch;return true}return false};
 if(R()<.3){const hs=pick([[[0,0],[0,6]],[[7,0],[7,6]],[[0,0],[0,6],[7,0],[7,6]],[[3,0],[3,6]]]);for(const[y,x]of hs)map[y][x]='#'}
 const mult=(cls==='E'?.6:cls==='H'?1.25:cls==='M'?1.5:1)*sc,cnt=(a,b)=>Math.max(1,Math.round((a+g*b)*mult*(cls==='E'?.7:1)));
 for(const me of mech){
  if(me==='boss'){map[3][3]='B';L.bossHp=Math.round((10+g*14)*Math.sqrt(sc)*(cls==='M'?1.4:1));const n=ri(0,3);for(let j=0;j<n;j++)sym(ri(5,7),ri(0,2),'1')}
  if(me==='ice'){goals.ice=true;const n=Math.min(14,cnt(4,6));let p=0,gd=0;while(p<n&&gd++<200){const y=ri(3,7),x=ri(0,3);if(sym(y,x,R()<g*.5?'I':'i'))p+=x===3?1:2}}
  if(me==='chain'){goals.chain=true;const n=Math.min(10,cnt(3,4));let p=0,gd=0;while(p<n&&gd++<200){const y=ri(2,7),x=ri(0,3);if(sym(y,x,'k'))p+=x===3?1:2}}
  if(me==='lava'){goals.lava=true;const n=Math.min(8,3+Math.floor(g*4*Math.sqrt(sc)));let p=0,gd=0;while(p<n&&gd++<200){const y=ri(4,7),x=ri(0,3);if(sym(y,x,'l'))p+=x===3?1:2}}
  if(me==='cham'){L.cham=+(.1+g*.12).toFixed(2)}
  if(me==='rocks'){goals.rocks=true;const n=Math.min(14,cnt(5,7));const p3=.1+g*.35;let p=0,gd=0;while(p<n&&gd++<200){const y=ri(3,7),x=ri(0,3);if(sym(y,x,R()<p3?'3':R()<.35?'2':'1'))p+=x===3?1:2}}
  if(me==='gold'){const n=cls==='E'?1:Math.min(3,1+Math.floor(g*2+R()));goals.gold=n;const xs=[1,3,5].sort(()=>R()-.5).slice(0,Math.min(n,2));for(const x of xs)if(map[2][x]==='.')map[2][x]='o'}}
 const needGems=(mech.length===1&&(mech[0]==='chain'||mech[0]==='gold'))||mech.includes('cham')||mech.includes('lava')||mech.includes('gold')&&R()<.5||(!boss&&R()<.35);
 if(needGems){const nc=Math.min(colors,ri(1,cls==='E'?2:3));const cs=[0,1,2,3,4].slice(0,colors).sort(()=>R()-.5).slice(0,nc);goals.gems={};const per=Math.round((18+g*24)*mult/Math.sqrt(nc));for(const c of cs)goals.gems[c]=per}
 return{cls,colors,goals,map:map.map(r=>r.join('')),...L,mech,d,k}}
module.exports={gen,mechOf,mineMech};
if(require.main===module){const d=+process.argv[2]||0;for(let k=+process.argv[3]||1;k<=(+process.argv[4]||12);k++)console.log(k,JSON.stringify(gen(d,k)))}
