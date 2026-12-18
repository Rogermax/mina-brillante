// Una excursión de tres etapas por semana local. Una ruta a medias espera a su regreso.
const Seasons=(()=>{
 const journey=typeof Journey!=='undefined'?Journey:require('./avance');
 // Cada mapa profundiza en una sola regla durante tres tableros exclusivos.
 const stage=(name,colors,moves,goals,pattern,tip)=>({
  name,level:{cls:'N',colors,moves,goals,map:pattern.split('/'),tip}
 });
 const ice='Toca grupos junto al hielo para derretirlo.';
 const coin='Abre un camino bajo el oro para que llegue al fondo.';
 const stone='Rompe las rocas agrupando gemas a su lado.';
 const maps=[
  {name:'La noche polar',zone:5,stages:[
   stage('Roca azul',4,13,{ice:true},'#.....#/......./..i.i../.i...i./..i.i../......./...i.../##...##',ice),
   stage('La cornisa',4,17,{ice:true,gems:{1:14}},'......./.i...i./i.....i/..i.i../...i.../.i...i./i..i..i/#.....#','Derrite el hielo y recoge los zafiros azules.'),
   stage('El mirador',5,18,{ice:true,gems:{1:13,4:13}},'##...##/#..i..#/.i...i./...i.../..i.i../.i...i./...i.../.......','Derrite el hielo y reúne gemas azules y moradas.')
  ]},
  {name:'La ruta del faro',zone:4,stages:[
   stage('El embarcadero',4,10,{gold:1},'..#.#../...o.../......./......./..1.1../......./.1...1./.......',coin),
   stage('La dársena',4,12,{gold:2,rocks:true},'#.....#/.o...o./...1.../..1.1../.1...1./......./...1.../.......','Rompe las rocas y baja las dos pepitas.'),
   stage('El faro',4,14,{gold:3,gems:{3:18}},'##.o.##/#.....#/..1.1../.o...o./...2.../......./.1...1./.......','Baja el oro y reúne los topacios amarillos.')
  ]},
  {name:'El jardín de cristal',zone:3,stages:[
   stage('Las terrazas',4,18,{gems:{2:18,3:12}},'##...##/#.....#/......./...#.../......./......./.#...#./.......','Recoge gemas verdes y amarillas.'),
   stage('El estanque',4,14,{rocks:true,gems:{2:16}},'......./......./..111../.1...1./1.....1/.1...1./..111../.......','Abre el anillo de rocas y recoge las esmeraldas.'),
   stage('El invernadero',5,24,{rocks:true,gems:{2:17,0:15}},'##...##/#..1..#/.1...1./..1.1../...2.../.1...1./...2.../.......','Rompe las rocas y reúne gemas verdes y rojas.')
  ]}
 ];
 const prizes=[{item:'dyn',coins:20},{item:'bomb',coins:35},{item:'star',coins:60,points:3}];
 function week(date=new Date()){
  const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/864e5;
  return Math.floor((day+3)/7);
 }
 const index=w=>(w%maps.length+maps.length)%maps.length;
 function visit(s,w=week()){
  const id=index(w),map=maps[id],last=s.seasons?.[id];
  const saved=Number.isInteger(last?.step)&&last.step>=0&&last.step<=3?last.step:0;
  const step=saved===3&&last.week<w?0:saved;
  let prize=prizes[step];
  // Hasta el segundo guardián, la tercera etapa paga el mejor poder utilizable.
  if(prize)prize={...prize,item:journey.reward(s,prize.item)};
  return {id,w,step,map,prize};
 }
 function level({map,step}){return map.stages[step]?.level}
 function claim(s,token){
  if(!Number.isSafeInteger(token?.w))return;
  const {id,step,w,prize}=visit(s,token.w);
  if(!prize||token.id!==id||token.step!==step||s.seasons?.[id]?.week>w)return;
  s.seasons ||= {};
  s.seasons[id]={step:step+1,week:w};
  s.coins+=prize.coins;
  const bag=prize.item==='pico'?(s.inv??={}):s.bo;
  bag[prize.item]=(bag[prize.item]||0)+1;
  return prize;
 }
 return {maps,prizes,week,index,visit,level,claim};
})();
if(typeof module!=='undefined')module.exports=Seasons;
