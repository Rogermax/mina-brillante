// Generador de niveles 31+ (deterministas por número de nivel)
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function gen(k,att=0,sc=1){const R=mul(k*7919+att*104729),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
 const cls=k%50===0?'M':k%10===0?'H':k%10===1?'E':'N';
 const g=Math.min(1,(k-30)/170);// 0..1 progreso
 const colors=k<45?4:5;
 const types=g<.15?['gems','rocks','gold','gems+rocks']:['gems','rocks','gold','gems+rocks','gems+gold','rocks+gold','gems+rocks+gold'];
 const ty=pick(types);const map=Array.from({length:8},()=>Array(7).fill('.'));const goals={};
 // huecos simétricos
 if(R()<.35){const hs=pick([[[0,0],[0,6]],[[7,0],[7,6]],[[0,0],[0,6],[7,0],[7,6]],[[4,3]],[[3,0],[3,6]]]);for(const[y,x]of hs)map[y][x]='#'}
 const mult=(cls==='E'?.6:cls==='H'?1.3:cls==='M'?1.6:1)*sc;
 if(ty.includes('rocks')){goals.rocks=true;const n=Math.min(16,Math.round((6+g*8)*(cls==='E'?.6:1)*Math.sqrt(sc)));const p3=.1+g*.4,p2=.3;
  let placed=0,guard=0;while(placed<n&&guard++<200){const y=ri(3,7),x=ri(0,3);if(map[y][x]!=='.')continue;const hp=R()<p3?'3':R()<p2?'2':'1';map[y][x]=hp;map[y][6-x]=hp;placed++}}
 if(ty.includes('gold')){const n=cls==='E'?1:Math.min(3,1+Math.floor(g*2+R()));goals.gold=n;const xs=[1,3,5].sort(()=>R()-.5).slice(0,Math.min(n,2));for(const x of xs)if(map[2][x]==='.')map[2][x]='o'}
 if(ty.includes('gems')||!goals.rocks){const nc=Math.min(colors,ri(1,cls==='E'?2:3));const cs=[0,1,2,3,4].slice(0,colors).sort(()=>R()-.5).slice(0,nc);goals.gems={};
  const per=Math.round((24+g*30)*mult/Math.sqrt(nc));for(const c of cs)goals.gems[c]=per}
 return{cls,colors,goals,map:map.map(r=>r.join('')),gen:k}}
module.exports={gen};
if(require.main===module)for(let k=31;k<=60;k++)console.log(k,JSON.stringify(gen(k)))
