// El motor ya ha decidido qué casillas reciben daño. La imagen sigue ese
// resultado: un pulso por gema y un trazo corto solo hacia cada blanco real.
function impactWave(frame){
 const game=G,at=frame.fx.at,w=game.W,board=$('#board'),time=new Map();
 const gems=frame.cl.filter(c=>c.k==='g');
 const targets=frame.cl.filter(c=>c.dmg&&c.k!=='g');
 const distance=(i,j)=>Math.abs(i%w-j%w)+Math.abs(Math.floor(i/w)-Math.floor(j/w));
 const onTime=(ms,fn)=>setTimeout(()=>{if(G===game&&!cur.closed)fn()},ms);
 for(const gem of gems){
  const i=gem.i,delay=Math.min(170,distance(i,at)*27),color=GEMC[gem.c];
  time.set(i,delay);
  onTime(delay+78,()=>{
   const [x,y]=ctr(i),n=gems.length>9?4:7;
   add({t:'ring',x,y,r0:cell*.16,r1:cell*.81,c:color,w:cell*.065,dl:.061});
   for(let j=0;j<n;j++){
    const a=2*Math.PI*(j+.16*Math.random())/n,speed=cell*(.043+Math.random()*.038);
    add({t:'shard',x:x+Math.cos(a)*cell*.21,y:y+Math.sin(a)*cell*.21,
     vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,g:.033,r:cell*(.055+Math.random()*.042),c:color,rot:a,vr:.13,dl:.048});
   }
  });
 }
 for(const hit of targets){
  const source=gems.filter(c=>distance(c.i,hit.i)===1).sort((a,b)=>time.get(a.i)-time.get(b.i))[0];
  if(!source)continue;
  const start=time.get(source.i)+74,arrive=start+145;
  time.set(hit.i,arrive);
  const [x,y]=ctr(source.i),[tx,ty]=ctr(hit.i);
  const pulse=document.createElement('i');
  pulse.className='contactRay';pulse.setAttribute('aria-hidden','true');
  pulse.dataset.from=source.i;pulse.dataset.to=hit.i;
  pulse.style.cssText=`left:${x}px;top:${y-3}px;width:${cell*.68}px;--ray:${GEMC[source.c]};--turn:${Math.atan2(ty-y,tx-x)}rad`;
  board.appendChild(pulse);
  pulse.animate([
   {transform:'rotate(var(--turn)) translateX(0) scaleX(.1)',opacity:0},
   {transform:'rotate(var(--turn)) translateX(23%) scaleX(1)',opacity:1,offset:.49},
   {transform:'rotate(var(--turn)) translateX(142%) scaleX(.06)',opacity:0}
  ],{duration:218,delay:start,fill:'both',easing:'ease-out'}).onfinish=()=>pulse.remove();
  onTime(arrive,()=>{
   add({t:'ring',x:tx,y:ty,r0:cell*.14,r1:cell*.59,c:'#ffdc8c',w:5,dl:.062});
   add({t:'glow',x:tx,y:ty,r:cell*.65,c:'#ffd382',dl:.085});
  });
 }
 if(targets.length)tone(166,.19,'triangle',.064,.21);
 return time;
}
