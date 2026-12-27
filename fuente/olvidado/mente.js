// Mi mente: cuaderno de los retos de pensar. Cuenta los de toda la aventura en
// cuatro capacidades, y deja entrenar la que se quiera sin gastar nada. Cada
// cinco retos sube un nivel y, si quedan menos de tres, da una luciérnaga. No mide a la persona: solo
// dice cuánto ha practicado.
night('mente','Mi mente','Un cuaderno con tus retos de memoria, lógica, palabras y atención. Entrenas el que quieras y al subir de nivel, si te quedan pocas luciérnagas, ganas una.',()=>{
 previewNorth();
 S.mind={count:{memoria:13,logica:21,palabras:4,atencion:8},days:{}};
 [1,2,4].forEach((n,k)=>{const d=new Date();d.setDate(d.getDate()-k);S.mind.days[dayId(d)]=n});
 return mindHome;
});
const mindSkills={
 memoria:{name:'Memoria',art:()=>icon('cielo-g0')},
 logica:{name:'Lógica',art:()=>icon('cielo-g1')},
 palabras:{name:'Palabras',art:()=>icon('cielo-g2')},
 atencion:{name:'Atención',art:()=>icon('cielo-g3')}
};
const mindStep=5;
const knowsMind=()=>mejora('mente')&&S.done>=2;
const mindCount=k=>S.mind?.count?.[k]||0;
const mindLevel=k=>1+Math.floor(mindCount(k)/mindStep);
// Qué capacidad usa el reto que está abierto ahora mismo.
function mindNow(){
 return lesson||ordering||pairs?'memoria':table||optics||shooting||forest||course?'logica':spelling?'palabras':hiding||mosaic||chartGame?'atencion':null;
}
// Se llama desde la ventana de victoria de cualquier reto. Devuelve la frase
// que se añade cuando sube de nivel.
function noteMind(kind=mindNow()){
 if(!mejora('mente')||!kind)return '';
 const m=S.mind??={count:{},days:{}},today=dayId();
 m.count[kind]=(m.count[kind]||0)+1;m.days[today]=(m.days[today]||0)+1;
 for(const d of Object.keys(m.days).sort().slice(0,-14))delete m.days[d];
 const up=m.count[kind]%mindStep===0;
 const gift=up&&lightsLeft()<3;
 if(gift)keepBook().spent-=1;
 writeSave();
 return up?icon('glowBug')+' '+mindSkills[kind].name+' sube al nivel '+mindLevel(kind)+(gift?': ganas una luciérnaga.':'.'):'';
}
const mindButton=()=>knowsMind()?`<button type="button" class="mindButton" id="mind" aria-label="Mi mente"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7c-3-4-10-3-11 2-5 0-8 6-5 10-5 3-4 10 1 12-1 6 5 10 10 8 2 3 5 2 5-1Z" fill="#f2a5c0" stroke="#5b2440" stroke-width="2.4"/><path d="M24 7c3-4 10-3 11 2 5 0 8 6 5 10 5 3 4 10-1 12 1 6-5 10-10 8-2 3-5 2-5-1Z" fill="#ffc4d6" stroke="#5b2440" stroke-width="2.4"/><path d="M15 15c3 0 5 2 5 5m-9 5c3-1 6 1 6 4m16-14c-3 0-5 2-5 5m9 5c-3-1-6 1-6 4" fill="none" stroke="#5b2440" stroke-width="2.2" stroke-linecap="round"/></svg><span>Mente</span></button>`:'';
function mindWeek(){
 const now=new Date(),first=new Date(now);first.setDate(now.getDate()-(now.getDay()+6)%7);
 const list=[...'LMXJVSD'].map((l,k)=>{const d=new Date(first);d.setDate(first.getDate()+k);return {l,n:S.mind?.days?.[dayId(d)]||0,now:dayId(d)===dayId(now)}});
 const top=Math.max(4,...list.map(d=>d.n)),total=list.reduce((n,d)=>n+d.n,0);
 return {total,html:`<div class="mindWeek" role="img" aria-label="${one(total,'reto')} esta semana">${list.map(d=>`<span class="${d.now?'now':''}"><i style="--h:${Math.round(100*d.n/top)}%"></i>${d.l}</span>`).join('')}</div>`};
}
function mindHome(){
 if(busy||game)return;
 const keys=Object.keys(mindSkills),week=mindWeek(),low=keys.reduce((a,b)=>mindCount(b)<mindCount(a)?b:a);
 resize.disconnect();
 show('album',`${header('Mi mente','Volver al valle')}
 <section class="mind"><h1>Mi mente</h1>
  <div class="mindTop">${week.html}<p><b>${one(week.total,'reto')}</b> esta semana</p></div>
  <div class="mindRows">${keys.map(k=>{const n=mindCount(k)%mindStep;return `<div class="mindRow ${k===low?'low':''}">${mindSkills[k].art()}
   <div><b>${mindSkills[k].name}</b><span>Nivel ${mindLevel(k)}</span><div class="mindDots" role="img" aria-label="${n} de ${mindStep} para el nivel siguiente">${Array.from({length:mindStep},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div></div>
   <button type="button" class="${k===low?'primary':'secondary'}" data-train="${k}" aria-label="Entrenar ${mindSkills[k].name.toLowerCase()}">Entrenar</button></div>`}).join('')}</div>
 </section>`);
 on('#back',home);
 for(const el of root.querySelectorAll('[data-train]'))el.onclick=()=>train(el.dataset.train);
 live('Mi mente. '+one(week.total,'reto')+' esta semana.');
}
// La dificultad sube con lo practicado. Los tableros son nuevos cada vez.
function train(kind){
 const d=Math.min(2,Math.floor(mindCount(kind)/10)),name='Mi mente',exit='Volver a Mi mente';
 const reward=()=>{
  const n=mindStep-1-mindCount(kind)%mindStep;
  return {message:n?(n===1?'Falta 1 reto':'Faltan '+n+' retos')+' para el nivel siguiente.':'¡Muy bien!',action:'Seguir',next:mindHome};
 };
 const none=()=>{};
 if(kind==='palabras')return startWord(newWord(d),mindHome,reward,none,name);
 if(kind==='logica')return startTable(TABLE.create(d),mindHome,reward,none,name);
 if(kind==='memoria')return mindCount(kind)%2&&knowsTomas()?startOrder(ORDER.random(stepsForHelp[d].tools),mindHome,reward,exit):rhythm(phrase(stepsForHelp[d].notes),mindHome,reward,name);
 mountPhoto(newPostcard(helpPicture(),d),{heading:name,backLabel:exit,back:mindHome,change:won=>won?reward():undefined});
}
