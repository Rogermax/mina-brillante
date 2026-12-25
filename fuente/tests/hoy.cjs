'use strict';
// El reto de hoy: todos los tableros se pueden abrir y no son ni triviales ni
// eternos. Con --tabla busca semillas y las escribe en hoy.js.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {v}=require('./valle-sin-pantalla.cjs').open(),{ORE,today}=v;
const golpes=(kind,salt)=>{
 const g=ORE.create({...today.board(kind,salt),daily:1},0);
 while(!g.over&&g.used<14&&ORE.tap(g,ORE.suggest(g)[0])){}
 return g.win?g.used:99;
};
const limits={s:[5,11],d:[7,13],h:[5,12],g:[5,11]};
const fits=(kind,salt)=>{const n=golpes(kind,salt);return n>=limits[kind][0]&&n<=limits[kind][1]};
if(process.argv.includes('--tabla')){
 const out={};
 for(const [kind,size] of Object.entries({s:89,d:13,h:13,g:13})){
  out[kind]=[];
  for(let salt=1;out[kind].length<size&&salt<4000;salt++)if(fits(kind,salt))out[kind].push(salt);
 }
 const file=path.resolve(__dirname,'../olvidado/hoy.js'),code=fs.readFileSync(file,'utf8');
 fs.writeFileSync(file,code.replace(/\/\*TABLA\*\/.*?\/\*FIN\*\//s,'/*TABLA*/const todaySeeds='+JSON.stringify(out).replace(/"/g,'')+';/*FIN*/'));
 console.log(Object.entries(out).map(([k,l])=>k+' '+l.length+' de '+l.at(-1)).join(', '));
}else{
 for(const [kind,list] of Object.entries(today.seeds)){
  assert(list.length%7,'El largo debe ser primo con siete');
  for(const salt of list)assert(fits(kind,salt),kind+salt);
 }
 // Dos años de calendario sin días vacíos y sin repetir tablero en la semana.
 const d=new Date(2026,11,26,12),seen=[];
 for(let k=0;k<730;k++){
  const id=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),key=JSON.stringify({...today.stage(id),daily:0});
  assert(!seen.slice(-7).includes(key));seen.push(key);d.setDate(d.getDate()+1);
 }
 console.log('OK · '+new Set(seen).size+' tableros distintos en dos años, todos entre 5 y 13 golpes de Inés.');
}
