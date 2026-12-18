/* ---------- drawings ---------- */
const fr=(x,y,c,rr=5)=>`<circle cx="${x}" cy="${y}" r="${rr}" fill="${c}"/><circle cx="${x-rr*.35}" cy="${y-rr*.35}" r="${rr*.3}" fill="#fff" opacity=".5"/>`;
const soil=`<ellipse cx="50" cy="73" rx="42" ry="7" fill="#5b3a1f"/><ellipse cx="50" cy="71" rx="39" ry="5.5" fill="#7a4e2a"/><ellipse cx="38" cy="70" rx="6" ry="1.5" fill="#94643a"/><ellipse cx="64" cy="72" rx="5" ry="1.3" fill="#94643a"/>`;
const petals=(x,y,s)=>{let o='';for(let k=0;k<12;k++)o+=`<ellipse cx="${x}" cy="${y-s}" rx="${s*.35}" ry="${s*.7}" fill="#fbbf24" transform="rotate(${k*30} ${x} ${y})"/>`;return o+`<circle cx="${x}" cy="${y}" r="${s*.55}" fill="#6b3e1f"/><circle cx="${x-1}" cy="${y-1}" r="${s*.2}" fill="#8a5a2e"/>`};
const PL=[
 ()=>`<path d="M50 70V26M50 52L37 41M50 42l13-10" stroke="#2f7d32" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="36" cy="38" rx="10" ry="5" fill="#3f9b43"/><ellipse cx="64" cy="30" rx="10" ry="5" fill="#3f9b43"/><ellipse cx="50" cy="25" rx="8" ry="5" fill="#57b85a"/><ellipse cx="44" cy="60" rx="8" ry="4" fill="#3f9b43"/>${fr(40,49,'#e2402b',6)}${fr(61,42,'#e2402b',6)}${fr(55,58,'#f06a2b',5.5)}`,
 ()=>[30,50,70].map((x,k)=>`<g transform="translate(${x} ${k==1?58:63}) scale(${k==1?1:.72})"><ellipse rx="18" ry="11" fill="#4f9a2f"/><ellipse cy="-3" rx="13" ry="9" fill="#74bf45"/><ellipse cy="-5" rx="7" ry="5.5" fill="#a8dc6a"/><path d="M-9 -2q9 -9 18 0" stroke="#4f9a2f" fill="none" stroke-width="1.5"/></g>`).join(''),
 ()=>`<path d="M20 66c10-30 34-34 54-30" stroke="#3a7d2f" stroke-width="3" fill="none"/><path d="M24 50c-9-11 5-20 11-11c5-9 18-2 11 9z" fill="#3f8f3a"/><path d="M68 40c-6-10 6-17 11-8c6-6 15 3 7 10z" fill="#4c9e44"/><rect x="47" y="34" width="5" height="10" rx="2" fill="#6b4a1f"/><ellipse cx="38" cy="57" rx="13" ry="14" fill="#d9731a"/><ellipse cx="62" cy="57" rx="13" ry="14" fill="#d9731a"/><ellipse cx="50" cy="57" rx="13" ry="15" fill="#f0962f"/><ellipse cx="46" cy="51" rx="4" ry="7" fill="#f8b465" opacity=".6"/>`,
 ()=>`<path d="M46 71l2-24h5l2 24z" fill="#7a4e2a"/><path d="M50 50l-9-8M51 48l8-7" stroke="#7a4e2a" stroke-width="3"/><circle cx="50" cy="32" r="24" fill="#2e7d32"/><circle cx="38" cy="28" r="13" fill="#3a8f3e"/><circle cx="60" cy="24" r="11" fill="#3a8f3e"/>${[[36,36],[58,40],[50,22],[66,30],[42,22],[30,28],[52,46]].map(([x,y])=>fr(x,y,'#f59e0b',4.6)).join('')}`,
 ()=>`<path d="M48 71c-4-8 6-12 0-22c5 3 8 8 6 22z" fill="#6d5a45"/><path d="M50 50c-6-4-10-8-14-10M52 48c6-5 10-8 15-9" stroke="#6d5a45" stroke-width="3" fill="none"/>${[[34,38,16,9],[66,36,16,9],[50,28,18,11],[42,22,11,7],[60,22,11,7]].map(([x,y,a,b])=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#7d9a6a"/><ellipse cx="${x}" cy="${y-3}" rx="${a*.7}" ry="${b*.5}" fill="#9db58a"/>`).join('')}${[[30,42],[40,34],[58,40],[70,40],[52,30],[46,24]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3.2" fill="#3b3f2a"/>`).join('')}`,
 ()=>`<path d="M36 71V38M62 71V30" stroke="#3f8f3a" stroke-width="3.5"/><ellipse cx="44" cy="54" rx="8" ry="4" fill="#4c9e44" transform="rotate(-25 44 54)"/><ellipse cx="55" cy="48" rx="8" ry="4" fill="#4c9e44" transform="rotate(25 55 48)"/>${petals(36,34,8)}${petals(62,26,10)}`];
const plantSVG=(i,l)=>{const s=l?Math.min(1,.5+.05*l):0;return `<svg viewBox="0 0 100 80" aria-hidden="true">${soil}${l?`<g transform="translate(50 71) scale(${s}) translate(-50 -71)">${PL[i]()}</g>`:`<path d="M50 70v-6" stroke="#5b3a1f" stroke-width="2"/>`}</svg>`};
const orange=(x,y)=>`<circle cx="${x}" cy="${y}" r="26" fill="#f59e0b"/><circle cx="${x-8}" cy="${y-9}" r="7" fill="#fcd34d" opacity=".7"/><ellipse cx="${x+6}" cy="${y-27}" rx="8" ry="4" fill="#2f7d32" transform="rotate(-20 ${x+6} ${y-27})"/>`;
const grapes=(x,y)=>`<path d="M${x} ${y-30}v8" stroke="#6b4a1f" stroke-width="4"/>${[[-14,-14],[0,-16],[14,-14],[-7,-1],[7,-1],[0,12],[-14,10],[14,10],[0,24]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="9" fill="#6d28d9"/><circle cx="${x+a-3}" cy="${y+b-3}" r="2.5" fill="#c4b5fd"/>`).join('')}`;
const bee=(x,y)=>`<ellipse cx="${x-5}" cy="${y-12}" rx="8" ry="10" fill="#e0f2fe" stroke="#64748b" stroke-width="1.5"/><ellipse cx="${x+6}" cy="${y-12}" rx="8" ry="10" fill="#e0f2fe" stroke="#64748b" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="17" ry="12" fill="#facc15" stroke="#1f1a00" stroke-width="2"/><path d="M${x-5} ${y-11}v22M${x+5} ${y-11}v22" stroke="#1f1a00" stroke-width="4"/><circle cx="${x+14}" cy="${y-2}" r="2" fill="#1f1a00"/>`;
const leaf=(x,y,a)=>`<ellipse cx="${x}" cy="${y}" rx="15" ry="8" fill="#4d9a3a" transform="rotate(${a} ${x} ${y})"/><path d="M${x-12} ${y}h24" stroke="#2f6e25" stroke-width="1.5" transform="rotate(${a} ${x} ${y})"/>`;
const flower=(x,y)=>{let o='';for(let k=0;k<6;k++)o+=`<ellipse cx="${x}" cy="${y-9}" rx="5" ry="9" fill="#fde047" transform="rotate(${k*60} ${x} ${y})"/>`;return o+`<circle cx="${x}" cy="${y}" r="5" fill="#a16207"/>`};
const ICON={
 vel:`<svg viewBox="0 0 60 60" class="gi"><circle cx="30" cy="30" r="28" fill="#e9f3dc"/>${bee(30,34).replace(/r="2"/,'r="2.4"')}</svg>`,
 mem:`<svg viewBox="0 0 100 100" class="gi"><circle cx="50" cy="50" r="48" fill="#e9f3dc"/><path d="M50 62V40" stroke="#2f7d32" stroke-width="5"/><ellipse cx="40" cy="40" rx="11" ry="6" fill="#4caf50" transform="rotate(-25 40 40)"/><ellipse cx="60" cy="36" rx="11" ry="6" fill="#4caf50" transform="rotate(25 60 36)"/><path d="M28 60h44l-6 26H34z" fill="#c2622d"/><rect x="25" y="56" width="50" height="9" rx="3" fill="#d97a43"/></svg>`,
 calc:`<svg viewBox="0 0 100 100" class="gi"><circle cx="50" cy="50" r="48" fill="#e9f3dc"/><circle cx="50" cy="50" r="28" fill="#eab308"/><circle cx="50" cy="50" r="22" fill="#facc15"/><text x="50" y="61" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="30" fill="#713f12">€</text></svg>`,
 pal:`<svg viewBox="0 0 100 100" class="gi"><circle cx="50" cy="50" r="48" fill="#e9f3dc"/><rect x="24" y="24" width="52" height="52" rx="8" fill="#f5deb3" stroke="#a16207" stroke-width="3"/><text x="50" y="66" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="38" fill="#3b2a10">Ñ</text></svg>`,
 tinta:`<svg viewBox="0 0 100 100" class="gi"><circle cx="50" cy="50" r="48" fill="#e9f3dc"/><circle cx="36" cy="40" r="13" fill="#c81e1e"/><circle cx="64" cy="40" r="13" fill="#1d4ed8"/><circle cx="50" cy="64" r="13" fill="#15803d"/></svg>`};
const STAR=f=>`<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="${f?'#ffc23a':'none'}" stroke="${f?'#b7791f':'currentColor'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

