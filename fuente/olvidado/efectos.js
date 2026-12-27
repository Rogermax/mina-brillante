const Q=s=>document.querySelector(s),root=Q('#stage'),dialog=Q('#dialog');
const icon=(name,cls='')=>`<svg aria-hidden="true" class="icon ${cls}"><use href="#${name}"/></svg>`;
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=t=>new Promise(resolve=>setTimeout(resolve,t));
function tool(t,axe=false){
 const look=[
  ['#eac58c','#99532a','#592e20','#f4be79'],['#ddd2bb','#817978','#4e4350','#f8eaca'],
  ['#e0f6ff','#7897b3','#3d5069','#f9ffff'],['#70fafa','#1d97da','#253ca0','#e4ffff'],
  ['#fff8ff','#b095ff','#382868','#fff8c7']
 ][t];
 const [light,mid,dark,high]=look;
 return `<svg aria-hidden="true" viewBox="0 0 120 120" class="tool t${t}">
  <g transform="rotate(39 60 60)" stroke-linejoin="round">
  <use href="#handle"/>
  ${axe&&t===2?`<g transform="translate(120 0) scale(-1 1)"><path d="M56 19 67 16Q89 14 99 4Q118 39 98 68Q78 45 68 44L56 40Z" fill="url(#chisel)" stroke="#493328" stroke-width="3"/><path d="M91 10Q105 41 92 61L98 67Q119 40 99 5Z" fill="#ffebbc"/></g>`:''}
  ${axe?`<path d="M45 20 67 16Q89 14 99 4Q118 39 98 68Q78 45 68 44L45 40Z" fill="url(#chisel)" stroke="#493328" stroke-width="3"/><path d="M91 10Q105 41 92 61L98 67Q119 40 99 5Z" fill="#ffebbc"/><path d="M53 17 70 16 69 46 52 43Z" fill="url(#brass)"/>`:
  `<path d="M-1 48Q13 14 60 13Q106 13 121 48Q87 32 60 38Q32 32-1 48Z" fill="${dark}" stroke="#3b241d" stroke-width="4"/>
  <path d="M-1 47Q14 15 60 14Q105 14 121 47Q90 26 60 29Q27 25-1 47Z" fill="${mid}"/>
  <path d="M1 43Q16 16 60 14Q104 15 117 42L92 28 70 21 46 21 22 29Z" fill="${light}"/>
  <path d="M8 37Q23 19 49 18M71 17Q99 20 110 35" fill="none" stroke="${high}" stroke-width="3.3" stroke-linecap="round"/>
  <path d="M1 47 21 30 49 26 44 32 25 35ZM118 45 96 29 71 26 84 33Z" fill="${light}" opacity=".72"/>
  ${t===0?'<path d="m36 17 3 19m2-18 4 18m37-18-4 18m-3-18-4 18" stroke="#794227" stroke-width="4"/>':t===1?'<path d="m29 22 8 6-4 6m45-17 4 7-6 5 3 6" fill="none" stroke="#574a48" stroke-width="2"/>':'<path d="M33 16 39 35 45 34 41 15ZM86 16 80 35 74 34 78 15Z" fill="url(#brass)"/>'}
  <path d="M47 12 60 7 73 12 72 38 60 46 48 38Z" stroke="#6b4427" stroke-width="2" fill="url(#brass)"/>
  <path d="M60 12 70 25 60 40 50 25Z" stroke="#593720" stroke-width="1.5" fill="${mid}"/><path d="M60 12 60 26 50 25Z" fill="${high}"/>
  ${t===4?'<path d="M1 43 19 24 48 17 45 26 21 33ZM119 43 101 24 72 17 75 26 99 33Z" fill="url(#lunarSilver)"/><circle cx="60" cy="26" r="15" stroke="#ffda83" stroke-width="2.7" fill="#312159"/><use href="#halfMoon" x="47" y="13" width="26" height="26"/>':''}
  ${t===3?'<path d="M0 47 17 29 44 26 28 32ZM120 47 98 28 80 26 89 32Z" fill="#56edff"/><path d="m97 7 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="#fff"/>':''}`}
  </g></svg>`;
}
let ac,enabled=true;
function unlock(){
 if(!enabled)return;
 try{
  if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
document.addEventListener('pointerdown',unlock,{passive:true});
document.addEventListener('keydown',unlock);
function tone(f,d=.16,vol=.07,dt=0,w='sine',end=f){
 if(!ac||!enabled)return;
 const t=ac.currentTime+dt,o=ac.createOscillator(),v=ac.createGain();
 o.type=w;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.009);
 v.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+d+.02);
}
const chord=(notes=[392,494,587,784],s=.085)=>notes.forEach((f,i)=>{
 tone(f,.55,.09,i*s);tone(f*2,.24,.018,i*s+.02);
});
function forgeNote(n){tone([330,440,554,660,784][n],.53,.1,0,'triangle');tone([990,1320,1662,1980,2352][n],.32,.045)}
function thud(tier){
 buzz(14+tier*7);
 tone(162+tier*20,.16+tier*.08,.17,0,'triangle',43);
 tone(499+tier*159,.07,.07,0,'triangle',90);
 tone(1220+tier*310,.1+.14*tier,.025,.02);
 if(tier>1)tone(106,.56,.14,.12,'sine',39);
}
const shine=['#ff7770','#65caff','#50ecaf','#ffdc6b','#eaabff'];
function sparks(el,colors,n=20,scale=1){
 if(!el||!motion())return;
 const b=el.getBoundingClientRect(),size=Math.min(60,b.width)*scale;
 const layer=document.createElement('span');layer.className='sparks';
 Object.assign(layer.style,{left:b.left+b.width/2+'px',top:b.top+b.height/2+'px'});
 document.body.append(layer);
 for(let i=0;i<n;i++){
  const bit=document.createElement('i'),a=2*Math.PI*(i+Math.random())/n,
   speed=(.38+Math.random()*1.04)*size,x=Math.cos(a)*speed,y=Math.sin(a)*speed-size*.55,
   spin=Math.random()*600-300,life=360+Math.random()*280,px=3+Math.random()*6;
  Object.assign(bit.style,{background:colors[i%colors.length],width:px+'px',height:(px*.8)+'px'});
  layer.append(bit);
  bit.animate([0,.18,.38,.6,.8,1].map(t=>({
   transform:`translate(${x*t*1.72}px,${(y*t*1.72+t*t*size*2.7)}px) rotate(${t*spin}deg) scale(${1-.66*t})`,
   opacity:t>.75?(1-t)*4:1,offset:t
  })),{duration:life,fill:'forwards'});
 }
 setTimeout(()=>layer.remove(),700);
}
function flare(el,color='#ffd788',k=1){
 if(!el||!motion())return;
 const b=el.getBoundingClientRect(),s=b.width;
 const a=document.createElement('i');a.className='wave';
 Object.assign(a.style,{left:b.left+'px',top:b.top+'px',width:s+'px',height:b.height+'px',color});
 document.body.append(a);
 a.animate([{transform:'scale(.44)',opacity:.95},{transform:'scale('+2.45*k+')',opacity:0}],{duration:380+110*k,easing:'ease-out'}).onfinish=()=>a.remove();
}
function arc(from,to,duration){
 if(!from||!to||!motion())return;
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2;
 const dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
 const el=document.createElement('i');el.className='streak';
 Object.assign(el.style,{left:x+'px',top:y+'px',width:Math.hypot(dx,dy)+'px',rotate:Math.atan2(dy,dx)+'rad'});
 document.body.append(el);
 el.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)',opacity:1,offset:.7},{transform:'scaleX(1)',opacity:0}],
  {duration,fill:'forwards'}).onfinish=()=>el.remove();
}
function quake(tier){
 if(!motion()||!Q('.tray'))return;
 const s=1+tier*1.75;
 Q('.tray').animate([0,1,-1,.6,-.38,.14,0].map((p,i)=>({transform:`translate(${s*p}px,${s*(i%3-1)*Math.abs(p)}px)`})),{duration:180+50*tier});
}
const tile=i=>Q('[data-tile="'+i+'"]');
function launchRocket(g,at,type){
 const origin=tile(at),x=at%g.W,y=Math.floor(at/g.W);
 if(!origin)return;
 const ends=[];
 if(type==='dynH'||type==='cross')ends.push(at-x,at-x+g.W-1);
 if(type==='dynV'||type==='cross')ends.push(x,x+g.W*(g.H-1));
 for(const i of ends){
  if(i===at)continue;
  const target=tile(i);if(!target)continue;
  arc(origin,target,365);
  const a=origin.getBoundingClientRect(),b=target.getBoundingClientRect(),dx=b.left-a.left,dy=b.top-a.top;
  const rocket=document.createElement('span');
  rocket.innerHTML=icon('beamRocket');
  Object.assign(rocket.style,{position:'fixed',zIndex:12,pointerEvents:'none',top:a.top+'px',left:a.left+'px',
   width:a.width+'px',height:a.height+'px',rotate:(Math.atan2(dy,dx)*180/Math.PI+90)+'deg'});
  Object.assign(rocket.firstElementChild.style,{width:'100%',height:'100%'});
  document.body.append(rocket);
  rocket.animate([{translate:'0px 0px'},{translate:dx+'px '+dy+'px',opacity:.1}],{duration:280,easing:'ease-in'}).onfinish=()=>rocket.remove();
 }
 origin.firstElementChild.style.opacity='0';
 tone(318,.29,.12,0,'triangle',1170);
}
async function explode(game,frames){
 const clears=frames.filter(f=>f.kind==='clear'&&f.fx.type!=='gold');
 if(!motion()){
  thud(game.tier);
  for(const f of clears)for(const e of f.cl)tile(e.i)?.classList.add('flash');
  await sleep(145);return;
 }
 for(const f of clears){
  const at=f.fx.at??f.cl[0]?.i??0,stones=f.cl.filter(e=>e.dmg);
  const hits=f.cl.filter(e=>!e.dmg),p=tile(at),tier=game.tier;
  const target=tile(stones[0]?.i);
  if(['dynH','dynV','cross'].includes(f.fx.type))launchRocket(game,at,f.fx.type);
  if(p&&['star','star2','all'].includes(f.fx.type)){
   const star=p.firstElementChild;
   star.animate([{scale:1},{scale:1.55,rotate:'80deg',filter:'brightness(1.7)'},{scale:.5,rotate:'180deg',opacity:0}],{duration:480,fill:'forwards'});
   tone(493,.42,.074,0,'sine',1480);flare(p,'#ffffac',2.4);
   for(const hit of hits)if(hit.i!==at)arc(p,tile(hit.i),410);
   await sleep(175);
  }
  if(p&&['bomb','mega','big'].includes(f.fx.type)){
   p.firstElementChild.style.opacity='0';
   flare(p,'#ffb541',game.talents.radio?4.7:3.3);sparks(p,['#fff9cf','#ff8241','#ffcb5b'],48,1.55);
   tone(138,.4,.15,0,'triangle',43);
   for(const e of stones)arc(p,tile(e.i),260);
  }
  if(p){
   flare(p,shine[hits[0]?.c]||'#fff3b1',1.1+tier*.35);
   tone(480+Math.min(hits.length,10)*31,.18,.076);
  }
  for(const e of hits){
   const el=tile(e.i);
   if(!el)continue;
   const d=ORE.distance(game,e.i,at)*20;
   const pic=el.firstElementChild;
   if(f.fx.fused){
    // El grupo se recoge en la casilla tocada.
    const a=el.getBoundingClientRect(),b=p.getBoundingClientRect();
    if(e.i!==at)pic?.animate([{translate:'0px 0px'},{translate:(b.x-a.x)+'px '+(b.y-a.y)+'px',scale:.55}],{duration:230,easing:'ease-in',fill:'forwards'});
    continue;
   }
   pic?.animate([{transform:'scale(1)'},{transform:'scale(1.19)',filter:'brightness(1.9)'},{transform:'scale(.12)',opacity:0}],
    {duration:185,delay:d,fill:'forwards'});
   setTimeout(()=>sparks(el,[shine[e.c]||'#ffcb79','#fff6db'],7,.67),d+58);
  }
  if(!target){await sleep(210);continue}
  const swing=document.createElement('span');swing.className='swing';swing.innerHTML=tool(tier);
  target.appendChild(swing);arc(p,target,205);
  swing.animate([{transform:'translate(40%,-56%) rotate(42deg)',opacity:0},
   {transform:'translate(31%,-44%) rotate(19deg)',opacity:1,offset:.39},
   {transform:'translate(13%,-20%) rotate(-60deg)',opacity:1,offset:.7},
   {transform:'translate(27%,-35%) rotate(-35deg)',opacity:0}],{duration:280,fill:'forwards'}).onfinish=()=>swing.remove();
  await sleep(165);
  thud(tier);quake(tier);
  if(tier>0)flare(target,tier>1?'#96f5ff':'#ffe6a4',1+tier*.46);
  const speed=tier>=3?55:Math.min(83,300/stones.length);
  for(let j=0;j<stones.length;j++){
   const h=stones[j],el=tile(h.i);
   if(!el)continue;
   if(game.L.crystal){
    const from=hits.find(e=>ORE.distance(game,e.i,h.i)===1);
    arc(from?tile(from.i):p,el,speed+155);
    if(j)await sleep(speed);
   }else if(j>0){arc(tile(stones[j-1].i),el,speed+75);await sleep(speed)}
   const pic=el.firstElementChild;
   pic?.animate([{filter:'brightness(2.6)',transform:'scale(1.14)'},
    {filter:'brightness(1)',transform:h.hp?'scale(.92)':'rotate(18deg) scale(.1)',opacity:h.hp?1:0}],
    {duration:205,fill:'forwards'});
   if(j)tone(130+j*41,.21,.067,0,'triangle',74);
   if(game.L.crystal&&!h.hp){
    sparks(el,['#99ceff','#f2efdc','#fff','#b9acff'],22,1.1);tone(740+j*71,.28,.05);
    arc(el,Q('.metric .icon'),395);
   }else if(!h.hp){sparks(el,['#fee493','#ac9781','#ffb438','#fffadb','#786061'],18,tier===3?1.26:.96);tone(730+j*64,.35,.035)}
   else sparks(el,['#ffe7a4','#d29b56'],11,.67);
  }
  await sleep(130);
 }
}
