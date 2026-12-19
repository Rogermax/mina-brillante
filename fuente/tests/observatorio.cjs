// Puerto del servidor de la raíz como primer argumento. Solo usa una sesión temporal.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',err=>errors.push(err.message));p.setDefaultTimeout(5000);
  const ev=s=>p.evaluate(s=>__ev(s),s);
  const tap=s=>p.locator(s).tap();
  const url=`http://127.0.0.1:${Number(process.argv[2])||8000}/mina.html`;
  await p.goto(url);
  const check=async k=>{
   assert.deepEqual(await ev('[S.style,document.documentElement.dataset.style]'),[k,k]);
   assert.equal(await p.locator('meta[name=theme-color]').getAttribute('content'),await ev('styles[S.style].meta'));
   const series=await p.evaluate(()=>Array.from({length:5},(_,i)=>
    [...document.querySelectorAll('#s-g'+i+' use')].filter(u=>getComputedStyle(u).display!=='none').map(u=>u.getAttribute('href'))));
   assert.deepEqual(series,Array.from({length:5},(_,i)=>['#'+k+'-g'+i]));
  };
  await check('cielo');
  for(let i=0;i<5;i++){
   assert.equal(await p.locator('#incision'+i).count(),1);
   assert.equal(await p.locator(`#cielo-g${i} use[href="#incision${i}"]`).count(),3);
  }
  await ev('S.lvl=3;drawMap();S.sound=false;S.size=3;applySize();S.stats={1:{a:3,w:1},2:{a:4,w:2}};S.ex.parejas.plays=11;S.ex.parejas.ok=8;S.pe=52;save()');
  for(const style of ['mapa','cobre','cielo']){
   await tap('#homeMenu');await tap('#mOpts');await tap('#mStyle');await tap(`[data-style-for="${style}"]`);
   await p.reload();await check(style);assert.equal(await ev('S.pe'),52);
   await tap('[data-n=more]');await tap('#mStats');
   assert.deepEqual(await p.locator('.logbook .stats b').allTextContents(),['3','8']);
   await tap('#logGames');assert.match(await p.locator('.logbook .gameEntry').first().innerText(),/Parejas/);
   const games=[];
   for(let page=0;page<3;page++){
    games.push(...await p.locator('.logbook .gameEntry').allTextContents());
    if(page<2)await tap('.flipBar button:last-child');
   }
   assert.equal(new Set(games).size,12);
   await tap('#x');
   assert(await p.locator('#sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'El cuaderno debe caber con letra grande');
   await tap('#logTravel');await tap('#x');
  }
  await p.goto(url+'?prueba=guia');
  await p.waitForSelector('.pc.lessonLit',{timeout:5500});
  assert.equal(await p.locator('.pc.lessonLit').count(),2);
  assert.match(await p.locator('#helpline').innerText(),/rubí/);
  const pos=await ev('Lessons.target(MINA,G,1)[0]');
  await tap(`.tile[data-i="${pos}"]`);
  assert.equal(await ev('G.goal.g[0]'),10);
  assert.equal(await ev('G.used'),1);
  await p.waitForFunction(()=>__ev('!busy'));
  await tap('#bQuit');await tap('#leave');
  await p.waitForSelector('#playCurrent');assert.equal(await ev('S.lvl'),3);
  assert.equal(await ev('S.lives'),5);
  await p.goto(url+'?prueba=libre&estilo=mapa');await check('mapa');
  await p.goto(url);await check('cielo');assert.equal(await ev('S.pe'),52);
  assert.deepEqual(errors,[]);
  console.log('OK · Grabados, Observatorio inicial, cambios de estilo y progreso a 320 px con letra muy grande.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