/* ---------- word lists ---------- */
const CATS={frutas:'MANZANA NARANJA PERA CIRUELA CEREZA PLÁTANO FRESA MELOCOTÓN SANDÍA MELÓN',verduras:'LECHUGA ZANAHORIA PIMIENTO CEBOLLA ACELGA ESPINACA PEPINO CALABACÍN BERENJENA ALCACHOFA',herramientas:'MARTILLO TENAZAS SERRUCHO ALICATES AZADA RASTRILLO TALADRO CINCEL DESTORNILLADOR PALA','animales de granja':'VACA CERDO OVEJA CABRA CONEJO CABALLO BURRO MULA TORO TERNERO','pájaros':'GORRIÓN PALOMA GOLONDRINA JILGUERO CIGÜEÑA MIRLO URRACA ÁGUILA BÚHO LECHUZA','árboles':'ROBLE PINO ENCINA CHOPO OLMO HAYA CASTAÑO ABETO SAUCE FRESNO',muebles:'MESA SILLA ARMARIO SOFÁ CÓMODA ESTANTERÍA CAMA SILLÓN BAÚL APARADOR',instrumentos:'GUITARRA PIANO VIOLÍN TAMBOR FLAUTA TROMPETA ACORDEÓN ARPA BANDURRIA GAITA','prendas de ropa':'CAMISA PANTALÓN CHAQUETA JERSEY BUFANDA CALCETÍN ABRIGO FALDA CHALECO GORRA',oficios:'PANADERO CARPINTERO FONTANERO MÉDICO MAESTRO BOMBERO CARTERO PESCADOR ALBAÑIL SASTRE','partes del cuerpo':'RODILLA CODO HOMBRO TOBILLO CADERA CUELLO ESPALDA MEJILLA CEJA OREJA','cosas de cocina':'OLLA SARTÉN CAZO CUCHARA TENEDOR CUCHILLO ESPUMADERA COLADOR CACEROLA RALLADOR'};
for(const k in CATS)CATS[k]=CATS[k].split(' ');
const CLOSE=[['frutas','verduras'],['muebles','cosas de cocina'],['herramientas','cosas de cocina'],['pájaros','animales de granja'],['oficios','herramientas']];
const ALLW=Object.values(CATS).flat();
const COL=[['ROJO','#c81e1e'],['AZUL','#1d4ed8'],['VERDE','#15803d'],['NEGRO','#111111']];
const DIRS=['arriba','arriba a la derecha','a la derecha','abajo a la derecha','abajo','abajo a la izquierda','a la izquierda','arriba a la izquierda'];

