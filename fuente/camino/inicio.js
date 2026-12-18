// Tableros de presentación. Las acciones son jugadas del motor normal.
// Se reservan las gemas de la demostración para que una ayuda no rompa el grupo.
const Lessons=(()=>{
 const rubies=['00123','02130','13020','21030','12321','00001'];
 const demos={
  1:{layout:rubies,seed:31041,at:12,color:0,size:2},
  3:{seed:4459,at:25,color:1,size:3},
  5:{seed:14181,at:23,color:0,size:5,item:'dyn',group:'cinco rubíes',action:'Toca el cohete para limpiar la fila.'},
  11:{seed:577,at:44,color:3,size:7,item:'bomb',group:'siete gemas amarillas',action:'Toca la bomba para romper lo que la rodea.'},
  21:{seed:601,at:32,color:1,size:9,item:'star',group:'nueve gemas azules',action:'Toca la estrella para recoger un color entero.'}
 };
 function setup(M,L,n,opts){
  const demo=demos[n];
  if(!demo)return {};
  const initial={seed:demo.seed,layout:demo.layout};
  const trial=M.newGame(L,{...initial,pow:opts.pow,powerTier:opts.powerTier});
  const group=M.group(trial,demo.at);
  const reserved=[...new Set(group.flatMap(i=>[i,i-1,i+1,i+trial.W,i-trial.W]))];
  return {...initial,reserved};
 }
 function target(M,g,n){
  const demo=demos[n];
  if(!demo||g.over)return [];
  if(!g.used){
   const cell=g.cells[demo.at];
   if(cell?.k==='g'&&cell.c===demo.color){
    const group=M.group(g,demo.at);
    if(group.length===demo.size)return group;
   }
  }
  if(n===1){
   const red=M.scored(g).find(a=>a.grp&&g.cells[a.i].c===0);
   return red?.grp||[];
  }
  if(demo.item&&g.used===1&&Number.isInteger(g.firstPower)){
   const power=g.cells[g.firstPower];
   if(power?.k==='p')return [g.firstPower];
  }
  return [];
 }
 return {demos,setup,target};
})();
if(typeof module!=='undefined')module.exports=Lessons;
