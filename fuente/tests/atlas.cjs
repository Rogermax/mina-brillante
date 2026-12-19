// Con Playwright, se puede elegir WebKit usando WEBKIT=1.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1360,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.setDefaultTimeout(7500);p.on('pageerror',err=>errors.push(err.message));
  const root='http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/mina.html';
  const tap=s=>p.locator(s).first().tap();
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  const shot=async n=>{if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+n+'.png',animations:'disabled'})};
  await p.goto(root+'?prueba=arbol');
  assert.equal(await p.locator('[data-branch]').count(),6);
  assert.equal(await p.locator('.atNode').count(),426);
  const totalNodes=await p.locator('#atSky *').count();
  for(let i=0;i<6;i++){
   await tap(`[data-branch="${i}"]`);
   assert.equal(await p.locator('#atSchool').inputValue(),String(i));
   assert.equal(await p.locator('.atNode.gate.chosen').getAttribute('data-skill'),await ev('Talents.gates['+i+'].id'));
  }
  await tap('[data-branch="0"]');await tap('#atView');await tap('[data-list=pureza]');
  await tap('.atBill summary');const steps=await p.locator('.atBill li').count();
  const spent=await p.locator('.atBill li b').evaluateAll(els=>els.reduce((s,e)=>s+parseInt(e.textContent),0));
  assert(steps>10);assert.equal(await ev('S.pe'),95);
  assert.equal(await p.locator('.atBill div b').innerText(),(95-spent)+' PE');
  await tap('#atBuy');assert.equal(await ev('S.pe'),95);await tap('#atBuy');
  assert.equal(await ev('S.pe'),95-spent);
  assert.equal(await p.locator('[data-branch="0"] small').innerText(),steps+' / 72');
  assert.equal(await p.locator('.atNode.acquired').count(),steps+1);
  await tap('#atView');await tap('#atAll');await shot('ruta-completa');
  await tap('#atUndo');assert.equal(await p.locator('.atNode.acquired').count(),steps);
  await tap('#atReset');await tap('#atYes');assert.equal(await ev('S.pe'),95);
  await p.setViewportSize({width:320,height:568});await ev('S.size=3;applySize();S.pe=3;constellation()');
  await tap('#atGuide');await tap('[data-aim=guardia]');
  await tap('.atBill summary');assert.equal(await p.locator('.atBill div span').innerText(),'Te faltan');
  assert.equal(await p.locator('.atBill div b').innerText(),'22 PE');
  assert(await p.locator('.atDetails').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await tap('#atStep');await tap('#atBuy');assert.equal(await ev('S.pe'),1);
  await tap('#x');await p.goto(root);
  await ev('S.lvl=5;drawMap()');await tap('#homeMenu');await tap('[data-n=viaje]');await tap('[data-visit="1"]');await tap('#go');await shot('partida');
  assert.equal(await p.locator('#tiles button').count(),30);
  await tap('.tile[data-i="'+await ev('MINA.scored(G)[0].i')+'"]');
  assert.equal(await ev('G.used'),1);
  await p.waitForFunction(()=>window.__ev('!busy'));
  await p.reload();await tap('#resumeLevel');assert.equal(await ev('G.used'),1);
  const last=await ev('JSON.stringify(MINA.snapshot(G))');
  for(const [w,h,min] of [[1360,820,65],[1024,768,60],[980,700,60],[740,360,35],[390,844,45],[320,568,38]]){
   await p.setViewportSize({width:w,height:h});
   await p.waitForFunction(min=>window.__ev('cell===boardSize()&&cell>='+min),min);
   await p.waitForTimeout(170);
   const layout=await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const board=rect('#frame'),tools=rect('#tools'),hint=rect('#helpline'),pause=rect('#bQuit');
    return [document.body.scrollWidth<=innerWidth+1,board.top>=-1,board.bottom<=innerHeight+1,
     tools.bottom<=innerHeight+1,hint.height>0,hint.bottom<=innerHeight+1,pause.right<=innerWidth+1,
     innerWidth>850?tools.left>board.right:tools.bottom<innerHeight+1];
   });
   assert(layout.every(Boolean),w+'×'+h+' · distribución '+JSON.stringify(layout));
   assert.equal(await ev('JSON.stringify(MINA.snapshot(G))'),last);
  }
  assert.deepEqual(errors,[]);
  console.log('OK · Progreso por rama, saldo, rutas y reanudación. '+totalNodes+' elementos de mapa.');
 }catch(err){
  if(process.env.CAPTURAS)await browser.contexts()[0]?.pages()[0]?.screenshot({path:process.env.CAPTURAS+'/fallo.png'});
  throw err;
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