/* ---------- games ---------- */
const eur=n=>(Number.isInteger(n)?String(n):n.toFixed(2).replace('.',','))+' €';
function choose(st,html,ok,msg,done){
 st.insertAdjacentHTML('beforeend',html);
 const bs=[...st.querySelectorAll('.opt')];
 bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.disabled=true);const good=b.dataset.v===String(ok);b.classList.add(good?'good':'bad');if(!good)bs.find(x=>x.dataset.v===String(ok))?.classList.add('good');done(good,msg)});
}
const GAMES={
 vel:{n:'Vistazo',area:'Velocidad y atención visual',rounds:5,how:'Mira la cruz del centro. Durante un instante aparecerá una fruta en medio y una abeja alrededor. Después dirás qué fruta era y dónde estaba la abeja.',
  round(st,d,done){
   const ms=Math.max(34,Math.round(700*.88**(d-1))),c=r(0,1),pos=r(0,7);
   const nd=d<5?0:Math.min(7,Math.floor((d-3)/2));
   const others=shuffle([0,1,2,3,4,5,6,7].filter(x=>x!==pos)).slice(0,nd);
   const ring=k=>{const a=k*Math.PI/4-Math.PI/2;return[160+118*Math.cos(a),160+118*Math.sin(a)]};
   st.innerHTML=`<p class="q">Mira la cruz del centro</p><svg class="vis" viewBox="0 0 320 320"><rect width="320" height="320" rx="24" fill="#e9f3dc"/><g></g></svg>`;
   const q=st.querySelector('.q'),g=st.querySelector('g'),svg=st.querySelector('svg');
   const cross=`<path d="M160 142v36M142 160h36" stroke="#1e3a1e" stroke-width="6" stroke-linecap="round"/>`;
   g.innerHTML=cross;
   setTimeout(()=>{
    g.innerHTML=(c?grapes:orange)(160,160)+bee(...ring(pos))+others.map(k=>d>=12?flower(...ring(k)):leaf(...ring(k),k*40)).join('');
    setTimeout(()=>{
     let m='';for(let k=0;k<70;k++)m+=`<rect x="${r(0,300)}" y="${r(0,300)}" width="${r(10,26)}" height="${r(6,18)}" rx="4" fill="${pick(['#f59e0b','#6d28d9','#facc15','#4d9a3a','#1f1a00','#e2402b'])}" transform="rotate(${r(0,90)} 160 160)"/>`;
     g.innerHTML=m;setTimeout(ask1,500)},ms)},1100);
   function ask1(){q.textContent='¿Qué fruta había en el centro?';g.innerHTML='';
    st.insertAdjacentHTML('beforeend',`<div class="opts"><button class="opt" data-v="0"><svg viewBox="100 100 120 120">${orange(160,165)}</svg>Naranja</button><button class="opt" data-v="1"><svg viewBox="100 100 120 120">${grapes(160,160)}</svg>Uvas</button></div>`);
    const bs=[...st.querySelectorAll('.opt')];bs.forEach(b=>b.onclick=()=>{st.querySelector('.opts').remove();ask2(+b.dataset.v)})}
   function ask2(a1){q.textContent='¿Dónde estaba la abeja?';
    g.innerHTML=cross+[0,1,2,3,4,5,6,7].map(k=>{const[x,y]=ring(k);return`<circle class="hit" data-k="${k}" cx="${x}" cy="${y}" r="30" fill="#fff" stroke="#1e5631" stroke-width="4"/>`}).join('');
    let used=false;
    svg.onclick=e=>{const t=e.target.closest('[data-k]');if(!t||used)return;used=true;const k=+t.dataset.k;
     if(k!==pos)t.setAttribute('fill','#ffb4a8');g.insertAdjacentHTML('beforeend',bee(...ring(pos)));
     const ok=a1===c&&k===pos;
     done(ok,ok?'':(a1!==c?c?'Eran uvas.':'Era una naranja.':'¡Acertaste la fruta!')+(k!==pos?` La abeja estaba ${DIRS[pos]}.`:' Acertaste la posición.'))}}
  }},
 mem:{n:'Semillero',area:'Memoria de trabajo',rounds:5,how:'Varias macetas brotarán una detrás de otra. Cuando terminen, tócalas en el mismo orden.',
  round(st,d,done){
   const n=d<8?3:4,len=Math.min(10,2+Math.ceil(d/2)),seq=[];
   while(seq.length<len){const v=r(0,n*n-1);if(v!==seq[seq.length-1])seq.push(v)}
   const pot=`<svg viewBox="0 0 100 100"><g class="sp"><path d="M50 62V36" stroke="#2f7d32" stroke-width="6"/><ellipse cx="38" cy="36" rx="13" ry="7" fill="#4caf50" transform="rotate(-25 38 36)"/><ellipse cx="62" cy="32" rx="13" ry="7" fill="#4caf50" transform="rotate(25 62 32)"/></g><path d="M24 62h52l-7 30H31z" fill="#c2622d"/><rect x="20" y="56" width="60" height="10" rx="3" fill="#d97a43"/></svg>`;
   st.innerHTML=`<p class="q">Recuerda ${len} brotes</p><div class="pots" style="--n:${n}">${Array.from({length:n*n},(_,k)=>`<button class="pot" data-k="${k}" disabled aria-label="Maceta ${k+1}">${pot}</button>`).join('')}</div>`;
   const q=st.querySelector('.q'),ps=[...st.querySelectorAll('.pot')];
   const flash=(k,t)=>{ps[k].classList.add('on');setTimeout(()=>ps[k].classList.remove('on'),t)};
   seq.forEach((k,i)=>setTimeout(()=>flash(k,700),900+i*1050));
   setTimeout(()=>{q.textContent='Repite el mismo orden';let i=0,over=false;
    ps.forEach(p=>{p.disabled=false;p.onclick=()=>{if(over)return;const k=+p.dataset.k;
     if(k===seq[i]){flash(k,350);i++;if(i===len){over=true;done(true)}}
     else{over=true;p.classList.add('bad');ps[seq[i]].classList.add('on');done(false,`Tocaba otra maceta: la que ahora brota. Llevabas ${i} de ${len}.`)}}})},900+len*1050);
  }},
 calc:{n:'El mercado',area:'Cálculo',rounds:5,how:'Cuentas sencillas de las compras. Elige la respuesta correcta. Tómate el tiempo que necesites.',
  round(st,d,done){
   const t=Math.min(6,Math.floor((d-1)/2));let txt,a,f=eur,dec=false;
   if(t===0){const x=r(2,9),y=r(2,9);a=x+y;f=n=>String(n);txt=`Tienes ${x} huevos y la vecina te da ${y} más. ¿Cuántos huevos tienes?`}
   else if(t===1){const x=r(12,48),y=r(11,39);a=x+y;txt=`Un melón cuesta ${x} € y una sandía ${y} €. ¿Cuánto pagas por los dos?`}
   else if(t===2){const p=r(3,17),pay=p<10?10:20;a=pay-p;txt=`Compras pan y fruta por ${p} € y pagas con un billete de ${pay} €. ¿Cuánto te devuelven?`}
   else if(t===3){const x=r(5,30),y=r(5,30),z=r(5,30);a=x+y+z;txt=`Gastas ${x} € en fruta, ${y} € en verdura y ${z} € en pescado. ¿Cuánto has gastado?`}
   else if(t===4){const q=r(2,6),p=r(2,9);a=q*p;txt=`Compras ${q} kilos de tomates a ${p} € el kilo. ¿Cuánto pagas?`}
   else if(t===5){const q=r(2,5),p=r(1,4)+.5;a=q*p;dec=true;txt=`Compras ${q} barras de pan a ${eur(p)} cada una. ¿Cuánto pagas?`}
   else{const q=r(2,6),p=r(3,9),pay=q*p<50?50:100;a=pay-q*p;txt=`Compras ${q} kilos de naranjas a ${p} € el kilo y pagas con ${pay} €. ¿Cuánto te devuelven?`}
   const deltas=dec?[.5,-.5,1,-1,1.5,-1.5,2]:[1,-1,2,-2,10,-10,5];
   const opts=[a,...shuffle(deltas.map(x=>a+x).filter(x=>x>0)).slice(0,3)];
   st.innerHTML=`<p class="q">${txt}</p>`;
   choose(st,`<div class="opts">${shuffle(opts).map(v=>`<button class="opt" data-v="${v}">${f(v)}</button>`).join('')}</div>`,a,`La respuesta era ${f(a)}.`,done);
  }},
 pal:{n:'Palabras',area:'Lenguaje',rounds:5,how:'Unas veces buscarás la palabra que no es de la misma familia. Otras, la letra que falta en una palabra.',
  round(st,d,done){
   if(d<4||Math.random()<.5){
    const k=d<6?3:4;let ca,cb;
    if(d>=8&&Math.random()<.6){[ca,cb]=shuffle([...pick(CLOSE)])}else{[ca,cb]=shuffle(Object.keys(CATS)).slice(0,2)}
    const odd=pick(CATS[cb]),ws=shuffle([...shuffle([...CATS[ca]]).slice(0,k),odd]);
    st.innerHTML=`<p class="q">¿Cuál no es de la misma familia?</p>`;
    choose(st,`<div class="opts">${ws.map(w=>`<button class="opt" data-v="${w}">${cap(w)}</button>`).join('')}</div>`,odd,`Era «${cap(odd)}»: las demás son ${ca}.`,done);
   }else{
    const cat=pick(Object.keys(CATS)),w=pick(CATS[cat].filter(x=>x.length>=(d<10?4:6)));
    const idx=shuffle([...w].map((ch,i)=>i).filter(i=>i>0&&'ABCDEFGHIJLMNOPRSTUVZ'.includes(w[i])))[0];
    const L=w[idx],pool=('AEIOU'.includes(L)?'AEIOU':'BCDFGLMNPRSTZ').split('').filter(x=>x!==L&&!ALLW.includes(w.slice(0,idx)+x+w.slice(idx+1)));
    const opts=shuffle([L,...shuffle(pool).slice(0,3)]);
    st.innerHTML=`<p class="q">¿Qué letra falta?</p><div class="word">${w.slice(0,idx)}<u>&nbsp;</u>${w.slice(idx+1)}</div>${d<9?`<p class="sub">Pista: es de ${cat}.</p>`:''}`;
    choose(st,`<div class="opts">${opts.map(x=>`<button class="opt" data-v="${x}">${x}</button>`).join('')}</div>`,L,`Faltaba la ${L}: ${cap(w)}.`,done);
   }
  }},
 tinta:{n:'Tinta',area:'Atención y autocontrol',rounds:8,how:'Verás el nombre de un color pintado con otro color. Toca el color de la tinta, no lo que pone. A veces la regla cambia: lee siempre el aviso de arriba.',
  round(st,d,done){
   const ink=r(0,3);let word=ink;if(Math.random()<Math.min(.9,.3+.06*d))while(word===ink)word=r(0,3);
   const rule=d>=8&&Math.random()<(d>=12?.5:.3)?'word':'ink',order=d>=5?shuffle([0,1,2,3]):[0,1,2,3],ans=rule==='ink'?ink:word;
   st.innerHTML=`<p class="rule ${rule==='word'?'word2':''}">${rule==='ink'?'Toca el <b>color de la tinta</b>':'Toca lo que <b>dice la palabra</b>'}</p><div class="ink" style="color:${COL[ink][1]}">${COL[word][0]}</div>`;
   choose(st,`<div class="opts">${order.map(k=>`<button class="opt col" data-v="${k}"><i style="background:${COL[k][1]}"></i>${cap(COL[k][0])}</button>`).join('')}</div>`,ans,rule==='ink'?`La tinta era ${COL[ink][0].toLowerCase()}.`:`La palabra decía ${COL[word][0].toLowerCase()}.`,done);
  }}};
