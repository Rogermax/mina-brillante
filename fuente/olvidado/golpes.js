// Golpes con emoción: una jugada grande se celebra encima del tablero, y las
// que rompen algo seguidas suben de nota como una escala. Es solo dibujo y
// sonido: no cambia reglas, puntos ni tiempos.
night('golpes','Golpes con más emoción','Las jugadas grandes se celebran con letras, luz y temblor. Si rompes roca varias veces seguidas, la racha suena cada vez más alta.',()=>previewParty());
const runNotes=[523,587,659,784,880,1047,1175,1319];
// Qué merece celebrarse: fuerza de 0 (nada) a 3 y la palabra que se enseña.
function applause(prev,now,frames,loss,run){
 const rocks=list=>list.filter(c=>c?.k==='r').length,broken=rocks(prev)-rocks(now);
 const fused=Math.max(0,...frames.map(f=>f.fx?.fused||0));
 const gems=frames.reduce((n,f)=>n+(f.kind==='clear'&&f.fx?.type!=='gold'?f.cl.filter(e=>!e.dmg).length:0),0);
 if(broken>2)return [3,'¡'+broken+' rocas a la vez!'];
 if(broken===2)return [2,'¡Dos de un golpe!'];
 // La racha se oye siempre, pero solo se escribe de vez en cuando.
 if(loss>0&&(run===3||run>3&&run%4===2))return [run>3?3:1,'¡Racha de '+run+'!'];
 if(fused>14)return [3,'¡'+fused+'! ¡Enorme!'];
 if(fused>9)return [2,'¡'+fused+'! ¡Qué fuerza!'];
 if(gems>8)return [2,'¡Golpazo!'];
 if(gems>6)return [1,'¡Buen golpe!'];
 return [0,''];
}
function applaud(g,prev,frames,loss){
 if(!mejora('golpes')||g.demo||lab)return;
 g.run=loss>0?(g.run||0)+1:0;
 if(g.run>1){const f=runNotes[Math.min(g.run-2,7)];tone(f,.34,.07,.05,'triangle');tone(f*2,.2,.02,.07)}
 const [k,text]=applause(prev,g.cells,frames,loss,g.run);
 const tray=Q('.tray');
 if(!k||!tray)return;
 const b=tray.getBoundingClientRect(),el=document.createElement('b');
 el.className='cheer cheer'+k;el.setAttribute('aria-hidden','true');el.textContent=text;
 Object.assign(el.style,{left:b.left+b.width/2+'px',top:b.top+'px',maxWidth:b.width+'px'});
 document.querySelectorAll('.cheer').forEach(old=>old.remove());
 document.body.append(el);
 const end=()=>el.remove();
 if(!motion()){setTimeout(end,900);return}
 el.animate([{transform:'translate(-50%,-30%) scale(.4)',opacity:0},{transform:'translate(-50%,-50%) scale(1.14)',opacity:1,offset:.16},
  {transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.28},{transform:'translate(-50%,-62%) scale(1)',opacity:1,offset:.76},
  {transform:'translate(-50%,-110%) scale(.94)',opacity:0}],{duration:850+k*110,easing:'ease-out'}).finished.then(end,end);
 quake(k*.7);buzz(k>1?[20,40,26]:18);
 sparks(el,['#ffe58c','#fff8dc',shine[k]],10+k*8,1.5+k*.45);
 [0,4,7].slice(0,k).forEach((n,i)=>tone(440*2**(n/12),.3,.05,.06+i*.06,'triangle'));
}
