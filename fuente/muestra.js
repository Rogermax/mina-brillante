// Las muestras solo viven en la pestaña. Nunca leen ni escriben la partida habitual.
const samples={
 escudo:'Escudo de prueba',renacer:'Renacer de prueba',rescate:'Rescate de prueba',
 guia:'Práctica del primer nivel',forja:'Práctica de poderes',
 libre:'Partida de prueba',arbol:'Árbol de prueba',novato:'Primera visita',regreso:'Vuelta a la mina'
};
const sample=Object.prototype.hasOwnProperty.call(samples,params.get('prueba'))?params.get('prueba'):'';
const duel=sample==='novato'||sample==='regreso';
const trialLevel=[10,20,30].find(k=>params.get('jefe')===String(k))||10;
function sampleState(){
 const data={seen:true,sound:false,stars:{},pe:0,peTotal:0,talents:[]};
 if(sample==='escudo'){
  data.lvl=20;data.pe=data.peTotal=26;
 }else if(sample==='renacer'){
  data.lvl=51;data.pe=data.peTotal=115;
  Talents.applyPlan(data,Talents.propose(data,56));
 }else if(sample==='rescate'){
  data.lvl=10;data.ex={parejas:{unlocked:5,chosen:3},cambio:{unlocked:5,chosen:4}};
 }else if(sample==='arbol'){
  data.pe=data.peTotal=95;
 }else if(sample==='forja'){
  data.lvl=21;
  data.pe=data.peTotal=40;
  for(const id of ['rumbo','molde'])Talents.learn(data,id);
 }else if(duel){
  const advanced=sample==='regreso';
  data.lvl=advanced?50:trialLevel;
  data.rb=advanced?1:0;data.vd=0;
  for(let i=1;i<data.lvl;i++)data.stars[i]=1;
  if(advanced){
   data.pe=data.peTotal=63;
   for(const id of ['espejo','tiempo','forja','margen','taller','seismo'])Talents.learn(data,id);
  }
 }
 return data;
}
function sampleSwitch(){
 if(!duel)return '';
 const advanced=sample==='regreso';
 return `<a class="btn ghost sampleLink" href="index.html?jefe=${trialLevel}&amp;prueba=${advanced?'novato':'regreso'}">${advanced?'Probar la primera visita':'Volver con experiencia'}</a>`;
}
function openSample(){
 if(sample==='guia')return launchCampaign(1);
 document.querySelector('.hud').insertAdjacentHTML('beforeend',`<div class="sampleBar">
  <a href="comparar.html" aria-label="Volver a las propuestas">‹ Propuestas</a><span>${samples[sample]}</span></div>`);
 if(sample==='escudo')return preLevel(S.lvl);
 if(sample==='renacer')return altar();
 if(sample==='rescate'){
  startLevel(10,[],false);
  G.moves=0;G.over=true;hudPlay(0);endLevel();return;
 }
 if(sample==='forja'){
  startLevel(21,[],false);
  $('#helpline').textContent='Toca Ajustar para elegir qué crear con las nueve gemas azules.';
  return;
 }
 if(duel)return preLevel(trialLevel);
 if(sample==='arbol')return constellation();
 const routes={mosaico:mosaic,agua:()=>room('agua'),astro:()=>room('astro'),mente:()=>training(),mina:()=>preLevel(1)};
 const name=params.get('juego');
 if(Object.prototype.hasOwnProperty.call(routes,name))routes[name]();
}
