'use strict';
// Entradas por pulsación y teclado sin desactivar las animaciones.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/';
(async()=>{
 const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'es-ES',reducedMotion:'no-preference',serviceWorkers:'block'});
  const errors=[];p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.message));
  const ev=s=>p.evaluate(s=>window.__ev(s),s);
  const tap=s=>p.locator(s).first().tap();
  await p.goto(root+'?ensayo=1',{timeout:45000});
  await tap('#homeMenu');await tap('#mWhy');
  await tap('#learnExtras');
  const names=[];
  for(let i=0;i<3;i++){
   names.push(...await p.locator('.learnList b').allTextContents());
   if(i<2)await tap('.flipBar button:last-child');
  }
  assert.equal(new Set(names).size,9);
  assert(await p.locator('main').evaluate(el=>el.inert));
  await p.keyboard.press('Escape');
  assert(await p.locator('#ov').isHidden());
  assert.equal(await p.evaluate(()=>document.activeElement.id),'playCurrent');
  await p.keyboard.press('Enter');
  await p.waitForSelector('.lessonLit');
  await p.keyboard.press('Escape');await p.waitForSelector('#stay');await p.keyboard.press('Escape');
  for(const n of [2,4,4,3]){
   assert.equal(await p.locator('.lessonLit').count(),n);
   const id=await ev('G.cells.findIndex(q=>q&&PE.get(q.id)?.classList.contains("lessonLit"))');
   await tap('.tile[data-i="'+id+'"]');
   await p.waitForFunction(()=>window.__ev('!busy'));
  }
  await p.waitForSelector('#nextLevel');
  assert(await p.locator('#collectRush').isHidden());
  await tap('#continueMap');
  assert.equal(await ev('S.lvl'),2);
  assert.deepEqual(await p.locator('#nav:visible .nb').allTextContents(),[]);
  const sizes=[[320,568],[360,640],[375,667],[390,844],[412,915],[768,1024],[568,320],[667,375],[844,390],[980,700],[1360,820],[620,725]];
  await p.evaluate(()=>document.fonts.ready);
  for(const [w,h] of sizes){
   await p.setViewportSize({width:w,height:h});
   // Mide el inicio, los hitos y partidas avanzadas con varios objetivos.
   const bad=await ev(`(()=>{
    const failures=[];
    for(const size of [1,3]){
     for(const k of [1,2,3,6,9,10,11,18,28,49,121,999,1000]){
      S.lvl=k;S.streak=k>3?k-1:0;S.coins=k>4?18253:150;S.lives=k>2?3:5;
      S.bo.star=k>=21?2:0;S.size=size;applySize();drawMap();
      const p=$('#playCurrent').getBoundingClientRect();
      const excess=document.scrollingElement.scrollHeight-innerHeight;
      if(excess>1)failures.push([k,size,'largo',excess]);
      if(p.bottom>innerHeight+1||p.top<0)failures.push([k,size,'jugar']);
      for(const q of ['#homeMenu','.roadHome','.roadGoal','#coinPill','#lifePill','#playCurrent']){
       const el=$(q),r=el.getBoundingClientRect();
       if(!r.height)continue;
       if(r.left<-1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+3)failures.push([k,size,q]);
      }
     }
    }
    return failures;
   })()`);
   assert.deepEqual(bad,[],w+'×'+h+' · '+JSON.stringify(bad.slice(0,6)));
  }
  assert.deepEqual(errors,[]);
  console.log('OK · Primera victoria animada, teclado y portada en 12 tamaños y dos escalas de texto.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
