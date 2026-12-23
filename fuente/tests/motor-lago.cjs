'use strict';
// Mismos módulos y generador de tableros para todas las mediciones del lago.
const fs=require('node:fs'),path=require('node:path');
const src=path.resolve(__dirname,'../olvidado');
const files=['../engine.js','reglas.js','aventura.js','bosque.js','guardian.js','norte.js','tren.js','crater.js','cartas.js','espejos.js','rutas.js'];
const code=files.map(name=>fs.readFileSync(path.join(src,name),'utf8').split('// ENGINE END')[0]).join('\n');
module.exports=new Function(code+'\nreturn {chapters,railKit,firstLights,ORE,MINA,lakeForest,lakeChart,skyTip,chainCut,nextCut,lakeStage,routeGame,routeType,yearOf,routeDice,works,signalChart,lightSolutions,lightPath,bestMirror,turnsToLight}')();
