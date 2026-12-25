'use strict';
// Recorre la primera mina en un navegador aislado, sin regalar niveles, talentos ni objetos.
// VALLE_URL debe acabar en /. WEBKIT=1 usa el segundo motor. CAPTURAS guarda fotos de la ruta.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
const wk=!!process.env.WEBKIT;
const engine=wk?'WebKit':'Chrome';
(async()=>{
 const browser=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce'});
  const p=await c.newPage(),errors=[];
  p.setDefaultTimeout(10500);
  p.setDefaultNavigationTimeout(45000);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('request',req=>{
   const url=req.url();
   if(!url.startsWith(root)&&!url.startsWith('data:')&&!url.startsWith('blob:'))errors.push('Recurso externo '+url.slice(0,80));
  });
  await p.addInitScript(()=>{
   let seed=38127;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  });
  const locate=s=>p.locator(s).first();
  const tap=sel=>locate(sel).tap();
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  const ready=async()=>p.waitForFunction(()=>window.__ev?.('G&&!busy&&!cur.settling'));
  const checkActive=async k=>{
   await p.waitForSelector('#playCurrent');
   assert.equal(await ev('S.lvl'),k);
   assert.equal(await locate('.roadNode.cur').getAttribute('data-l'),String(k));
  };
  const fits=async name=>{
   await p.evaluate(()=>document.fonts.ready);
   const excess=await p.evaluate(()=>{
    const layer=document.querySelector('#ov');
    const page=layer.hidden?document.scrollingElement:layer;
    return [page.scrollWidth-page.clientWidth,page.scrollHeight-page.clientHeight];
   });
   assert(excess.every(n=>n<2),name+' se sale '+excess);
  };
  const shot=async n=>{
   if(n==='rescate')await p.waitForSelector('.exerciseIntro.rescuing #go');
   if(n==='puente'||n==='tren'){
    await p.waitForSelector('.roadSuccess');
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   }
   await fits(n);
   if(!process.env.CAPTURAS)return;
   await p.evaluate(()=>document.fonts.ready);
   await p.screenshot({path:path.join(process.env.CAPTURAS,engine+'-'+n+'.png')});
  };
  const pressBest=async()=>{
   const i=await ev(`Lessons.target(MINA,G,cur.lesson)[0]??MINA.scored(G)[0].i`);
   assert(i>=0);
   await tap('.tile[data-i="'+i+'"]');
   await ready();
  };
  const pairs=async(short=false)=>{
   if(!short)await tap('.exerciseIntro #go');
   for(let round=0;round<(short?1:3);round++){
    await p.waitForFunction(i=>(i===-1||window.__ev('run.i')===i)&&document.querySelector('#stage:not([data-answered]) .memorySet'),short?-1:round);
    const order=await p.locator('.puzzle button').evaluateAll(bs=>{
     const dict={};
     bs.forEach((b,i)=>(dict[b.getAttribute('aria-label')]??=[]).push(i));
     return Object.values(dict).flat();
    });
    if(short)await shot('parejas');
    await tap('#stage .btn');
    for(const i of order)await p.locator('.puzzle button').nth(i).tap();
   }
   await tap(short?'#roadNext':'.exerciseResult #ok');
   if(!short)await p.waitForFunction(()=>window.__ev('!run&&!G.over&&G.moves>0'));
  };
  const win=async k=>{
   await p.waitForFunction(()=>window.__ev('!!$("#roadNext")||G&&!cur.closed||!$("#ov").hidden&&!!$(".mission #go")'));
   if(await locate('#roadNext').isVisible())await tap('#roadNext');
   await p.waitForFunction(()=>window.__ev('G&&!cur.closed||!$("#ov").hidden&&!!$(".mission #go")'));
   if(await locate('#ov .mission #go').isVisible())await tap('.mission #go');
   await ready();assert.equal(await ev('cur.k'),k);
   if([1,2,3,4,5].includes(k)){
    assert.equal(await locate('#tools').isVisible(),k===3);
    assert.equal(await locate('.goldCounter').isVisible(),false);
   }
   if([5,11].includes(k)){
    assert.equal(await p.locator('.lessonLit').count(),k===5?5:7);
    await shot('grupo-'+k);await pressBest();
    assert.equal(await p.locator('.lessonLit').count(),1);
    assert.equal(await ev('G.cells[G.firstPower].p'),k===5?'dynH':'bomb');
    await shot('poder-'+k);await pressBest();
   }
   let count=0;
   while(++count<100){
    await ready();
    if(await ev('G.over')){
     if(k==='e')return ev('G.win');
     if(await ev('G.win'))break;
     await shot('rescate');await pairs();
     continue;
    }
    await pressBest();
   }
   assert(count<100);
   await p.waitForSelector('#nextLevel');
   assert.equal(await ev('S.lvl'),k+1);
   const unlock={2:'mind',3:'tree',4:'dyn',5:'valley',7:'train',9:'tree',10:'bomb',12:'events'}[k];
   if(unlock)assert.equal(await locate('[data-unlock]').getAttribute('data-unlock'),unlock);
   else assert.equal(await p.locator('#discover').count(),0);
   if(k<7)assert.equal(await p.locator('#wonRail').count(),0);
   assert.equal(await p.locator('.simpleWin .roadPlay').count(),1);
   assert.equal(await p.locator('.simpleWin button').count(),await p.locator('#discover').count()+2);
   if(![4,10].includes(k))assert.match(await locate('#nextLevel').innerText(),new RegExp('nivel '+(k+1)));
   if(unlock)await shot('premio-'+k);
  };
  const preview=!!process.env.ENSAYO;
  const previous={lvl:41,coins:1337,stars:{1:3},tren:{built:12,brain:3,wins:4}};
  if(preview)await p.addInitScript(saved=>{
   if(!localStorage.getItem('mina-brillante-v1')){
    localStorage.setItem('mina-brillante-v1',JSON.stringify(saved));
    localStorage.setItem('valle-de-las-estrellas-prueba-v1',JSON.stringify({version:1,dug:[2],built:[0],won:[0]}));
   }
  },previous);
  await p.goto(root+(preview?'?ensayo=1':'mina.html'));await checkActive(1);
  assert.equal(await p.evaluate(()=>window.MINA_WEB),'4.8.0');
  assert.equal(await ev('S.style'),'cielo');
  assert.equal(await p.locator('#nav,.roadChoices').count(),0);
  assert.equal(await locate('#ov').isVisible(),false);
  assert.equal(await locate('#coinPill').isVisible(),false);
  await shot('inicio');await tap('#playCurrent');await ready();
  assert.equal(await p.locator('.lessonLit').count(),2);
  assert(!await locate('#movesbox').isVisible());
  assert(!await locate('#goals').isVisible());
  assert(!await p.locator('#board .mk').count());
  await tap('.tile[data-i="0"]');assert.equal(await ev('G.used'),0);
  await tap('#bQuit');await tap('#leave');await checkActive(1);
  assert.equal(await ev('S.lives'),5);
  await tap('#playCurrent');await ready();await shot('tutorial');
  await pressBest();
  assert.equal(await ev('G.goal.g[0]'),10);
  const pending=await ev('JSON.stringify(MINA.snapshot(G))');
  await p.reload();await tap('#resumeLevel');await ready();
  assert.equal(await ev('JSON.stringify(MINA.snapshot(G))'),pending);
  assert.equal(await p.locator('.lessonLit').count(),4);
  await win(1);await shot('victoria');
  await tap('#nextLevel');await win(2);
  const initial=await ev('S.inv.pico');
  await tap('#discover');await pairs(true);
  assert.equal(await ev('S.inv.pico'),initial+1);
  await p.waitForFunction(()=>window.__ev('cur?.k===3&&!cur.closed'));await ready();
  assert.equal(await p.locator('#tools button:visible').count(),1);
  await shot('rocas');await win(3);
  const balance=await ev('S.pe');
  await tap('#discover');await shot('mejoras');
  assert.equal(await ev('S.pe'),balance-2);
  assert.equal(await ev('S.talents[0]'),'tiempo');
  await tap('#roadNext');
  await p.waitForFunction(()=>window.__ev('cur?.k===4&&!cur.closed'));await ready();
  assert.equal(await ev('G.moves-G.L.moves'),1);
  await win(4);await tap('#nextLevel');await win(5);
  console.log(engine+' · Tutorial, reanudación, pico, mejora, cohete y cinco niveles.');
  const before=await ev('S.coins');
  await tap('#discover');await shot('puente');
  assert.equal(await ev('S.coins'),before);
  await tap('#roadNext');
  await p.waitForFunction(()=>window.__ev('cur?.k===6&&!cur.closed'));
  assert.equal(await ev('cur.tools.pico'),1);
  assert.deepEqual(await ev('Journey.village().built'),[0]);
  assert.equal(await ev('Journey.read(Journey.valleyKey).coins'),100);
  await win(6);await tap('#nextLevel');await win(7);
  const bank=await ev('S.coins');await tap('#discover');await shot('tren');
  assert.equal(await ev('S.tren.wins'),6);
  assert.equal(await ev('S.tren.built'),1);
  assert.equal(await ev('S.coins'),bank-30);
  await win(8);await tap('#nextLevel');await win(9);
  await tap('#discover');await tap('#roadNext');
  await p.waitForSelector('.mission .guardCover');await shot('guardian');
  assert(await ev('S.talents.includes("forja")'));
  assert.equal(await locate('.mission h2').innerText(),'Nivel 10');
  assert.equal(await p.locator('.mission [data-b]').count(),1);
  await win(10);await tap('#nextLevel');await win(11);await tap('#nextLevel');await win(12);
  console.log(engine+' · Pico del puente, tren y guardián sin salir de la campaña.');
  const saved=await ev('[S.lvl,S.lives,S.coins,S.pe,S.bo.dyn,S.bo.bomb,S.bo.star,S.tren.wins]');
  await tap('#discover');await ready();await shot('eventos');
  assert.equal(await ev('cur.k'),'e');
  await tap('#bQuit');await tap('#leave');await tap('#seasonGo');await ready();await pressBest();
  const eventState=await ev('JSON.stringify(MINA.snapshot(G))');
  await p.reload();await tap('#resumeLevel');await ready();
  assert.equal(await ev('JSON.stringify(MINA.snapshot(G))'),eventState);
  for(let j=0;j<3;j++){
   let attempts=0;
   while(!await win('e')){
    assert(++attempts<18);
    await tap('#seasonAgain');
   }
   await p.waitForSelector('#seasonLeave');
   assert.equal(await ev('Seasons.visit(S).step'),j+1);
   if(j<2)await tap('#seasonAgain');
  }
  const [lvl,lives,coins,pe,dyn,bomb,star,rails]=saved;
  const final=[lvl,lives,coins+115,pe+3,dyn+1,bomb+2,star,rails+3];
  const state='[S.lvl,S.lives,S.coins,S.pe,S.bo.dyn,S.bo.bomb,S.bo.star,S.tren.wins]';
  assert.deepEqual(await ev(state),final);await shot('ruta-completa');
  await tap('#seasonLeave');
  assert.equal(await locate('.mission [data-b=bomb]').getAttribute('aria-pressed'),'true');
  await tap('.mission #x');await checkActive(13);
  await shot('nivel-13');
  await p.reload();await checkActive(13);assert.deepEqual(await ev(state),final);
  await tap('#homeMenu');await shot('menu');
  assert.deepEqual(await p.locator('.menuGrid [data-n]').evaluateAll(bs=>bs.map(b=>b.dataset.n)),['viaje','mind','tree','shop','valley','train','events','stats','opts']);
  await tap('#goValley');await p.waitForSelector('.campaignLink');
  assert(await p.evaluate(()=>s.built.includes(0)));
  await tap('#railNav');await p.waitForSelector('#railScreen');
  await tap('[data-rail=close]');await checkActive(13);
  await tap('#homeMenu');await tap('[data-n=events]');assert(await locate('#seasonHome').isVisible());
  await tap('#x');await tap('#homeMenu');await tap('#mOpts');await tap('#mWhy');
  const snapshot=await p.evaluate(()=>localStorage.getItem('mina-brillante-v1'));
  await tap('a[href*="prueba=guia"]');await p.waitForSelector('.lessonLit');
  for(let i=0;i<4;i++)await pressBest();
  await tap('#sheet a.roadPlay');
  await checkActive(13);
  assert.equal(await p.evaluate(()=>localStorage.getItem('mina-brillante-v1')),snapshot);
  if(preview){
   assert.deepEqual(JSON.parse(snapshot),previous);
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('valle-de-las-estrellas-prueba-v1')).dug),[2]);
   assert.equal(await ev('Journey.preview'),true);
   await tap('#homeMenu');await tap('#trialExit');await checkActive(41);
   assert.equal(await ev('S.coins'),1337);
   assert.equal(await ev('S.tren.built'),12);
  }
  assert.deepEqual(errors,[]);
  console.log('OK · '+engine+' · Tres etapas, un cobro por etapa, práctica y regreso al nivel 13.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
