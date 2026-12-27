'use strict';
// Servidor, navegador y jugador automático para las pruebas de cierre.
// El robot pulsa los mismos botones que una persona. No cambia la partida.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const app=path.resolve(process.env.WEB||path.join(__dirname,'../..'));
const types={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const valley='mb-olvidado-v1',classic='mina-brillante-v1';

// 'red' puede ser 'bien', 'cortada' (sin respuesta posible) o 'colgada'
// (acepta la conexión y no contesta, como una wifi sin internet).
async function serve(){
 const state={red:'bien',waiting:new Set()};
 const server=http.createServer((req,res)=>{
  if(state.red==='cortada'){req.socket.destroy();return}
  if(state.red==='colgada'){state.waiting.add(res);return}
  const url=new URL(req.url,'http://localhost'),prefix='/mina-brillante/';
  let file=url.pathname.slice(prefix.length);
  if(!file||file.endsWith('/'))file+='index.html';
  const type=types[path.extname(file)],full=path.join(app,file);
  if(!url.pathname.startsWith(prefix)||!type||file.includes('..')||!fs.existsSync(full)){res.writeHead(404);res.end();return}
  res.setHeader('content-type',type);res.setHeader('cache-control','public, max-age=600');
  res.end(fs.readFileSync(full));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 return {
  url:'http://127.0.0.1:'+server.address().port+'/mina-brillante/',
  net(red){
   state.red=red;
   if(red!=='colgada'){for(const res of state.waiting)res.destroy();state.waiting.clear()}
   if(red==='cortada')server.closeAllConnections();
  },
  close(){for(const res of state.waiting)res.destroy();server.closeAllConnections();server.close()}
 };
}
const phone={viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'};
const options=()=>process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'};
// Playwright desactiva la caché de «atrás». El móvil la usa y aquí también.
const launch=()=>chromium.launch({...options(),ignoreDefaultArgs:['--disable-back-forward-cache']});
const persistent=dir=>chromium.launchPersistentContext(dir,{...options(),...phone});

// Anota cada escritura. El código entre dos escrituras no deja rastro, así
// que estos valores son todos los estados que puede encontrar un cierre.
// 'fast' acorta las animaciones y omite los avisos por inactividad.
function instrument({fast}){
 const set=Storage.prototype.setItem;
 window.__saves=[];
 Storage.prototype.setItem=function(k,v){if(this===localStorage)window.__saves.push([k,String(v)]);return set.call(this,k,v)};
 if(!fast)return;
 const later=window.setTimeout.bind(window);
 window.setTimeout=(fn,ms,...rest)=>ms>=5000?0:later(fn,0,...rest);
}
// Una acción por llamada. Devuelve su nombre, o null si hay que esperar.
function step(){
 const press=sel=>{const el=document.querySelector(sel);if(!el||el.disabled||getComputedStyle(el).visibility==='hidden')return null;el.click();return sel};
 if(busy)return null;
 if(dialog.open)return press('#inviteShot')||press('#found')||press('#inviteHide')||press('#practice')||press('#continue')||press('#goSmith')||press('#retry');
 if(lesson)return lesson.phase==='repeat'?press('[data-note="'+lesson.seq[lesson.index]+'"]'):null;
 if(typeof ordering!=='undefined'&&ordering){
  const {r}=ordering;
  // Hasta la 4.4 se seguía desde el botón de debajo del reto.
  if(r.won)return ordering.done?press('#orderAction'):null;
  return !r.hidden?press('#orderAction'):r.miss!=null?null:press('[data-tool="'+r.seq[r.step]+'"]');
 }
 if(mosaic){
  if(mosaic.locked)return null;
  const [i,j]=photoHint(mosaic);
  return press('[data-panel="'+(mosaic.selected==null?i:j)+'"]');
 }
 if(hiding){
  if(hiding.locked)return null;
  const {r,won}=hiding;
  return won||r.peek?press('#cover'):press('[data-den="'+r.cards.indexOf(r.targets[r.step])+'"]');
 }
 if(shooting)return shooting.finished?press('#shotAction'):press('.launcherBox[data-tile="'+shooting.g.aim+'"]');
 if(pairs){
  if(pairs.locked)return null;
  const [a]=pairs.turn,free=S.deck.map((_,i)=>i).filter(i=>!S.matched.includes(i)&&i!==a);
  return press('[data-card="'+(a==null?free[0]:free.find(i=>S.deck[i]===S.deck[a]))+'"]');
 }
 if(course){
  if(course.locked)return null;
  const {task,forge,selected}=course;
  let k=forge?task.choices.indexOf(task.answer):-1;
  if(!forge){
   // Dos o tres tablas que suman el objetivo, siempre las mismas.
   const all=task.choices,find=(from,left,sum)=>{
    if(!left)return sum?null:[];
    for(let i=from;i<all.length;i++){const rest=find(i+1,left-1,sum-all[i]);if(rest)return [i,...rest]}
    return null;
   };
   k=find(0,task.pick||2,task.target)[selected.length];
  }
  return press('[data-answer="'+k+'"]');
 }
 if(chartGame)return press('[data-star="'+skyTip(chartGame.a,chartGame.line)+'"]');
 if(optics){
  const bits=n=>n.toString(2).replace(/0/g,'').length,m=optics.task.mask;
  const goal=optics.solutions.slice().sort((a,b)=>bits(a^m)-bits(b^m))[0];
  return press('[data-glass="'+Math.log2((goal^m)&-(goal^m))+'"]');
 }
 if(forest)return press('[data-log="'+nextCut(forest)+'"]');
 if(game){
  if(game.over)return null;
  if(sight)return press(game.L.aimLesson||game.cells[sight.i].p==='dynV'?'#colShot':'#rowShot');
  let g=game.L.aimLesson?[12]:game.L.first&&!game.used?[0]:game.L.rocket!=null&&!game.used?MINA.group(game,game.L.rocket):ORE.suggest(game);
  if(armed(game))g=giftHint(game,g);
  return press('[data-tile="'+g[0]+'"]');
 }
 return press('[data-job]')||press('.framed #continue')||press('.collection #back')||press('.collection~#back')||(document.querySelector('.collection')?press('#back'):null)||press('#start');
}
// Lo que se gana, se gasta o se construye. No incluye los tableros a medias.
function ledger(s){
 const n=s.north,l=s.lake,a=s.album;
 return {done:s.done,coins:s.coins,stone:s.stone,wood:s.wood,grove:s.grove,tier:s.tier,restored:s.restored,bridge:s.bridge,
  paid:s.paid,axe:s.axe,stars:!!s.stars,casting:!!s.casting,practice:s.practice,
  north:n&&[n.wheel,n.job,n.round,n.saw,n.sluice,n.running,n.departed,n.diamonds,n.secret,n.iron,n.tools],
  moon:s.moon&&s.moon.count,lake:l&&[l.built,l.step,l.light&&l.light.count,l.light&&l.light.step],
  extra:{pages:a?a.pages.length:0,spent:a?a.spent:0,spark:!!(a&&a.spark),nextHide:a&&a.nextHide||0,fuse:!!s.fuse}};
}
module.exports={app,valley,classic,serve,launch,persistent,phone,instrument,step,ledger};
