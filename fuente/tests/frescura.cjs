'use strict';
// Mina clásica: desde la profundidad 4 las salas no se repiten en el mismo
// orden y la galería conserva sus salas, sus jugadas y su dificultad.
const assert=require('node:assert/strict');
const D=require('../camino/profundidad'),C=require('../gen2/curva.cjs'),curve=require('../gen2/curva.json');
const before=(k,d)=>D.board(C.raw(d,k),k,d,curve);
const now=(k,d)=>{const j=D.source(k,d);return D.dress(D.board(C.raw(d,j),j,d,curve),d)};
const flip=L=>L.map.map(r=>[...r].reverse().join('')).join('/');
const look=L=>JSON.stringify([L.map,L.goals.gems||{}]);
// Lo que no cambia al reflejar ni al cambiar colores.
const soul=L=>JSON.stringify([[L.map.join('/'),flip(L)].sort(),L.moves,L.cls,L.bossHp,L.colors,L.goals.gold,L.goals.rocks,Object.values(L.goals.gems||{}).sort()]);
let same=0,total=0;
for(let d=0;d<=24;d++)for(let g=0;g<20;g++){
 const ks=Array.from({length:10},(_,i)=>g*10+i+1);
 if(d<4){for(const k of ks)assert.deepEqual(now(k,d),before(k,d));continue}
 assert.deepEqual(ks.map(k=>soul(now(k,d))).sort(),ks.map(k=>soul(before(k,d))).sort(),'Galería '+g+' de la profundidad '+d);
 assert.equal(soul(now(ks[9],d)),soul(before(ks[9],d)),'El guardián no cambia de sitio');
 for(const k of ks){total++;if(look(now(k,d))===look(before(k,d)))same++}
}
assert(same/total<.15,'Se repiten igual '+same+' de '+total);
// Lo que ve quien ya jugó tres profundidades antes, sin contar guardianes.
let seen=0,all=0;
for(let d=4;d<=12;d++)for(let k=1;k<=60;k++)if(k%10){all++;if(now(k,d).map.join()===now(k,d-3).map.join())seen++}
assert(seen/all<.25,'Mapas repetidos en el mismo nivel: '+seen+' de '+all);
console.log('OK · profundidades 4 a 24: '+(total-same)+' de '+total+' niveles distintos de como eran, con las mismas salas y jugadas en cada galería.');