const GKEYS=Object.keys(GAMES);
const NG={
 serie:{n:'Series',area:'Razonamiento numérico',rounds:5,how:'Verás una fila de números que siguen una regla. Descubre la regla y elige el número que viene después.',
  round(st,d,done){const max=Math.min(7,Math.floor((d+1)/2)),t=r(Math.max(0,max-2),max);let s,a,why;
   if(t===0){const b=r(1,9),k=r(2,5);s=[0,1,2,3].map(i=>b+k*i);a=b+4*k;why=`cada vez suma ${k}`}
   else if(t===1){const b=r(40,90),k=r(3,9);s=[0,1,2,3].map(i=>b-k*i);a=b-4*k;why=`cada vez resta ${k}`}
   else if(t===2){const b=r(1,4),k=r(2,3);s=[0,1,2,3].map(i=>b*k**i);a=b*k**4;why=`cada vez multiplica por ${k}`}
   else if(t===3){const b=r(1,6);s=[0,1,2,3,4].map(i=>b+i*(i+1)/2);a=b+15;why='suma 1, luego 2, luego 3…'}
   else if(t===4){const x=r(1,5),y=r(2,6);s=[x,y,x+y,x+2*y,2*x+3*y];a=3*x+5*y;why='cada número es la suma de los dos anteriores'}
   else if(t===5){const b=r(2,9),k=r(3,7),j=r(2,4);s=[b,b+k,b+k-j,b+2*k-j,b+2*k-2*j];a=b+3*k-2*j;why=`alterna sumar ${k} y restar ${j}`}
   else if(t===6){const b=r(1,5);s=[0,1,2,3,4].map(i=>(b+i)**2);a=(b+5)**2;why='son cuadrados: '+(b)+'×'+(b)+', '+(b+1)+'×'+(b+1)+'…'}
   else{const b=r(2,4),k=r(1,3);s=[b];for(let i=0;i<4;i++)s.push(s[i]*2+k);a=s[4]*2+k;why=`cada uno es el doble del anterior más ${k}`}
   const ds=[1,-1,2,-2,3,5,-3,10];const opts=[a,...shuffle(ds.map(x=>a+x).filter(x=>x!==a&&x>=0)).slice(0,3)];
   st.innerHTML=`<p class="q">¿Qué número viene después?</p><div class="seq">${s.map(x=>`<b>${x}</b>`).join('')}<b class="qm">?</b></div>`;
   choose(st,`<div class="opts">${shuffle(opts).map(v=>`<button class="opt" data-v="${v}">${v}</button>`).join('')}</div>`,a,`Era ${a}: ${why}.`,done)}},
 balanza:{n:'Balanza',area:'Álgebra sin letras',rounds:5,how:'Cada figura pesa siempre lo mismo. Mira las balanzas equilibradas y averigua cuánto pesa la figura que se pregunta.',
  round(st,d,done){const t=Math.min(4,Math.floor((d-1)/2));const SH=['<i class="fg tri"></i>','<i class="fg cir"></i>','<i class="fg sq"></i>'];
   const w=[r(2,9),r(2,9),r(2,9)];const row=(ks,tot)=>`<div class="bal"><span class="pan">${ks.map(k=>SH[k]).join('')}</span><span class="eq">=</span><span class="pan num">${tot}</span></div>`;
   const sum=ks=>ks.reduce((a,k)=>a+w[k],0);let rows,ask;
   if(t===0){rows=[[0,0]];ask=0}else if(t===1){rows=[[0,0,0]];ask=0}
   else if(t===2){rows=[[0,0],[0,1]];ask=1}else if(t===3){rows=[[0,1],[0,0,1]];ask=0}
   else{rows=[[0,0],[0,1,1],[1,2]];ask=2}
   const a=w[ask];st.innerHTML=`<p class="q">¿Cuánto pesa ${SH[ask]}?</p><div class="balances">${rows.map(k=>row(k,sum(k))).join('')}</div>`;
   const opts=[a,...shuffle([1,-1,2,-2,3].map(x=>a+x).filter(x=>x>0)).slice(0,3)];
   choose(st,`<div class="opts">${shuffle(opts).map(v=>`<button class="opt" data-v="${v}">${v}</button>`).join('')}</div>`,a,`Pesaba ${a}.`,done)}},
 logica:{n:'Lógica',area:'Deducción',rounds:5,how:'Lee las pistas con calma y deduce la respuesta. No hay prisa.',
  round(st,d,done){const NM=shuffle(['Ana','Luis','Pepe','Rosa','Juan','Carmen','Toni','Lola']);const t=Math.min(4,Math.floor((d-1)/2));
   const n=t===0?2:t===1?3:t<4?4:5,ord=NM.slice(0,n);// ord[0] el más alto
   const adj=pick([['mide más','mide menos','De mayor a menor altura'],['tiene más años','tiene menos años','De mayor a menor edad'],['llega antes','llega después','En orden de llegada']]);
   let cl=[];for(let i=0;i<n-1;i++)cl.push(Math.random()<.5?`${ord[i]} ${adj[0]} que ${ord[i+1]}.`:`${ord[i+1]} ${adj[1]} que ${ord[i]}.`);
   cl=shuffle(cl);const askTop=Math.random()<.5;let q,a;
   if(t>=3&&Math.random()<.5){const k=r(1,n-2);q=`${adj[2]}, ¿quién va en el puesto ${k+1}?`;a=ord[k]}
   else{q=`¿Quién ${askTop?adj[0]:adj[1]}?`;a=askTop?ord[0]:ord[n-1]}
   st.innerHTML=`<div class="clues">${cl.map(c=>`<p>${c}</p>`).join('')}</div><p class="q">${q}</p>`;
   choose(st,`<div class="opts">${shuffle([...ord]).slice(0,n).map(v=>`<button class="opt" data-v="${v}">${v}</button>`).join('')}</div>`,a,`Era ${a}. Ordenados: ${ord.join(', ')}.`,done)}},
 reloj:{n:'Reloj y rebajas',area:'Cálculo de la vida diaria',rounds:5,how:'Problemas de horas, rebajas y repartos como los del día a día. Elige la respuesta correcta.',
  round(st,d,done){const t=Math.min(5,Math.floor((d-1)/2));const hh=m=>`${Math.floor(m/60)%24}:${String(m%60).padStart(2,'0')}`;let txt,a,f=String,ds;
   if(t===0){const h=r(8,18)*60+pick([0,15,30,45]),m=pick([15,30,45]);a=h+m;f=hh;ds=[15,-15,30,60];txt=`Son las ${hh(h)}. La comida estará lista en ${m} minutos. ¿A qué hora?`}
   else if(t===1){const h=r(8,18)*60+r(0,11)*5,m=r(25,95);a=h+m;f=hh;ds=[5,-5,10,-10,60];txt=`El autobús sale a las ${hh(h)} y el viaje dura ${m} minutos. ¿A qué hora llegas?`}
   else if(t===2){const p=r(2,9)*10,pc=pick([10,20,25,50]);f=eur;a=p-p*pc/100;ds=[1,-1,2,-2,5];txt=`Una chaqueta cuesta ${p} € y la rebajan un ${pc}%. ¿Cuánto cuesta ahora (en euros)?`}
   else if(t===3){const n=pick([3,4,5,6]),tot=n*r(6,25);f=eur;a=tot/n;ds=[1,-1,2,-2,3];txt=`Entre ${n} amigos pagáis una cena de ${tot} €, a partes iguales. ¿Cuánto paga cada uno?`}
   else if(t===4){const a0=r(7,10)*60+r(0,11)*5,b0=a0+r(70,200);a=b0-a0;ds=[5,-5,10,-10,60,-60];f=m=>`${Math.floor(m/60)} h ${m%60} min`;txt=`Sales de casa a las ${hh(a0)} y vuelves a las ${hh(b0)}. ¿Cuánto tiempo has estado fuera?`}
   else{const p=r(4,12)*10,pc=pick([20,25,30]),pc2=10;a=Math.round((p*(1-pc/100))*(1-pc2/100)*100)/100;ds=[p*pc2/100,-p*pc2/100,1,-2];f=eur;txt=`Unos zapatos de ${p} € tienen un ${pc}% de rebaja y, sobre ese precio, un ${pc2}% más. ¿Cuánto pagas?`}
   const opts=[a,...shuffle(ds.map(x=>Math.round((a+x)*100)/100).filter(x=>x>0&&x!==a)).slice(0,3)];
   st.innerHTML=`<p class="q">${txt}</p>`;
   choose(st,`<div class="opts">${shuffle(opts).map(v=>`<button class="opt" data-v="${v}">${f(v)}</button>`).join('')}</div>`,a,`Era ${f(a)}.`,done)}}};
