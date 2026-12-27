// El paisaje del valle respira: la imagen se acerca muy despacio y algo se
// mueve delante según el lugar. Todo son transformaciones de CSS, sin bucle
// propio, y se queda quieto si el móvil pide menos movimiento.
night('vivo','Un valle vivo','El paisaje se mueve: luciérnagas en el valle, chispas en la fragua y nieve en Navidad. Cada luciérnaga que guardas vuela en él.',()=>{
 Object.assign(S,{done:3,stone:8,coins:11});keepBook().spent=-6;
 return ()=>home();
});
const indoors={smith:'embers',oreCart:'motes',vault:'motes'};
const snowing=(d=new Date())=>d.getMonth()===11&&d.getDate()>=20||d.getMonth()===0&&d.getDate()<=6;
function livingAir(kind){
 if(!mejora('vivo')||!motion())return '';
 const place=indoors[kind.split(' ')[0]]||(snowing()?'snow':'bugs');
 // Los sitios salen de una secuencia fija, repartida sin amontonarse.
 const spot=k=>(k*61.8+17)%100;
 const bits=(name,n)=>Array.from({length:n},(_,k)=>{
  const x=spot(k),far=(k*7)%5/4;
  return `<i class="${name}" style="--x:${x.toFixed(1)}%;--y:${(14+spot(k+9)*.56).toFixed(1)}%;--s:${(1-far*.55).toFixed(2)};--t:${(7+far*6+k%3).toFixed(1)}s;--d:-${(k*1.73%13).toFixed(1)}s;--w:${k%2?'':'-'}${12+k*5%17}px"></i>`;
 }).join('');
 const mine=Math.min(10,Math.max(0,lightsLeft())),swarm=place==='embers'||place==='motes'?0:mine||2;
 return `<div class="air ${place}" aria-hidden="true">${place==='snow'?bits('flake',38):place==='embers'?bits('ember',20):place==='motes'?bits('mote',18):''}${bits('bug',swarm)}</div>`;
}
