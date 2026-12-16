const styles={
 cobre:{n:'Caverna',desc:'Piedra, latón y luz de farol',ic:'crest',meta:'#081d23'},
 mapa:{n:'Cartografía',desc:'Papel, tinta y grabados alpinos',ic:'rose',meta:'#f7e9c9'},
 cielo:{n:'Observatorio',desc:'Gemas con astros grabados',ic:'orbit',meta:'#0c1028'}
};
const params=new URLSearchParams(location.search);
const validStyle=k=>Object.prototype.hasOwnProperty.call(styles,k);
function useStyle(k){
 if(!validStyle(k))k='cielo';
 S.style=k;
 document.documentElement.dataset.style=k;
 const theme=document.querySelector('meta[name=theme-color]');
 if(theme)theme.content=styles[k].meta;
 for(const mark of document.querySelectorAll('.brand use,.runBrand use'))mark.setAttribute('href','#'+styles[k].ic);
}
function styleMenu(){
 if(G&&(busy||G.over))return;
 sheet(`<button class="x" id="x">Cerrar</button><h2 class="mindTitle">Aspecto</h2>
  <p class="sub">Cambia de paisaje y conserva tu partida.</p>
  <div class="styles">${Object.entries(styles).map(([id,t])=>`
  <button data-style-for="${id}" aria-pressed="${S.style===id}">
   <span><b>${t.n}</b><small>${t.desc}</small><span class="tallas" aria-hidden="true">${[0,1,2,3,4].map(k=>U(id+'-g'+k)).join('')}</span></span>${S.style===id?'<i>✓</i>':''}
  </button>`).join('')}</div>`);
 $('#x').onclick=closeSheet;
 document.querySelectorAll('[data-style-for]').forEach(b=>b.onclick=()=>{
  useStyle(b.dataset.styleFor);save();
  // Un enlace de muestra no debe imponer el estilo anterior al recargar.
  if(params.has('estilo')){
   try{const u=new URL(location.href);u.searchParams.set('estilo',S.style);history.replaceState(null,'',u)}catch(e){}
  }
  closeSheet();
 });
}
$('#styles').onclick=styleMenu;
function routePoint(i,mi){
 const offset=mi*1.3;
 if(S.style==='cielo')return 50+[0,-22,-9,21,5,-20,4,22,10,-10][i];
 if(S.style==='mapa')return 50+21*Math.sin(i*1.38+offset);
 return 50+25*Math.sin(i*1.05+offset);
}
function trailPath(points){
 let d=`M${points[0][0]} ${points[0][1]}`;
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i],p=points[i-1],mid=(y+p[1])/2;
  d+=S.style==='cielo'?` L${x} ${y}`:` C${p[0]} ${mid} ${x} ${mid} ${x} ${y}`;
 }
 return d;
}