Object.assign(GAMES,NG);GKEYS.length=0;GKEYS.push(...Object.keys(GAMES));
Object.assign(ICON,{
 serie:`<svg viewBox="0 0 100 100" class="gi"><circle cx="50" cy="50" r="48" fill="#dbeafe"/><text x="50" y="60" text-anchor="middle" font-size="26" font-weight="900" fill="#1e3a8a" font-family="sans-serif">2 4 8</text></svg>`,
 balanza:`<svg viewBox="0 0 100 100" class="gi"><circle cx="50" cy="50" r="48" fill="#fef3c7"/><path d="M50 22v50M22 36h56" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><path d="M22 36l-10 22h20zM78 36l-10 22h20z" fill="#f59e0b" stroke="#78350f" stroke-width="3"/><rect x="34" y="72" width="32" height="8" rx="3" fill="#78350f"/></svg>`,
 logica:`<svg viewBox="0 0 100 100" class="gi"><circle cx="50" cy="50" r="48" fill="#ede9fe"/><rect x="18" y="50" width="16" height="26" rx="3" fill="#8b5cf6"/><rect x="42" y="34" width="16" height="42" rx="3" fill="#6d28d9"/><rect x="66" y="58" width="16" height="18" rx="3" fill="#a78bfa"/><text x="50" y="28" text-anchor="middle" font-size="20" font-weight="900" fill="#4c1d95" font-family="sans-serif">?</text></svg>`,
 reloj:`<svg viewBox="0 0 100 100" class="gi"><circle cx="50" cy="50" r="48" fill="#dcfce7"/><circle cx="50" cy="50" r="30" fill="#fff" stroke="#166534" stroke-width="5"/><path d="M50 50V30M50 50l14 8" stroke="#166534" stroke-width="5" stroke-linecap="round"/></svg>`});
